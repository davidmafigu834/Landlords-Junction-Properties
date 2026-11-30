import { AgentPropertyPage, AGENT_HANDLE } from "@/lib/agent-property";
import { getPropertyBySlug } from "@/lib/data/queries";
import { listingHeadline } from "@/lib/listing-presentation";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string; handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, handle: rawHandle } = await params;
  const handle = rawHandle.trim().toLowerCase();
  if (!AGENT_HANDLE.test(handle)) return { title: "Property" };
  const property = await getPropertyBySlug(slug);
  if (!property) return { title: "Property" };
  return {
    title: listingHeadline(property),
    alternates: { canonical: `/properties/${slug}` },
    robots: { index: false, follow: true },
  };
}

export default async function AgentLinkPage({ params }: Props) {
  const { slug, handle } = await params;
  return <AgentPropertyPage slug={slug} handle={handle} />;
}
