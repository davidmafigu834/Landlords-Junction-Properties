import { managementDesks } from "@/lib/management";
import { Building2, Shield } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manage",
  description:
    "Landlords Junction Properties is managed in SegmiQ by the Landlords Junction admin and the agency.",
};

const icons = {
  admin: Building2,
  agency: Shield,
} as const;

export default function ManagePage() {
  const { configured, desks } = managementDesks();

  return (
    <div className="bg-paper">
      <div className="section-pad container-site py-16 md:py-20">
        <p className="text-xs font-semibold tracking-[0.18em] text-orange uppercase">
          Managed by SegmiQ
        </p>
        <h1 className="display mt-3 max-w-2xl text-4xl text-ink md:text-5xl">
          Landlords Junction
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          This website is the public face of the company. The platform is managed in SegmiQ, by
          the Landlords Junction admin and the agency. Each desk opens only for that SegmiQ
          account.
        </p>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {desks.map((desk) => {
            const Icon = icons[desk.id];
            return (
              <section key={desk.id} className="flex flex-col border border-line bg-white p-7">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center bg-navy text-white">
                    <Icon size={18} />
                  </span>
                  <div>
                    <h2 className="display text-2xl text-ink">{desk.title}</h2>
                    <p className="text-xs tracking-[0.14em] text-muted uppercase">{desk.role}</p>
                  </div>
                </div>
                <p className="mt-5 text-muted">{desk.summary}</p>
                <ul className="mt-4 space-y-2 text-sm text-ink">
                  {desk.responsibilities.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-orange" />
                      {item}
                    </li>
                  ))}
                </ul>
                {desk.href ? (
                  <a href={desk.href} className="btn-primary mt-8 w-full sm:w-fit">
                    Open {desk.title}
                  </a>
                ) : (
                  <p className="mt-8 text-sm text-muted">
                    Set SEGMIQ_APP_URL or SEGMIQ_API_URL to open this desk.
                  </p>
                )}
              </section>
            );
          })}
        </div>

        {!configured && (
          <p className="mt-6 max-w-2xl text-sm text-muted">
            SegmiQ is not connected yet. Add the SegmiQ address to the site environment, then
            these desks sign in there.
          </p>
        )}
      </div>
    </div>
  );
}
