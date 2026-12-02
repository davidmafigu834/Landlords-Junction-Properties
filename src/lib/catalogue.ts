import { cache } from "react";
import { slugify } from "@/lib/utils";
import type { Profile, Property, PropertyStatus, PropertyType } from "@/lib/data/types";
import { isSegmiqConfigured } from "@/lib/segmiq";

type CatalogueAgent = {
  id: string;
  name: string;
  phone: string | null;
  role: string;
  image_url: string | null;
  handle?: string | null;
  whatsapp?: string | null;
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

export type MarketingAgent = {
  id: string;
  handle: string;
  name: string;
  title: string;
  phone: string | null;
  whatsapp: string | null;
  image_url: string | null;
};

export type LiveCatalogue = {
  currency: string;
  properties: Property[];
  agents: Profile[];
  agentLinks: MarketingAgent[];
};

async function fetchCatalogue(url: string, apiKey: string, init?: RequestInit) {
  const headers = {
    Authorization: `Bearer ${apiKey}`,
    Accept: "application/json",
    ...(init?.headers instanceof Headers
      ? Object.fromEntries(init.headers.entries())
      : (init?.headers as Record<string, string> | undefined)),
  };
  let current = url;
  for (let hop = 0; hop < 4; hop += 1) {
    const res = await fetch(current, {
      ...init,
      headers,
      cache: "no-store",
      redirect: "manual",
    });
    if (res.status < 300 || res.status >= 400) return res;
    const location = res.headers.get("location");
    if (!location) return res;
    current = new URL(location, current).toString();
  }
  return fetch(current, { ...init, headers, cache: "no-store", redirect: "manual" });
}

export async function recordCatalogueVisit(
  slug: string,
  handle: string,
  channel: string | null,
  forwarded: { userAgent: string | null; referrer: string | null },
) {
  if (!isSegmiqConfigured()) return;
  const origin = process.env.SEGMIQ_API_URL!.trim().replace(/\/$/, "");
  const apiKey = process.env.SEGMIQ_WEBSITE_API_KEY!.trim();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (forwarded.userAgent) headers["user-agent"] = forwarded.userAgent;
  if (forwarded.referrer) headers.referer = forwarded.referrer;
  try {
    await fetchCatalogue(`${origin}/api/external-catalogue/visit`, apiKey, {
      method: "POST",
      headers,
      body: JSON.stringify({ slug, handle, channel }),
    });
  } catch (err) {
    console.error("[segmiq] visit was not recorded", err);
  }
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
      return { currency: "USD", properties: [], agents: [], agentLinks: [] };
    }
    return mapCatalogue(json);
  } catch (err) {
    console.error("[segmiq] catalogue request failed", err);
    return { currency: "USD", properties: [], agents: [], agentLinks: [] };
  }
});

function websiteStatus(listing: CatalogueListing): PropertyStatus {
  if (listing.availability === "sold") return "SOLD";
  if (listing.availability === "let" || listing.availability === "rented") return "LET";
  return listing.transaction === "rental" ? "TO_LET" : "FOR_SALE";
}

function mapCatalogue(payload: CataloguePayload): LiveCatalogue {
  const currency = payload.currency && /^[A-Z]{3}$/.test(payload.currency) ? payload.currency : "USD";
  const agents = agentProfiles(payload.agents ?? []);
  const byId = new Map(agents.map((agent) => [agent.id, agent]));
  const properties = (payload.listings ?? []).map((listing) => {
    const status = websiteStatus(listing);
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

  return { currency, properties, agents, agentLinks: marketingAgents(payload.agents ?? []) };
}

const HANDLE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function marketingAgents(rows: CatalogueAgent[]): MarketingAgent[] {
  return rows.flatMap((row) => {
    const handle = (row.handle ?? "").trim().toLowerCase();
    if (!HANDLE.test(handle)) return [];
    return [
      {
        id: row.id,
        handle,
        name: row.name,
        title: row.role === "manager" ? "Manager" : "Property agent",
        phone: row.phone,
        whatsapp: row.whatsapp ?? null,
        image_url: row.image_url,
      },
    ];
  });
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
