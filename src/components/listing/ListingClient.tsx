"use client";
import { useEffect, useState, type FormEvent } from "react";
import type { Copy } from "@/lib/listing-copy";

export function TopBar({ children }: { children: React.ReactNode }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => { const f = () => setSolid(window.scrollY > 60); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  return <header className={`lx-top${solid ? " solid" : ""}`}>{children}</header>;
}

export function SubNav({ items }: { items: [string, string][] }) {
  const [cur, setCur] = useState(0);
  useEffect(() => {
    const f = () => {
      const y = window.scrollY + 180; let c = 0;
      items.forEach(([id], i) => { const el = document.getElementById(id); if (el && el.offsetTop <= y) c = i; });
      setCur(c);
    };
    f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f);
  }, [items]);
  return <div className="lx-subnav"><div className="lx-wrap">{items.map(([id, label], i) => <a key={id} href={`#${id}`} className={i === cur ? "on" : ""}>{label}</a>)}</div></div>;
}

export function PayCalc({ c, locale, currency, stageCount, stagePct, firstPct, lastPct }: { c: Copy["pay"]; locale: string; currency: string; stageCount: number; stagePct: number; firstPct: number; lastPct: number }) {
  const [v, setV] = useState(150000);
  const f = (n: number) => `${Math.round(n).toLocaleString(locale)} ${currency}`;
  return <div className="lx-calc">
    <div>
      <div className="big">{c.calcTitle}</div>
      <p>{c.calcHint}</p>
      <label htmlFor="lx-pr">{c.price}: <b>{f(v)}</b></label>
      <input id="lx-pr" type="range" min={100000} max={500000} step={5000} value={v} onChange={(e) => setV(+e.target.value)} />
    </div>
    <div className="out">
      <small>{c.atSigning} ({firstPct} %)</small><b>{f(v * firstPct / 100)}</b>
      <small>{c.eachStage.replace("{n}", String(stageCount))} ({stagePct} %)</small><b>{f(v * stagePct / 100)}</b>
      <small>{c.atHandover} ({lastPct} %)</small><b>{f(v * lastPct / 100)}</b>
    </div>
  </div>;
}

export function LeadForm({ c, locale }: { c: Copy["form"]; locale: string }) {
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [demo, setDemo] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (!fd.get("name") || !fd.get("email") || !fd.get("consent")) { setState("err"); return; }
    setState("busy");
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        name: fd.get("name"), email: fd.get("email"), message: String(fd.get("interest") ?? ""), projectSlug: "almar", locale, consentPrivacy: true, consentMarketing: false, website: String(fd.get("website") ?? "") }) });
      if (res.status === 501) { setDemo(true); setState("ok"); } else if (res.ok) setState("ok"); else setState("err");
    } catch { setState("err"); }
  }
  if (state === "ok") return <div className="lx-form"><h3>{c.okTitle}</h3>{demo && <p>{c.demo}</p>}</div>;
  return <form className="lx-form" onSubmit={submit} noValidate>
    <h3>{c.h}</h3><p>{c.p}</p>
    <ul className="checks">{c.checks.map((x) => <li key={x}>{x}</li>)}</ul>
    <label htmlFor="lx-n">{c.name}</label><input id="lx-n" name="name" autoComplete="name" required />
    <label htmlFor="lx-e">{c.email}</label><input id="lx-e" name="email" type="email" autoComplete="email" required />
    <label htmlFor="lx-i">{c.interest}</label>
    <select id="lx-i" name="interest">{c.opts.map((o) => <option key={o}>{o}</option>)}</select>
    <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
    <label className="consent"><input type="checkbox" name="consent" /> <span>{c.consent}</span></label>
    {state === "err" && <p className="lx-err" role="alert">{c.err}</p>}
    <button className="lx-btn brass" type="submit" disabled={state === "busy"}>{c.submit}</button>
  </form>;
}
