import Image from "next/image";
import Link from "next/link";
import type { Area, Property } from "@/lib/data/types";
import { listingLocale } from "@/lib/listing-presentation";

export function areaStock(area: Area, properties: Property[]) {
  const cityWide = area.name.toLowerCase() === area.city.toLowerCase();
  const matched = properties.filter((property) => {
    const place = listingLocale(property);
    if (cityWide) return place.city.toLowerCase() === area.city.toLowerCase();
    return place.suburb.toLowerCase() === area.name.toLowerCase();
  });
  return {
    sale: matched.filter((property) => property.status === "FOR_SALE").length,
    toLet: matched.filter((property) => property.status === "TO_LET").length,
  };
}

export function AreaCard({
  area,
  properties,
  compact = false,
}: {
  area: Area;
  properties: Property[];
  compact?: boolean;
}) {
  const stock = areaStock(area, properties);
  const summary =
    stock.sale === 0 && stock.toLet === 0
      ? "No listings right now"
      : `${stock.sale} for sale${stock.toLet ? ` · ${stock.toLet} to let` : ""}`;

  if (compact) {
    return (
      <Link
        href={`/areas/${area.slug}`}
        className="group block overflow-hidden rounded-md bg-white shadow-[0_10px_30px_rgba(4,24,48,0.12)]"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          <Image
            src={area.image_url}
            alt=""
            fill
            className="object-cover transition duration-700 group-hover:scale-105"
            sizes="(max-width:640px) 100vw, 25vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/10 to-transparent" />
          <h3 className="display absolute right-4 bottom-3 left-4 text-2xl text-white">{area.name}</h3>
        </div>
        <p className="px-4 py-3 text-sm font-semibold text-navy">{summary}</p>
      </Link>
    );
  }

  return (
    <article className="min-w-0">
      <Link href={`/areas/${area.slug}`} className="group relative block aspect-[16/10] overflow-hidden rounded-md">
        <Image
          src={area.image_url}
          alt={area.name}
          fill
          className="object-cover transition duration-700 group-hover:scale-105"
          sizes="(max-width:1024px) 90vw, 50vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent" />
        <h3 className="display absolute right-4 bottom-4 left-4 text-3xl text-white">{area.name}</h3>
      </Link>
      <div className="mt-5">
        <p className="font-semibold text-navy">{summary}</p>
        <p className="mt-2 text-sm leading-relaxed text-muted">{area.description}</p>
      </div>
    </article>
  );
}
