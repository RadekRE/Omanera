import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getProject, getProjects } from "@/lib/projects";
import AlmarListing from "@/components/listing/AlmarListing";
import { listingCopy } from "@/lib/listing-copy";
type L = "cs" | "de" | "en" | "pl";
export const generateStaticParams = () => getProjects().flatMap((p) => ["cs", "de", "en", "pl"].map((locale) => ({ locale, slug: p.slug })));
export async function generateMetadata({ params }: { params: Promise<{ locale: L; slug: string }> }) {
  const { locale, slug } = await params; const p = getProject(slug); if (!p) return {};
  if (slug === "almar") { const c = listingCopy(locale); return { title: c.metaTitle, description: c.metaDesc }; }
  return { title: p.i18n[locale].title, description: p.i18n[locale].summary };
}
export default async function ProjectPage({ params }: { params: Promise<{ locale: L; slug: string }> }) {
  const { locale, slug } = await params; setRequestLocale(locale);
  const p = getProject(slug); if (!p) notFound();
  if (p.slug === "almar") { const { price_list: _a, i18n: _b, location_note: _c, ...pub } = p; return <AlmarListing p={pub} locale={locale} />; }
  const t = await getTranslations("project"); const l = p.i18n[locale];
  const fmt = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 2 });
  const gallery = p.images.map((i) => (typeof i === "string" ? { src: i, alt: l.title } : i));
  const hasVat = p.vat_pct != null;
  const ld = { "@context": "https://schema.org", "@type": "Product", name: l.title, description: l.summary, ...(gallery[0] ? { image: gallery[0].src } : {}), offers: { "@type": "Offer", priceCurrency: p.currency, price: Math.min(...p.units.map((u) => u.price_from)) } };
  return (<article>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <h1>{l.title}</h1>
    {gallery.length > 0 && <>
      <div style={{ position: "relative", aspectRatio: "16 / 9", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
        <Image src={gallery[0].src} alt={gallery[0].alt} fill priority sizes="(max-width: 1100px) 100vw, 1100px" style={{ objectFit: "cover" }} />
      </div>
      {gallery.length > 1 && <div className="grid" style={{ marginTop: "var(--space-2)", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: "var(--space-2)" }} aria-label={t("gallery")}>
        {gallery.slice(1).map((g) => <div key={g.src} style={{ position: "relative", aspectRatio: "3 / 2", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
          <Image src={g.src} alt={g.alt} fill loading="lazy" sizes="(max-width: 600px) 50vw, 220px" style={{ objectFit: "cover" }} />
        </div>)}
      </div>}
      <p className="muted">{t("imagesNote")}</p>
    </>}
    {p.fictional && <p className="muted">Ukázková data / sample data – fiktivní projekt.</p>}
    <p>{l.description}</p>
    <ul>{l.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
    <p className="muted">{t("location")}: {p.location_note ?? p.location} · {t(`stage.${p.stage}`)} · {t("completion")} {p.completion}</p>
    <h2>{t("units")}</h2>
    <table><thead><tr><th></th><th>{t("area")}</th><th>{t("from")}</th><th>{t("available")}</th></tr></thead>
      <tbody>{p.units.map((u) => <tr key={u.name}><td>{u.name}</td><td>{fmt(u.area_m2)}{u.area_max_m2 && u.area_max_m2 !== u.area_m2 ? `–${fmt(u.area_max_m2)}` : ""} m²</td><td>{fmt(u.price_from)} {p.currency}</td><td>{u.available}</td></tr>)}</tbody></table>
    {hasVat && <p className="muted">{t("vatNote")} {p.price_list_date && t("pricesAsOf", { date: p.price_list_date })} {p.price_list && t("unitsNote", { n: p.price_list.length })}</p>}
    {p.price_list && <details>
      <summary>{t("priceList")} ({p.price_list.length})</summary>
      <div style={{ overflowX: "auto" }}>
        <table><thead><tr><th>{t("unit")}</th><th>{t("type")}</th><th>{t("floor")}</th><th>{t("view")}</th><th>{t("gsa")}</th><th>{t("outdoor")}</th><th>{t("net")}</th><th>{t("vat")}</th><th>{t("total")}</th></tr></thead>
          <tbody>{p.price_list.map((r) => <tr key={r.unit}>
            <td>{r.unit}</td><td>{r.type} · {r.bedrooms}</td><td>{r.floor}</td><td>{r.view}</td><td>{fmt(r.gsa_m2)} m²</td>
            <td>{[r.terrace_m2, r.balcony_m2, r.garden_m2].map((v) => (v == null ? "–" : fmt(v))).join(" / ")}</td>
            <td>{fmt(r.price_net)}{r.upfront_only ? " *" : ""}</td><td>{fmt(r.vat)}</td><td>{fmt(r.price_total)} {p.currency}</td></tr>)}</tbody></table>
      </div>
      {p.price_list.some((r) => r.upfront_only) && <p className="muted">* {t("upfront")}</p>}
    </details>}
    {p.payment_plan && <>
      <h2>{t("payment")}</h2>
      <table><tbody>{p.payment_plan.milestones.map((m) => <tr key={m.key}><td>{m.pct} %</td><td>{t(`milestone.${m.key}`)}</td><td>{m.date === "Upon signing" ? t("uponSigning") : m.date}</td></tr>)}</tbody></table>
      <p className="muted">{p.payment_plan.construction_start && t("constructionStart", { date: p.payment_plan.construction_start })} {t("paymentNote")}</p>
    </>}
    {p.estimate.rental_yield_pct != null && <p className="card"><strong>{t("estimate")}:</strong> {p.estimate.rental_yield_pct} % ({p.estimate.source}, {p.estimate.as_of}). {(await getTranslations())("disclaimer")}</p>}
    <p><Link className="btn" href={{ pathname: "/chat", query: { project: p.slug } }}>{t("askAi")}</Link> <Link className="btn alt" href="/about">{t("inquiry")}</Link></p>
  </article>);
}
