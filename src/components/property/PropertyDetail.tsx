import { LeadForm } from "@/components/forms/LeadForm";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import {
  listingCopy,
  listingFacts,
  listingHeadline,
  listingKind,
  listingPlace,
  listingStartsFrom,
  listingStatusLabel,
} from "@/lib/listing-presentation";
import { formatPrice } from "@/lib/utils";
import { BRAND } from "@/lib/brand";
import type { Property } from "@/lib/data/types";
import { Bath, BedDouble, MapPin, MessageCircle, Phone, Ruler } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const FACT_ICONS: Record<string, typeof Ruler> = {
  Bedrooms: BedDouble,
  Bathrooms: Bath,
  Land: Ruler,
};

export type SharedAgent = {
  name: string;
  title: string;
  phone: string | null;
  phoneHref: string | null;
  whatsappHref: string | null;
  imageUrl: string | null;
};

export function PropertyDetail({
  property,
  others = [],
  sharedBy,
  linkHandle,
}: {
  property: Property;
  others?: Property[];
  sharedBy?: SharedAgent;
  linkHandle?: string;
}) {
  const headline = listingHeadline(property);
  const place = listingPlace(property);
  const status = listingStatusLabel(property);
  const kind = listingKind(property);
  const facts = listingFacts(property).filter((fact) => fact.label !== "Type");
  const copy = listingCopy(property);
  const paragraphs = copy.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  const price = formatPrice(property.price, property.currency, property.status);
  const from = listingStartsFrom(property);
  const initials = sharedBy
    ? sharedBy.name
        .split(" ")
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
    : "";

  return (
    <div className="bg-paper">
      <div className="section-pad container-site py-6 md:py-10">
        <Link
          href="/properties"
          className="text-xs font-semibold tracking-[0.16em] text-navy uppercase hover:text-orange"
        >
          All properties
        </Link>

        <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_22rem] lg:items-start lg:gap-x-8 lg:gap-y-6">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <PropertyGallery images={property.images} title={headline} />
          </div>

          <section className="min-w-0 rounded-md bg-white p-5 shadow-[0_10px_30px_rgba(4,24,48,0.08)] sm:p-7 lg:col-start-1 lg:row-start-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge">{status}</span>
              <span className="inline-block rounded bg-orange px-2 py-1 text-[0.7rem] font-bold tracking-wider text-white uppercase">
                {kind}
              </span>
            </div>
            <h1 className="display mt-4 text-3xl text-navy sm:text-4xl md:text-5xl">{headline}</h1>
            <p className="mt-3 flex items-center gap-1.5 text-base text-muted">
              <MapPin size={16} className="shrink-0 text-orange" aria-hidden />
              {place}
            </p>
            <div className="mt-5 border-y border-line py-4">
              {from && (
                <p className="text-xs font-semibold tracking-[0.16em] text-orange uppercase">From</p>
              )}
              <p className="text-3xl font-semibold text-navy">{price}</p>
            </div>
            {facts.length > 0 && (
              <dl className="mt-4 flex flex-wrap gap-3">
                {facts.map((fact) => {
                  const Icon = FACT_ICONS[fact.label];
                  return (
                    <div key={fact.label} className="min-w-[8.5rem] flex-1 rounded-md bg-paper px-4 py-3">
                      <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
                        {Icon && <Icon size={13} className="text-orange" aria-hidden />}
                        {fact.label}
                      </dt>
                      <dd className="mt-1 font-semibold text-navy">{fact.value}</dd>
                    </div>
                  );
                })}
              </dl>
            )}
          </section>

          <aside className="min-w-0 space-y-4 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:row-span-3">
            {sharedBy ? (
              <div className="rounded-md bg-white p-5 shadow-[0_10px_30px_rgba(4,24,48,0.08)]">
                <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">Your agent</p>
                <div className="mt-4 flex items-center gap-4">
                  {sharedBy.imageUrl ? (
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-paper">
                      <Image
                        src={sharedBy.imageUrl}
                        alt=""
                        fill
                        unoptimized={sharedBy.imageUrl.startsWith("http")}
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-navy text-sm font-bold tracking-wide text-white">
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-navy">{sharedBy.name}</p>
                    <p className="text-sm text-muted">{sharedBy.title}</p>
                    {sharedBy.phone && <p className="text-sm text-navy">{sharedBy.phone}</p>}
                  </div>
                </div>
                {(sharedBy.phoneHref || sharedBy.whatsappHref) && (
                  <div className={`mt-4 grid gap-2 ${sharedBy.phoneHref && sharedBy.whatsappHref ? "grid-cols-2" : "grid-cols-1"}`}>
                    {sharedBy.phoneHref && (
                      <a href={sharedBy.phoneHref} className="btn-primary min-h-11 px-3 text-xs">
                        <Phone size={14} aria-hidden />
                        Call
                      </a>
                    )}
                    {sharedBy.whatsappHref && (
                      <a href={sharedBy.whatsappHref} className="btn-orange min-h-11 px-3 text-xs" target="_blank" rel="noopener noreferrer">
                        <MessageCircle size={14} aria-hidden />
                        WhatsApp
                      </a>
                    )}
                  </div>
                )}
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  This page was shared by {sharedBy.name}. Call or WhatsApp them directly.
                </p>
              </div>
            ) : (
              property.agent && (
                <div className="rounded-md bg-white p-5 shadow-[0_10px_30px_rgba(4,24,48,0.08)]">
                  <p className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">Listed by</p>
                  <div className="mt-4 flex items-center gap-4">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-paper">
                      <Image
                        src={property.agent.image_url || "/logo.png"}
                        alt=""
                        fill
                        unoptimized={property.agent.image_url?.startsWith("http")}
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-navy">{property.agent.name}</p>
                      <p className="text-sm text-muted">{property.agent.title}</p>
                      {property.agent.phone && (
                        <a href={`tel:${property.agent.phone}`} className="link-accent text-sm">
                          {property.agent.phone}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              )
            )}

            {!sharedBy && (
              <div className="rounded-md bg-white p-5 shadow-[0_10px_30px_rgba(4,24,48,0.08)] sm:p-6">
                <LeadForm
                  type="PROPERTY"
                  propertyId={property.id}
                  agentId={property.agent_id || undefined}
                  title="Enquire"
                  submitLabel="Send enquiry"
                />
              </div>
            )}

            <p className="px-1 text-sm text-muted">
              Or call the office on{" "}
              <a href={`tel:${BRAND.phoneHref}`} className="link-accent font-semibold">
                {BRAND.phone}
              </a>
              .
            </p>
          </aside>

          <section className="order-last min-w-0 rounded-md bg-white p-5 shadow-[0_10px_30px_rgba(4,24,48,0.08)] sm:p-7 lg:order-none lg:col-start-1 lg:row-start-3">
            <h2 className="text-xs font-semibold tracking-[0.16em] text-muted uppercase">About this property</h2>
            {paragraphs.length > 0 ? (
              <div className="mt-4 max-w-3xl space-y-4 text-sm leading-relaxed text-ink sm:text-base">
                {paragraphs.map((paragraph) => (
                  <p key={paragraph} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-muted">A written description has not been added for this property yet.</p>
            )}
          </section>
        </div>

        {others.length > 0 && (
          <section className="mt-12 border-t border-line pt-10 sm:mt-16">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="display text-3xl text-navy sm:text-4xl">Other properties</h2>
              <Link href="/properties" className="text-xs font-bold tracking-wider text-orange uppercase">
                View all
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((item) => (
                <div key={item.id} className="min-w-0">
                  <PropertyCard
                    property={item}
                    href={linkHandle ? `/properties/${item.slug}/${linkHandle}` : undefined}
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
