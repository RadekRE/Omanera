import Image from "next/image";
import { Newsreader, Manrope } from "next/font/google";
import { brand } from "@brand/brand.config";
import { Link } from "@/i18n/navigation";
import type { Project } from "@/lib/projects";
import { listingCopy, OMR_EUR, type ListingLocale } from "@/lib/listing-copy";
import { TopBar, SubNav, PayCalc, LeadForm } from "./ListingClient";
import "./listing.css";

const serif = Newsreader({ subsets: ["latin", "latin-ext"], weight: ["400", "500"], variable: "--lx-serif", display: "swap" });
const sans = Manrope({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--lx-sans", display: "swap" });

const floorTo = (n: number, step: number) => Math.floor(n / step) * step;
const AMENITY_ICONS = [
  "M2 17c3 0 3-2 6-2s3 2 6 2 3-2 6-2M2 21c3 0 3-2 6-2s3 2 6 2 3-2 6-2M8 13V5a2 2 0 0 1 4 0M14 13V5a2 2 0 0 1 4 0",
  "M12 3c4 4 5 8 0 14-5-6-4-10 0-14zM12 17v4",
  "M5 20V8l7-5 7 5v12zM9 20v-6h6v6",
  "M4 8h16v12H4zM8 8V5h8v3",
  "M8 8a3 3 0 1 0 0 .01M16 9a2.500 2.500 0 1 0 0 .01M3 20c0-4 3-6 5-6s5 2 5 6M14 20c0-3 2-5 4-5s3 2 3 5",
  "M12 4v6M7 20c0-5 2-8 5-10 3 2 5 5 5 10M4 20h16",
  "M3 9h18v8H3zM8 17v2M16 17v2",
  "M3 18c4-6 14-6 18 0M12 6v3M6 9l2 2M18 9l-2 2"
];
const PLAN_SVG = [
  <path key="a" d="M90 20v70M20 90h110M130 90v40" />, <path key="b" d="M80 20v60M20 80h100M120 80v50M150 20v40" />,
  <path key="c" d="M70 15v70M15 85h100M115 85v50M140 15v40" />, <path key="d" d="M100 15v120M15 70h85" />
];

export default function AlmarListing({ p, locale }: { p: Omit<Project, "price_list" | "i18n" | "location_note">; locale: ListingLocale }) {
  const c = listingCopy(locale);
  const fmt = (n: number) => n.toLocaleString(locale);
  const cur = p.currency;
  const nf = (n: number) => `${fmt(n)} ${cur}`;
  const eur = (omr: number) => `≈ ${fmt(floorTo(omr * OMR_EUR, 5000))} €`;
  const minOmr = Math.min(...p.units.map((u) => u.price_from));
  const minArea = Math.min(...p.units.map((u) => u.area_m2));
  const maxArea = Math.max(...p.units.map((u) => u.area_max_m2 ?? u.area_m2));
  const done = p.completion.replace(/^(\d{4})-(Q\d)$/, "$2 $1");
  const photos = p.images.map((i) => (typeof i === "string" ? { src: i, alt: brand.name } : i));
  const gal = [photos[0], photos[1], photos[2], photos[3], photos[4]].filter(Boolean);
  const ms = p.payment_plan?.milestones ?? [];
  const first = ms[0]?.pct ?? 10, last = ms[ms.length - 1]?.pct ?? 36;
  const mid = ms.slice(1, -1);
  const stagePct = mid[0]?.pct ?? 9;
  const ld = { "@context": "https://schema.org", "@type": "Product", name: "Almar", description: c.metaDesc, ...(photos[0] ? { image: photos[0].src } : {}), offers: { "@type": "Offer", priceCurrency: cur, price: floorTo(minOmr, 5000) } };
  const legal = brand.legal;

  return <div className={`lx ${serif.variable} ${sans.variable}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <TopBar>
      <Link href="/" className="lx-logo">
        <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M13 60V33C13 21 21.500 11 32 11S51 21 51 33V60" fill="none" stroke="currentColor" strokeWidth="4.500" /><path d="M22 60V35C22 29.500 26.500 25 32 25S42 29.500 42 35V60" fill="none" stroke="currentColor" strokeWidth="2" opacity=".55" /><circle cx="32" cy="38" r="6.500" className="sun" /></svg>
        {brand.name}
      </Link>
      <div className="r">
        <nav className="lang" aria-label="Language">{(["cs", "de", "en", "pl"] as const).map((l) => <Link key={l} href="/projects/almar" locale={l} className={l === locale ? "on" : ""}>{l.toUpperCase()}</Link>)}</nav>
        <a className="lx-btn brass sm" href="#poptavka">{c.getOffer}</a>
      </div>
    </TopBar>

    <div className="lx-hero">
      <Image src={photos[0].src} alt={photos[0].alt} fill priority sizes="100vw" style={{ objectFit: "cover" }} />
      <div className="in"><div className="lx-wrap">
        <span className="badge">{c.badge}</span>
        <h1>{c.h1}</h1>
        <p className="sub">{c.sub}</p>
        <div className="ctas"><a className="lx-btn brass" href="#poptavka">{c.ctaPrimary}</a><a className="lx-btn ghost" href="#platba">{c.ctaGhost}</a></div>
      </div></div>
    </div>
    <div className="lx-facts"><div className="lx-wrap"><div className="grid">
      <div><small>{c.facts.type}</small><b>{c.facts.typeV}</b></div>
      <div><small>{c.facts.area}</small><b>{Math.round(minArea)} – {Math.round(maxArea)} m²</b></div>
      <div><small>{c.facts.from}</small><b>{eur(minOmr)}</b></div>
      <div><small>{c.facts.done}</small><b>{done}</b></div>
      <div><small>{c.facts.plan}</small><b>{c.facts.planV.replace("10", String(first))}</b></div>
    </div></div></div>

    <SubNav items={c.nav} />

    <div className="lx-wrap"><div className="cols"><div>
      <section id="prehled" className="first">
        <div className="eyebrow">{c.why.eyebrow}</div><h2>{c.why.h2}</h2><p className="lead">{c.why.lead}</p>
        <div className="why">{c.why.items.map(([h, t], i) => <div key={h}><i>0{i + 1}</i><h3>{h}</h3><p>{t}</p></div>)}</div>
      </section>

      <section id="galerie">
        <div className="eyebrow">{c.gal.eyebrow}</div><h2>{c.gal.h2}</h2>
        <div className="gal">
          {gal.map((g, i) => <div key={g.src}><Image src={g.src} alt={g.alt} fill sizes={i === 0 ? "(max-width:980px) 100vw, 520px" : "260px"} style={{ objectFit: "cover" }} /><span>{c.gal.labels[i]}</span></div>)}
        </div>
        <p className="cap">{c.gal.more.replace(" →", "")}. {c.gal.cap}</p>
      </section>

      <section id="jednotky">
        <div className="eyebrow">{c.units.eyebrow}</div><h2>{c.units.h2}</h2><p className="lead">{c.units.lead}</p>
        <div className="units">
          {p.units.filter((u) => u.name !== "2 BR + study").map((u, i) => {
            const few = u.available <= 1; const area = u.area_max_m2 && Math.round(u.area_max_m2) !== Math.round(u.area_m2) ? `${Math.round(u.area_m2)} – ${Math.round(u.area_max_m2)}` : `${Math.round(u.area_m2)}`;
            return <div className="unit" key={u.name}>
              <div className="plan"><svg viewBox="0 0 200 150" aria-hidden="true"><rect x="15" y="15" width="170" height="120" /> {PLAN_SVG[i % PLAN_SVG.length]}</svg><b>{c.units.plan}</b></div>
              <div className="bd"><h3>{c.units.names[u.name] ?? u.name}</h3><div className="m">{area} m²</div>
                {few ? <div className="p">{c.units.onRequest}<small>{c.units.limited}</small></div>
                  : <div className="p">{c.units.fromWord} {eur(u.price_from)}<small>{c.units.priceNote}</small></div>}
                <a href="#poptavka">{few ? c.units.offerLink : c.units.planLink}</a></div>
            </div>;
          })}
        </div>
        <div className="note-box" dangerouslySetInnerHTML={{ __html: c.units.box }} />
      </section>

      <section id="platba">
        <div className="eyebrow">{c.pay.eyebrow}</div><h2>{c.pay.h2}</h2><p className="lead">{c.pay.lead}</p>
        <div className="pay">
          <div className="bar" role="img" aria-label={c.pay.h2}>
            {ms.map((m, i) => <div key={m.key} className={i === 0 ? "first" : i === ms.length - 1 ? "last" : ""} style={{ flex: m.pct }}>{m.pct} %{i === ms.length - 1 ? ` ${c.pay.handoverBar}` : ""}</div>)}
          </div>
          <div className="lbl"><span style={{ flex: first }}>{c.pay.signing}</span><span style={{ flex: mid.reduce((s, m) => s + m.pct, 0) }}>{c.pay.stages}</span><span style={{ flex: last }}>{c.pay.handover}</span></div>
          <PayCalc c={c.pay} locale={locale} currency={cur} stageCount={mid.length} stagePct={stagePct} firstPct={first} lastPct={last} />
        </div>
        <p className="cap">{c.pay.cap}</p>
      </section>

      <section id="lokalita">
        <div className="eyebrow">{c.loc.eyebrow}</div><h2>{c.loc.h2}</h2><p className="lead">{c.loc.lead}</p>
        <div className="loc">
          <div className="map"><svg viewBox="0 0 500 380" preserveAspectRatio="xMidYMid slice" role="img" aria-label={c.loc.h2}>
            <rect width="500" height="380" className="m-sea0" />
            <path d="M0 0h500v140C400 120 330 170 230 150S60 120 0 160z" className="m-sea" />
            <path d="M0 160C60 120 160 150 230 150s170-30 270-10v240H0z" className="m-land" />
            <path d="M0 250C120 230 260 270 500 240" className="m-road" /><path d="M200 380C210 300 260 260 330 200" className="m-road" />
            <circle cx="260" cy="190" r="26" className="m-halo" /><circle cx="260" cy="190" r="11" className="m-pin" />
            <text x="280" y="186" className="m-t">{c.loc.project}</text><circle cx="420" cy="270" r="6" className="m-dot" /><text x="380" y="296" className="m-t s">{c.loc.airport}</text>
          </svg></div>
          <ul className="dist">{c.loc.dist.map(([a, b]) => <li key={a}><span>{a}</span><b>{b}</b></li>)}</ul>
        </div>
        <p className="cap">{c.loc.cap}</p>
      </section>

      <section id="vybaveni">
        <div className="eyebrow">{c.am.eyebrow}</div><h2>{c.am.h2}</h2>
        <div className="am">{c.am.items.map((a, i) => <div key={a}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={AMENITY_ICONS[i]} /></svg>{a}</div>)}</div>
      </section>

      <section id="postup">
        <div className="eyebrow">{c.steps.eyebrow}</div><h2>{c.steps.h2}</h2><p className="lead">{c.steps.lead}</p>
        <div className="steps">{c.steps.items.map(([h, t]) => <div key={h}><h3>{h}</h3><p>{t}</p></div>)}</div>
      </section>

      <section id="otazky">
        <div className="eyebrow">{c.trust.eyebrow}</div><h2>{c.trust.h2}</h2><p className="lead" style={{ marginBottom: 24 }}>{c.trust.lead}</p>
        {c.trust.faq.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
    </div>

    <aside className="aside" id="poptavka"><LeadForm c={c.form} locale={locale} /></aside>
    </div></div>

    <div className="lx-band"><h2>{c.band.h2}</h2><p>{c.band.p}</p><a className="lx-btn brass" href="#poptavka">{c.getOffer}</a></div>
    <footer className="lx-foot"><div className="lx-wrap">
      <b>{brand.name}</b> · {c.footer.operator}: {legal.companyName}, {legal.registration}, {legal.address}, {legal.email}. {c.footer.broker}<br />
      {c.footer.disc}<br />{c.footer.links}
    </div></footer>
    <div className="lx-mbar"><a className="p" href="#poptavka">{c.getOffer}</a></div>
  </div>;
}
