/** SegmiQ organisation created by scripts/seed-landlords-junction.sql */
export const LJP_SEGMIQ_CLIENT_ID = "b2000001-e57a-4e00-8000-000000000001";

export type ManagementDesk = {
  id: "admin" | "agency";
  title: string;
  role: string;
  summary: string;
  responsibilities: string[];
  href: string | null;
};

function segmiqOrigin() {
  const raw = (process.env.SEGMIQ_APP_URL || process.env.SEGMIQ_API_URL || "")
    .trim()
    .replace(/\/$/, "");
  if (!raw || raw.includes("your-segmiq") || raw.includes("example")) return null;
  return raw;
}

function loginHref(origin: string, path: string) {
  return `${origin}/login?callbackUrl=${encodeURIComponent(path)}`;
}

/**
 * The public site is managed in SegmiQ by two desks:
 * Landlords Junction Admin (company manager) and Agency (platform operators).
 */
export function managementDesks(): { configured: boolean; desks: ManagementDesk[] } {
  const origin = segmiqOrigin();
  const clientId = process.env.SEGMIQ_LJP_CLIENT_ID?.trim() || LJP_SEGMIQ_CLIENT_ID;

  return {
    configured: Boolean(origin),
    desks: [
      {
        id: "admin",
        title: "Landlords Junction Admin",
        role: "Company manager",
        summary:
          "Runs the estate agency: properties, the team, inquiries, viewings, mandates, and leads from this website.",
        responsibilities: ["Properties and mandates", "Team and commissions", "Website leads"],
        href: origin ? loginHref(origin, "/client/dashboard") : null,
      },
      {
        id: "agency",
        title: "Agency",
        role: "SegmiQ platform",
        summary:
          "Runs the Landlords Junction organisation itself: the agency relationship, plan, and support access.",
        responsibilities: ["Organisation", "Plan and billing", "Support access"],
        href: origin ? loginHref(origin, `/dashboard/clients/${clientId}`) : null,
      },
    ],
  };
}
