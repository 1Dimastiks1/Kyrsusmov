import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const KEYS = ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID"];
const stop = (message) => {
  console.error(message);
  process.exit(1);
};
const vercel = (args, options) => spawnSync("npx", ["--yes", "vercel", ...args], { encoding: "utf8", ...options });

if (!existsSync(".vercel/project.json")) stop("Проєкт не підключений до Vercel. Запустіть: npx vercel link");

const text = existsSync(".env") ? readFileSync(".env", "utf8") : "";
const value = (key) => text.match(new RegExp(`^${key}=(.*)$`, "m"))?.[1].trim().replace(/^["']|["']$/g, "") || "";
const missing = KEYS.filter((key) => !value(key));
if (missing.length) stop(`У файлі .env бракує: ${missing.join(", ")}. Запустіть npm run bot`);

for (const key of KEYS) {
  const secret = value(key);
  const { status, stdout, stderr } = vercel(["env", "add", key, "production", "--force"], { input: secret });
  if (status !== 0) stop(`Не вдалося зберегти ${key}:\n${`${stdout}${stderr}`.replaceAll(secret, "***")}`);
  console.log(`✓ ${key} збережено у Vercel`);
}

console.log("Публікую сайт, це близько хвилини…");
const { status, stdout, stderr } = vercel(["deploy", "--prod", "--yes"]);
if (status !== 0) stop(`Публікація не вдалася:\n${`${stdout}${stderr}`.slice(-1500)}`);
console.log("✓ Готово: сайт оновлено");
