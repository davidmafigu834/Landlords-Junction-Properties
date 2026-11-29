import { cache } from "react";
import { slugify } from "@/lib/utils";
import type { Profile, Property, PropertyType } from "@/lib/data/types";
import { isSegmiqConfigured } from "@/lib/segmiq";

type CatalogueAgent = {
  id: string;
  name: string;
  phone: string | null;
  role: string;
  image_url: string | null;
};

type CatalogueListing = {
  id: string;
  slug: string;
  reference: string | null;
  title: string;
  description: string;
  transaction: string;
  availability: string;
  category: string | null;
  price: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  size_sqm: number | null;
  suburb: string;
  address: string | null;
  photo_indexes: number[];
  image_urls: string[];
  agent_id: string | null;
  created_at: string;
  updated_at: string;
};

type CataloguePayload = {
  ok?: boolean;
  currency?: string | null;
  listings?: CatalogueListing[];
  agents?: CatalogueAgent[];
};

export type LiveCatalogue = {
  currency: string;
  properties: Property[];
  agents: Profile[];
};

async function fetchCatalogue(url: string, apiKey: string) {
  let current = url;
  for (let hop = 0; hop < 3; hop += 1) {
    const res = await fetch(current, {
      headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" },
      cache: "no-store",
      redirect: "manual",
    });
    if (res.status < 300 || res.status >= 400) return res;
    const location = res.headers.get("location");
    if (!location) return res;
    current = new URL(location, current).toString();
  }
  return fetch(current, {
    headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" },
    cache: "no-store",
    redirect: "manual",
  });
}

export const loadLiveCatalogue = cache(async (): Promise<LiveCatalogue | null> => {
  if (!isSegmiqConfigured()) return null;
  const origin = process.env.SEGMIQ_API_URL!.trim().replace(/\/$/, "");
  const apiKey = process.env.SEGMIQ_WEBSITE_API_KEY!.trim();

  try {
    const res = await fetchCatalogue(`${origin}/api/external-catalogue`, apiKey);
    const json = (await res.json().catch(() => null)) as CataloguePayload | null;
    if (!res.ok || !json?.ok) {
      console.error("[segmiq] catalogue unavailable", res.status, json);
      return { currency: "USD", properties: [], agents: [] };
    }
    return mapCatalogue(json);
  } catch (err) {
    console.error("[segmiq] catalogue request failed", err);
    return { currency: "USD", properties: [], agents: [] };
  }
});

function mapCatalogue(payload: CataloguePayload): LiveCatalogue {
  const currency = payload.currency && /^[A-Z]{3}$/.test(payload.currency) ? payload.currency : "USD";
  const agents = agentProfiles(payload.agents ?? []);
  const byId = new Map(agents.map((agent) => [agent.id, agent]));
  const properties = (payload.listings ?? []).map((listing) => {
    const status = listing.transaction === "rental" ? "TO_LET" : "FOR_SALE";
    const images = [
      ...listing.photo_indexes.map(
        (index) => `/api/catalogue-photo/${encodeURIComponent(listing.slug)}/${index}`,
      ),
      ...listing.image_urls.filter((url) => url.startsWith("https://")),
    ];
    return {
      id: listing.id,
      slug: listing.slug,
      title: listing.title,
      description: listing.description,
      status,
      type: propertyType(listing.transaction, listing.category),
      price: listing.price,
      currency,
      beds: listing.bedrooms,
      baths: listing.bathrooms,
      size_sqm: listing.size_sqm,
      suburb: listing.suburb || "Bulawayo",
      city: cityFrom(listing.address, listing.suburb),
      featured: false,
      on_show: false,
      published: true,
      images,
      agent_id: listing.agent_id ?? "",
      created_at: listing.created_at,
      updated_at: listing.updated_at,
      agent: listing.agent_id ? byId.get(listing.agent_id) : undefined,
      reference: listing.reference,
    } satisfies Property & { reference: string | null };
  });

  return { currency, properties, agents };
}

function agentProfiles(rows: CatalogueAgent[]): Profile[] {
  const used = new Set<string>();
  return rows.map((row) => {
    const base = slugify(row.name) || "agent";
    let slug = base;
    if (used.has(slug)) slug = `${base}-${row.id.slice(0, 8)}`;
    used.add(slug);
    return {
      id: row.id,
      name: row.name,
      email: "",
      role: "AGENT",
      phone: row.phone,
      title: row.role === "manager" ? "Manager" : "Agent",
      bio: null,
      image_url: row.image_url,
      active: true,
      slug,
      created_at: new Date(0).toISOString(),
    };
  });
}

function propertyType(transaction: string, category: string | null): PropertyType {
  if (transaction === "new_development") return "DEVELOPMENT";
  switch (category) {
    case "apartment":
      return "APARTMENT";
    case "commercial":
      return "COMMERCIAL";
    case "industrial":
      return "INDUSTRIAL";
    case "residential_stand":
      return "VACANT_LAND";
    case "agricultural":
      return "FARM";
    case "house":
    case "townhouse":
      return "HOUSE";
    default:
      return "HOUSE";
  }
}

function cityFrom(address: string | null, suburb: string | null) {
  const parts = (address ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const last = parts[parts.length - 1];
  if (last && last.toLowerCase() !== (suburb ?? "").toLowerCase()) return last;
  return "Bulawayo";
}
