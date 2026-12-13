const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  console.error("Додайте TELEGRAM_BOT_TOKEN у файл .env");
  process.exit(1);
}
const call = async (method) => {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`);
  const data = await res.json();
  if (!data.ok) throw new Error(data.description);
  return data.result;
};
try {
  const me = await call("getMe");
  const updates = await call("getUpdates");
  const chats = new Map();
  for (const u of updates) {
    const chat = (u.message || u.channel_post || u.my_chat_member)?.chat;
    if (chat) chats.set(chat.id, chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(" "));
  }
  console.log(`Бот: @${me.username}`);
  if (!chats.size) console.log("Напишіть боту будь-що або додайте його в групу і запустіть команду ще раз.");
  for (const [id, title] of chats) console.log(`TELEGRAM_CHAT_ID=${id}   ${title}`);
} catch (e) {
  console.error("Telegram відповів помилкою:", e.message.replaceAll(token, "***"));
  process.exit(1);
}
