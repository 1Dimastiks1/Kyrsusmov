import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [dir, out, crf = "27", scale = "", gop = "8"] = process.argv.slice(2);
const work = mkdtempSync(join(tmpdir(), "reel-"));
const files = readdirSync(dir).filter((f) => f.endsWith(".png")).sort();
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: ["ignore", "inherit", "inherit"] });
const vf = [scale && `scale=${scale}:flags=lanczos`, "format=yuv420p"].filter(Boolean).join(",");
const raw = join(work, "out.h264");
ff("-framerate", "30", "-pattern_type", "glob", "-i", join(dir, "*.png"), "-vf", `${vf},setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709`, "-c:v", "libx264", "-preset", "veryslow", "-tune", "animation", "-profile:v", "high", "-crf", crf, "-x264-params", `keyint=${gop}:min-keyint=${gop}:scenecut=0:bframes=0:aud=1:ref=3:open-gop=0`, "-f", "h264", raw);
const data = readFileSync(raw);
const cuts = [];
for (let i = 0; i + 4 < data.length; i++) {
  if (data[i] === 0 && data[i + 1] === 0 && data[i + 2] === 1 && (data[i + 3] & 31) === 9) cuts.push(i > 0 && data[i - 1] === 0 ? i - 1 : i);
}
if (cuts.length !== files.length) throw new Error(`${cuts.length} units for ${files.length} frames`);
const head = Buffer.alloc(4 + cuts.length * 4);
head.writeUInt32LE(cuts.length, 0);
cuts.forEach((c, i) => head.writeUInt32LE((cuts[i + 1] ?? data.length) - c, 4 + i * 4));
writeFileSync(`${out}.reel`, Buffer.concat([head, data]));
ff("-framerate", "30", "-i", raw, "-c", "copy", "-movflags", "+faststart", `${out}.mp4`);
ff("-i", join(dir, files[0]), ...(scale ? ["-vf", `scale=${scale}`] : []), "-q:v", "3", `${out}.jpg`);
rmSync(work, { recursive: true });
console.log(out, files.length, "frames", (statSync(`${out}.reel`).size / 1e6).toFixed(2), "MB");
