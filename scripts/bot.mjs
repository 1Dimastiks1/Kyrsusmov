import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const FILE = process.env.BOT_ENV_FILE || ".env";
const API = "https://api.telegram.org";
const WAIT = 5 * 60 * 1000;

const read = () => (existsSync(FILE) ? readFileSync(FILE, "utf8") : "");
const value = (key) => read().match(new RegExp(`^${key}=(.*)$`, "m"))?.[1].trim().replace(/^["']|["']$/g, "") || "";
const write = (key, next) => {
  const text = read();
  const line = `${key}=${next}`;
  const found = new RegExp(`^${key}=.*$`, "m");
  writeFileSync(FILE, found.test(text) ? text.replace(found, line) : `${text.replace(/\n*$/, text ? "\n" : "")}${line}\n`, { mode: 0o600 });
};
const stop = (message) => {
  console.error(message);
  process.exit(1);
};

if (!existsSync(FILE)) writeFileSync(FILE, "TELEGRAM_BOT_TOKEN=\nTELEGRAM_CHAT_ID=\n", { mode: 0o600 });

const token = value("TELEGRAM_BOT_TOKEN");
if (!token) {
  stop([
    "Крок 1. У Telegram відкрийте @BotFather, надішліть /newbot і придумайте назву.",
    `Крок 2. Вставте отриманий токен у файл ${FILE} після TELEGRAM_BOT_TOKEN=`,
    "Крок 3. Запустіть npm run bot ще раз.",
  ].join("\n"));
}

const call = async (method, body = {}) => {
  const res = await fetch(`${API}/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(40000),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(data.error_code === 401 || data.error_code === 404 ? "токен неправильний, перевірте його у файлі .env" : data.description);
  return data.result;
};

const nameOf = (chat) => chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(" ") || String(chat.id);

async function connect(username) {
  const code = randomBytes(6).toString("hex");
  console.log("Куди надсилати заявки? Відкрийте одне посилання і натисніть «Старт»:");
  console.log(`  собі:    https://t.me/${username}?start=${code}`);
  console.log(`  у групу: https://t.me/${username}?startgroup=${code}`);
  console.log("Чекаю до 5 хвилин…");
  const end = Date.now() + WAIT;
  let offset = 0;
  while (Date.now() < end) {
    const updates = await call("getUpdates", { offset, timeout: 25, allowed_updates: ["message"] });
    for (const update of updates) {
      offset = update.update_id + 1;
      const { text = "", chat } = update.message || {};
      if (chat && text.startsWith("/start") && text.trim().endsWith(code)) {
        await call("getUpdates", { offset, timeout: 0 });
        return chat;
      }
    }
  }
  throw new Error("ніхто не натиснув «Старт», запустіть команду ще раз");
}

try {
  const me = await call("getMe");
  console.log(`Бот: @${me.username}`);
  let chats = value("TELEGRAM_CHAT_ID").split(",").map((id) => id.trim()).filter(Boolean);
  if (!chats.length || process.argv.includes("add")) {
    const chat = await connect(me.username);
    chats = [...new Set([...chats, String(chat.id)])];
    write("TELEGRAM_CHAT_ID", chats.join(","));
    console.log(`Підключено: ${nameOf(chat)}`);
  }
  for (const chat_id of chats) await call("sendMessage", { chat_id, text: "✅ Бот підключено. Сюди приходитимуть заявки з сайту." });
  console.log("Перевірте Telegram: прийшло пробне повідомлення.");
  console.log("Щоб заявки працювали на сайті, додайте TELEGRAM_BOT_TOKEN і TELEGRAM_CHAT_ID з файлу .env у Vercel → Settings → Environment Variables і зробіть Redeploy.");
  console.log("Додати ще одного отримувача: npm run bot -- add");
} catch (e) {
  stop(`Не вийшло: ${e.message.replaceAll(token, "***")}`);
}
