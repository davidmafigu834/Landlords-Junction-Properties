import type { Property, PropertyType } from "@/lib/data/types";

const CITIES = [
  "Harare",
  "Bulawayo",
  "Mutare",
  "Gweru",
  "Kwekwe",
  "Kadoma",
  "Masvingo",
  "Chinhoyi",
  "Marondera",
  "Bindura",
  "Victoria Falls",
  "Beitbridge",
  "Norton",
  "Kariba",
];

const KIND: Record<PropertyType, string> = {
  HOUSE: "House",
  APARTMENT: "Apartment",
  COMMERCIAL: "Commercial",
  INDUSTRIAL: "Industrial",
  VACANT_LAND: "Stand",
  FARM: "Farm",
  DEVELOPMENT: "Development",
};

export function listingStatusLabel(property: Property) {
  if (property.status === "SOLD") return "Sold";
  if (property.status === "LET") return "Let";
  if (property.status === "TO_LET") return "To let";
  return "For sale";
}

export function listingKind(property: Property) {
  return KIND[property.type] ?? "Property";
}

const SUBURB_CITY: Record<string, string> = {
  hillside: "Bulawayo",
  "bellevue extension": "Bulawayo",
  woodville: "Bulawayo",
  rangemore: "Bulawayo",
  "emganwini west": "Bulawayo",
  "old pumula": "Bulawayo",
  "bulawayo cbd": "Bulawayo",
  northend: "Bulawayo",
  ruwa: "Harare",
};

export function listingHeadline(property: Property) {
  const title = property.title.trim();
  const suburb = property.suburb.trim();
  const weak = !title || title === "Property" || title.toLowerCase() === suburb.toLowerCase();
  if (!weak) return title;

  const named = nameFromDescription(property);
  if (named) return named;

  const where = suburb ? ` in ${suburb}` : "";
  return `${listingKind(property).toLowerCase()}${where}`.replace(/^\w/, (letter) => letter.toUpperCase());
}

export function listingLocale(property: Property) {
  const stored = property.suburb.trim();
  const written = `${property.description}\n${property.title}\n${stored}`;
  const generic = !stored || stored.toLowerCase() === "bulawayo";
  const found = generic
    ? Object.keys(SUBURB_CITY)
        .sort((a, b) => b.length - a.length)
        .find((name) => new RegExp(`\\b${name}\\b`, "i").test(written))
    : undefined;
  const suburb = found ? toTitleCase(found) : stored;
  const mentioned = CITIES.find((name) => new RegExp(`\\b${name}\\b`, "i").test(written));
  const city = mentioned ?? SUBURB_CITY[suburb.toLowerCase()] ?? "";
  return { suburb, city };
}

export function listingPlace(property: Property) {
  const { suburb, city } = listingLocale(property);
  if (city && city.toLowerCase() !== suburb.toLowerCase()) return `${suburb}, ${city}`;
  return suburb;
}

export function listingStartsFrom(property: Property) {
  if (property.price == null) return false;
  return /prices?\s+range\s+from|starting\s+from|from\s+US\$/i.test(property.description);
}

export function listingCopy(property: Property) {
  const headline = listingHeadline(property);
  const lines = property.description.split("\n");
  const index = lines.findIndex((line) => line.trim());
  if (index === -1) return "";
  const first = lines[index].trim();
  const name = (first.split(/\s[—–-]\s/)[0] ?? first).trim();
  const titled = name === name.toUpperCase() ? toTitleCase(name) : name;
  const body = titled === headline ? lines.slice(index + 1) : lines.slice(index);
  return body.join("\n").trim();
}

export function listingFacts(property: Property) {
  const facts: { label: string; value: string }[] = [];
  if (property.beds) facts.push({ label: "Bedrooms", value: String(property.beds) });
  if (property.baths) facts.push({ label: "Bathrooms", value: String(property.baths) });
  if (property.size_sqm) facts.push({ label: "Land", value: formatArea(property.size_sqm) });
  facts.push({ label: "Type", value: listingKind(property) });
  return facts;
}

function nameFromDescription(property: Property) {
  const first = property.description
    .split("\n")
    .map((line) => line.trim())
    .find(Boolean);
  if (!first) return "";
  const pieces = first.split(/\s*[|—–]\s*|\s+-\s+/);
  for (const piece of pieces) {
    const cleaned = piece
      .replace(/\bfor[\s-]?sale\b/gi, "")
      .replace(/\bto[\s-]?let\b/gi, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!isUsableName(cleaned, property)) continue;
    return cleaned === cleaned.toUpperCase() ? toTitleCase(cleaned) : cleaned;
  }
  return "";
}

function isUsableName(name: string, property: Property) {
  if (name.length < 3 || name.length > 48) return false;
  if (/[$!?]|\b(usd|us\$|bedrooms?|sqm|m²|acre|medium|suburb)\b/i.test(name)) return false;
  if (/^(reduced|sole mandate|new|under offer|price reduced|urgent|property|house)$/i.test(name)) return false;
  const suburb = property.suburb.trim();
  if (suburb && new RegExp(`^${suburb.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s+property)?$`, "i").test(name)) {
    return false;
  }
  return name.toLowerCase() !== listingKind(property).toLowerCase();
}

function formatArea(size: number) {
  const rounded = size >= 100 ? Math.round(size) : size;
  const amount = rounded >= 1000 ? rounded.toLocaleString("en-US") : String(rounded);
  return `${amount} m²`;
}

function toTitleCase(value: string) {
  return value
    .toLowerCase()
    .replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}
