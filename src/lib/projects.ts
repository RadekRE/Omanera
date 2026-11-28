import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

const loc = z.object({ title: z.string(), summary: z.string(), description: z.string(), highlights: z.array(z.string()) });
const PriceRow = z.object({
  unit: z.string(), type: z.string(), floor: z.string(), bedrooms: z.string(), view: z.string(),
  terrace_m2: z.number().nullable(), balcony_m2: z.number().nullable(), garden_m2: z.number().nullable(), gsa_m2: z.number(),
  price_net: z.number(), vat: z.number(), price_total: z.number(), upfront_only: z.boolean()
});
export const ProjectSchema = z.object({
  slug: z.string(),
  status: z.enum(["draft", "published"]),
  fictional: z.boolean().optional(),
  developer: z.object({ name: z.string(), website: z.string().optional(), contact: z.object({ phone: z.string().optional(), email: z.string().optional() }).optional() }),
  location: z.string(),
  location_note: z.string().optional(),
  coordinates: z.object({ lat: z.number(), lng: z.number() }).optional(),
  type: z.enum(["apartment", "villa", "townhouse"]),
  stage: z.enum(["planned", "under_construction", "completed"]),
  completion: z.string(),
  currency: z.string(),
  vat_pct: z.number().optional(),
  price_list_date: z.string().optional(),
  units: z.array(z.object({ name: z.string(), area_m2: z.number(), area_max_m2: z.number().optional(), price_from: z.number(), available: z.number() })),
  price_list: z.array(PriceRow).optional(),
  payment_plan: z.object({ summary: z.string(), construction_start: z.string().optional(), milestones: z.array(z.object({ pct: z.number(), key: z.string(), date: z.string() })) }).optional(),
  estimate: z.object({ rental_yield_pct: z.number().nullable(), source: z.string(), as_of: z.string() }),
  images: z.array(z.union([z.string(), z.object({ src: z.string(), alt: z.string() })])),
  i18n: z.object({ cs: loc, de: loc, en: loc, pl: loc })
});
export type Project = z.infer<typeof ProjectSchema>;

const DIR = path.join(process.cwd(), "content/projects");

// Datová vrstva: dnes JSON v repu; později lze přepnout na Supabase beze změny UI.
export function getProjects(): Project[] {
  return fs.readdirSync(DIR).filter((f) => f.endsWith(".json"))
    .map((f) => ProjectSchema.parse(JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8"))))
    .filter((p) => p.status === "published");
}
export const getProject = (slug: string) => getProjects().find((p) => p.slug === slug);
export const minPrice = (p: Project) => Math.min(...p.units.map((u) => u.price_from));

export const LocationSchema = z.object({ slug: z.string(), i18n: z.record(z.string(), z.object({ name: z.string(), description: z.string() })) });
export function getLocations() {
  const d = path.join(process.cwd(), "content/locations");
  return fs.readdirSync(d).map((f) => LocationSchema.parse(JSON.parse(fs.readFileSync(path.join(d, f), "utf8"))));
}
