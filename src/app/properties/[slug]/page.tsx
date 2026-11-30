import { PropertyDetail } from "@/components/property/PropertyDetail";
import { getProperties, getPropertyBySlug } from "@/lib/data/queries";
import { listingHeadline } from "@/lib/listing-presentation";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  return { title: property ? listingHeadline(property) : "Property" };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) notFound();
  const others = (await getProperties()).filter((item) => item.id !== property.id).slice(0, 3);
  return <PropertyDetail property={property} others={others} />;
}
