import { useEffect, useState } from "react";

const fmt = (tz) => new Date().toLocaleTimeString("uk-UA", { timeZone: tz, hour: "2-digit", minute: "2-digit" });

export default function Clock({ tz }) {
  const [time, setTime] = useState(() => fmt(tz));
  useEffect(() => {
    const id = setInterval(() => setTime(fmt(tz)), 20000);
    return () => clearInterval(id);
  }, [tz]);
  return <b>{time}</b>;
}
