const WINDOW = 10 * 60 * 1000;
const LIMITS = { ip: 5, phone: 3, all: 60 };
const SIZE = 4000;
const hits = new Map();

const json = (status, body) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });

const clean = (value, max) =>
  typeof value === "string"
    ? value
        .slice(0, 400)
        .normalize("NFKC")
        .replace(/(\p{M})\p{M}+/gu, "$1")
        .replace(/[^\p{L}\p{M}\p{N}\s.,()+&'’ʼ"«»–—!?№-]/gu, " ")
        .replace(/(\d)\.(?=\d)/g, "$1,")
        .replace(/\.(?=\S)/g, ". ")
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

function network(ip) {
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [left, right = ""] = ip.split("::");
  const start = left ? left.split(":") : [];
  const end = right ? right.split(":") : [];
  const full = ip.includes("::") ? [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill("0"), ...end] : start;
  return full.slice(0, 4).map((part) => part.toLowerCase().replace(/^0+(?=.)/, "")).join(":");
}

function tooMany(limits) {
  const now = Date.now();
  for (const [key, times] of hits) if (now - times.at(-1) >= WINDOW) hits.delete(key);
  const recent = limits.map(([key, limit]) => [key, limit, (hits.get(key) || []).filter((t) => now - t < WINDOW)]);
  if (recent.some(([, limit, times]) => times.length >= limit)) return true;
  recent.forEach(([key, , times]) => hits.set(key, [...times, now]));
  return false;
}

function sameSite(request) {
  const origin = request.headers.get("origin");
  const from = request.headers.get("sec-fetch-site");
  if (!origin || (from && from !== "same-origin")) return false;
  try {
    const { host, protocol } = new URL(origin);
    if (process.env.VERCEL && protocol !== "https:") return false;
    return host === (request.headers.get("x-forwarded-host") || request.headers.get("host") || new URL(request.url).host);
  } catch {
    return false;
  }
}

async function read(request) {
  if (Number(request.headers.get("content-length")) > SIZE) return null;
  const chunks = [];
  let size = 0;
  for await (const chunk of request.body || []) {
    size += chunk.length;
    if (size > SIZE) return null;
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export async function POST(request) {
  if (!sameSite(request)) return json(403, { error: "origin" });

  if (!/^application\/json\b/i.test(request.headers.get("content-type") || "")) return json(415, { error: "type" });

  let body;
  try {
    const raw = await read(request);
    if (raw === null) return json(413, { error: "size" });
    body = JSON.parse(raw);
  } catch {
    return json(400, { error: "json" });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json(400, { error: "json" });
  if (body.website) return json(200, { ok: true });

  const name = clean(body.name, 60);
  const phone = typeof body.phone === "string" ? body.phone.slice(0, 24).replace(/\D/g, "") : "";
  if (name.length < 2 || !/\p{L}/u.test(name) || !/^380[3-9]\d{8}$/.test(phone)) return json(422, { error: "fields" });

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chats = (process.env.TELEGRAM_CHAT_ID || "").split(",").map((id) => id.trim()).filter(Boolean);
  if (!token || !chats.length) {
    console.error("TELEGRAM_BOT_TOKEN або TELEGRAM_CHAT_ID не задано");
    return json(503, { error: "send" });
  }

  const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  if (tooMany([[`ip ${network(ip)}`, LIMITS.ip], [`phone ${phone}`, LIMITS.phone], ["all", LIMITS.all]])) return json(429, { error: "limit" });

  const child = clean(body.child, 40);
  const interest = clean(body.interest, 60);
  const number = `+${phone}`;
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
  return failed.length === chats.length ? json(502, { error: "send" }) : json(200, { ok: true });
}
