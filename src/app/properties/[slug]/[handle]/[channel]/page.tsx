import { AgentPropertyPage, AGENT_HANDLE } from "@/lib/agent-property";
import { getPropertyBySlug } from "@/lib/data/queries";
import { listingHeadline } from "@/lib/listing-presentation";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string; handle: string; channel: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, handle: rawHandle, channel: rawChannel } = await params;
  const handle = rawHandle.trim().toLowerCase();
  const channel = rawChannel.trim().toLowerCase();
  if (!AGENT_HANDLE.test(handle) || !AGENT_HANDLE.test(channel)) return { title: "Property" };
  const property = await getPropertyBySlug(slug);
  if (!property) return { title: "Property" };
  return {
    title: listingHeadline(property),
    alternates: { canonical: `/properties/${slug}` },
    robots: { index: false, follow: false },
  };
}

export default async function AgentChannelLinkPage({ params }: Props) {
  const { slug, handle, channel } = await params;
  return <AgentPropertyPage slug={slug} handle={handle} channel={channel} />;
}
