import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import type { Property } from "@/lib/data/types";
import {
  listingFacts,
  listingHeadline,
  listingKind,
  listingPlace,
  listingStartsFrom,
  listingStatusLabel,
} from "@/lib/listing-presentation";
import { formatPrice } from "@/lib/utils";

export function PropertyCard({
  property,
  badge,
  showBadge = true,
  href,
}: {
  property: Property;
  badge?: string;
  showBadge?: boolean;
  href?: string;
}) {
  const headline = listingHeadline(property);
  const place = listingPlace(property);
  const price = formatPrice(property.price, property.currency, property.status);
  const from = listingStartsFrom(property);
  const specs = listingFacts(property).filter((fact) => fact.label !== "Type");
  const label = badge || (property.on_show ? "On show" : listingStatusLabel(property));

  return (
    <Link
      href={href ?? `/properties/${property.slug}`}
      className="group flex h-full min-w-0 w-full shrink-0 basis-full flex-col overflow-hidden rounded-md bg-white shadow-[0_10px_30px_rgba(4,24,48,0.12)] transition duration-300 hover:-translate-y-1 sm:basis-[calc(50%-0.75rem)] lg:basis-[calc(33.333%-1rem)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-paper">
        <Image
          src={property.images[0] || "/logo.png"}
          alt={headline}
          fill
          unoptimized={Boolean(property.images[0]?.startsWith("http"))}
          className="object-cover transition duration-700 group-hover:scale-105"
          sizes="(max-width:768px) 85vw, (max-width:1024px) 45vw, 25vw"
        />
        {showBadge && <span className="badge absolute top-3 left-3 z-10">{label}</span>}
        <p className="absolute right-0 bottom-0 bg-navy px-3 py-1.5 text-sm font-bold text-white">
          {from ? `From ${price}` : price}
        </p>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-[0.7rem] font-bold tracking-[0.14em] text-orange uppercase">
          {listingKind(property)}
        </p>
        <p className="mt-1 line-clamp-2 text-base font-semibold break-words text-navy">{headline}</p>
        <p className="mt-2 flex items-start gap-1 text-sm text-muted">
          <MapPin size={13} className="mt-0.5 shrink-0 text-orange" aria-hidden />
          <span>{place}</span>
        </p>
        {specs.length > 0 && (
          <p className="mt-3 border-y border-line py-2 text-sm font-semibold text-muted">
            {specs
              .map((fact) => {
                if (fact.label === "Bedrooms" || fact.label === "Bathrooms") {
                  const noun = fact.label === "Bedrooms" ? "bed" : "bath";
                  return `${fact.value} ${noun}${fact.value === "1" ? "" : "s"}`;
                }
                return fact.value;
              })
              .join(" · ")}
          </p>
        )}
        <span className="mt-auto flex items-center gap-1 pt-3 text-xs font-bold tracking-wider text-orange uppercase">
          View details <ArrowRight size={12} />
        </span>
      </div>
    </Link>
  );
}
