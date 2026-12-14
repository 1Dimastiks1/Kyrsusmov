import { useState } from "react";
import { useAnimate } from "framer-motion";

const digits = (value) => value.replace(/\D/g, "");

export function formatPhone(value, prev = "") {
  let d = digits(value);
  const erasing = value.length < prev.length;
  if (erasing && d.length < 4) return "";
  if (erasing && d === digits(prev)) d = d.slice(0, -1);
  if (d.startsWith("380")) d = d.slice(3);
  else if (d.startsWith("80")) d = d.slice(2);
  else if (d.startsWith("0")) d = d.slice(1);
  d = d.slice(0, 9);
  let out = "+380";
  if (d.length) out += " (" + d.slice(0, 2);
  if (d.length >= 2) out += ")";
  if (d.length > 2) out += " " + d.slice(2, 5);
  if (d.length > 5) out += "-" + d.slice(5, 7);
  if (d.length > 7) out += "-" + d.slice(7, 9);
  return out;
}

async function sendLead(data) {
  const page = location.pathname.includes("paddington") ? "paddington" : "home";
  const res = await fetch(new URL("./api/lead", document.baseURI), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, page }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(String(res.status));
}

const blank = { name: "", child: "", phone: "", consent: true };

export function useLeadForm(initial, onDone) {
  const start = { ...blank, ...initial };
  const [scope, animate] = useAnimate();
  const [values, setValues] = useState(start);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  const set = (key) => (value) => {
    setValues((v) => ({ ...v, [key]: key === "phone" ? formatPhone(value, v.phone) : value }));
    setErrors((e) => ({ ...e, [key]: false }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const next = {
      name: values.name.trim().length < 2,
      phone: !/^380[3-9]\d{8}$/.test(digits(values.phone)),
      consent: !values.consent,
    };
    setErrors(next);
    if (next.name || next.phone || next.consent) {
      animate(scope.current, { x: [-10, 8, -5, 3, 0] }, { duration: 0.5 });
      const first = next.name ? "name" : next.phone ? "phone" : null;
      if (first) form.querySelector(`[name="${first}"]`)?.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    setSending(true);
    setFailed(false);
    try {
      await sendLead(data);
      setValues(start);
      onDone?.(data, form);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  return { ref: scope, values, errors, sending, failed, set, onSubmit };
}
