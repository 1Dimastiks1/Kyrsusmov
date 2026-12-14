const LIMIT = 5;
const WINDOW = 10 * 60 * 1000;
const hits = new Map();

const json = (status, body) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const clean = (value, max) =>
  typeof value === "string"
    ? value
        .replace(/[\u0000-\u001f\u007f​-‏‪-‮]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, max)
    : "";

const escape = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function deliver(token, chat_id, message, moved = false) {
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id, ...message }),
    signal: AbortSignal.timeout(6000),
  });
  if (res.ok) return;
  const reply = await res.json().catch(() => ({}));
  const next = reply.parameters?.migrate_to_chat_id;
  if (next && !moved) {
    console.error(`Група змінила номер: замініть ${chat_id} на ${next} у TELEGRAM_CHAT_ID`);
    return deliver(token, next, message, true);
  }
  throw new Error(`Telegram ${res.status} ${reply.description || ""}`.trim());
}

function tooMany(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) return true;
  if (hits.size > 5000) hits.clear();
  hits.set(ip, [...recent, now]);
  return false;
}

function sameSite(request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || new URL(request.url).host;
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(request) {
  if (!sameSite(request)) return json(403, { error: "origin" });

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 4000) return json(413, { error: "size" });
    body = JSON.parse(raw);
  } catch {
    return json(400, { error: "json" });
  }
  if (!body || typeof body !== "object") return json(400, { error: "json" });
  if (body.website) return json(200, { ok: true });

  const name = clean(body.name, 80);
  const phone = clean(body.phone, 24);
  if (name.length < 2 || !/^380\d{9}$/.test(phone.replace(/\D/g, ""))) return json(422, { error: "fields" });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chats = (process.env.TELEGRAM_CHAT_ID || "").split(",").map((id) => id.trim()).filter(Boolean);
  if (!token || !chats.length) {
    console.error("TELEGRAM_BOT_TOKEN або TELEGRAM_CHAT_ID не задано");
    return json(503, { error: "config" });
  }

  const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  if (tooMany(ip)) return json(429, { error: "limit" });

  const child = clean(body.child, 80);
  const interest = clean(body.interest, 120);
  const number = `+${phone.replace(/\D/g, "")}`;
  const time = new Date().toLocaleString("uk-UA", { timeZone: "Europe/Kyiv", dateStyle: "long", timeStyle: "short" });
  const message = {
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    text: [
      body.page === "paddington" ? "🐻 <b>Нова заявка: садочок Paddington</b>" : "🎓 <b>Нова заявка: Перші Київські Курси</b>",
      "",
      `👤 ${escape(name)}`,
      `📞 ${number}`,
      child ? `🧒 Вік малюка: ${escape(child)}` : null,
      interest ? `💬 Цікавить: ${escape(interest)}` : null,
      "",
      `<i>${time}</i>`,
    ]
      .filter((line) => line !== null)
      .join("\n"),
    reply_markup: {
      inline_keyboard: [[
        { text: "Скопіювати номер", copy_text: { text: number } },
        { text: "Написати в Telegram", url: `https://t.me/${number}` },
      ]],
    },
  };

  const sent = await Promise.allSettled(chats.map((id) => deliver(token, id, message)));
  const failed = sent.filter((r) => r.status === "rejected");
  failed.forEach((r) => console.error("Заявку не доставлено:", r.reason?.name === "TimeoutError" ? "час вийшов" : String(r.reason?.message || "").replaceAll(token, "***")));
  return failed.length === chats.length ? json(502, { error: "telegram" }) : json(200, { ok: true });
}
