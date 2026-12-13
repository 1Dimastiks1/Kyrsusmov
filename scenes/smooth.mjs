import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

const [dir, out, times = "4", jobs = "6"] = process.argv.slice(2);
const K = Number(times);
const files = readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
const last = files.length - 1;
const name = (i) => `${String(i).padStart(5, "0")}.png`;
const raw = `${out}-raw`;
[raw, out].forEach((d) => {
  rmSync(d, { recursive: true, force: true });
  mkdirSync(d, { recursive: true });
});
files.forEach((f, i) => copyFileSync(join(dir, f), join(raw, name(i))));

const run = (args) =>
  new Promise((ok, no) => {
    spawn("ffmpeg", ["-v", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"] }).on("exit", (c) => (c ? no(new Error(`ffmpeg ${c}`)) : ok()));
  });

const SPAN = 24;
const PAD = 3;
const parts = [];
for (let a = 0; a < last; a += SPAN) parts.push([a, Math.min(last, a + SPAN)]);

const part = async ([a, b]) => {
  const from = Math.max(0, a - PAD);
  const to = Math.min(last, b + PAD);
  const tmp = join(raw, `p${a}`);
  mkdirSync(tmp);
  await run(["-framerate", "30", "-start_number", String(from), "-i", join(raw, "%05d.png"), "-frames:v", String((to - from + 4) * K), "-vf", `trim=end_frame=${to - from + 1},tpad=stop=3:stop_mode=clone,format=yuv444p,minterpolate=fps=${30 * K}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:me=epzs:mb_size=16:search_param=64:vsbmc=1:scd=none`, "-compression_level", "1", "-start_number", "0", join(tmp, "%05d.png")]);
  for (let i = a * K; i < b * K; i++) {
    if (i % K) renameSync(join(tmp, name(i - from * K)), join(out, name(i)));
    else copyFileSync(join(raw, name(i / K)), join(out, name(i)));
  }
  rmSync(tmp, { recursive: true });
  console.log(out.split("/").pop(), a, "to", b);
};

await Promise.all(
  Array.from({ length: Number(jobs) }, async () => {
    while (parts.length) await part(parts.shift());
  }),
);
copyFileSync(join(raw, name(last)), join(out, name(last * K)));
rmSync(raw, { recursive: true });
const total = readdirSync(out).length;
if (total !== last * K + 1 || !existsSync(join(out, name(0)))) throw new Error(`${total} frames`);
console.log(out, total, "frames");
