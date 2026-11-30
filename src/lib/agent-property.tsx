import { PropertyDetail, type SharedAgent } from "@/components/property/PropertyDetail";
import { recordCatalogueVisit, type MarketingAgent } from "@/lib/catalogue";
import { getMarketingAgent, getProperties, getPropertyBySlug } from "@/lib/data/queries";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

export const AGENT_HANDLE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function AgentPropertyPage({
  slug,
  handle,
  channel,
}: {
  slug: string;
  handle: string;
  channel?: string;
}) {
  const agentHandle = handle.trim().toLowerCase();
  const agentChannel = channel?.trim().toLowerCase();
  if (!AGENT_HANDLE.test(agentHandle) || (agentChannel && !AGENT_HANDLE.test(agentChannel))) notFound();
  const property = await getPropertyBySlug(slug);
  if (!property) notFound();
  const others = (await getProperties()).filter((item) => item.id !== property.id).slice(0, 3);
  const agent = await getMarketingAgent(agentHandle);
  if (!agent) return <PropertyDetail property={property} others={others} />;

  const headerStore = await headers();
  await recordCatalogueVisit(slug, agentHandle, agentChannel ?? null, {
    userAgent: headerStore.get("user-agent"),
    referrer: headerStore.get("referer"),
  });

  return (
    <PropertyDetail
      property={property}
      others={others}
      linkHandle={agentHandle}
      sharedBy={sharedAgent(agent)}
    />
  );
}

function sharedAgent(agent: MarketingAgent): SharedAgent {
  const phone = dial(agent.phone);
  const whatsapp = dial(agent.whatsapp) || phone;
  return {
    name: agent.name,
    title: agent.title,
    phone: agent.phone || (whatsapp ? `+${whatsapp}` : null),
    phoneHref: phone ? `tel:+${phone}` : null,
    whatsappHref: whatsapp ? `https://wa.me/${whatsapp}` : null,
    imageUrl: agent.image_url,
  };
}

function dial(value: string | null): string {
  let digits = (value ?? "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = `263${digits.slice(1)}`;
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : "";
}
