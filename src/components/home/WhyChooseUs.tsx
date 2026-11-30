import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function WhyChooseUs() {
  return (
    <section className="bg-navy text-white">
      <div className="section-pad container-site flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:py-12">
        <div className="max-w-xl">
          <p className="text-xs font-bold tracking-[0.18em] text-orange uppercase">How we work</p>
          <h2 className="display mt-2 text-3xl sm:text-4xl">Clear advice. Proper records.</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">
            We explain the facts, the risks, and the next step, then stay accountable until the matter is closed.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/list-property" className="btn-orange">
            List your property <ArrowRight size={14} />
          </Link>
          <Link href="/agents" className="btn-ghost-light">
            Meet our advisers
          </Link>
        </div>
      </div>
    </section>
  );
}
