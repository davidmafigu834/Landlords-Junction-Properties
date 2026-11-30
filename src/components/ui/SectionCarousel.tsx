"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

type Props = {
  title: string;
  eyebrow?: string;
  href?: string;
  hrefLabel?: string;
  links?: { href: string; label: string }[];
  children: ReactNode;
  tone?: "light" | "navy";
};

export function SectionCarousel({
  title,
  eyebrow,
  href,
  hrefLabel = "View all",
  links,
  children,
  tone = "light",
}: Props) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
    dragFree: true,
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
  }, [emblaApi, onSelect]);

  return (
    <section className={`section-pad py-12 sm:py-16 md:py-20 ${tone === "navy" ? "bg-navy text-white" : "bg-white"}`}>
      <div className="container-site">
        <div className={`mb-6 flex flex-col gap-5 border-b pb-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between ${tone === "navy" ? "border-white/15" : "border-line"}`}>
          <div className="min-w-0">
            {eyebrow && (
              <p className="mb-2 text-[0.7rem] font-semibold tracking-[0.18em] text-orange uppercase">
                {eyebrow}
              </p>
            )}
            <h2 className={`display text-3xl sm:text-4xl ${tone === "navy" ? "text-white" : "text-ink"}`}>{title}</h2>
          </div>
          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <div className="flex flex-wrap items-center gap-3">
              {links?.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`text-xs font-semibold tracking-wider uppercase ${tone === "navy" ? "text-white hover:text-orange" : "link-accent"}`}
                >
                  {l.label}
                </Link>
              ))}
              {href && (
                <Link href={href} className="btn-orange px-4 text-xs">
                  {hrefLabel}
                </Link>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="carousel-btn disabled:opacity-30"
                onClick={() => emblaApi?.scrollPrev()}
                disabled={!canPrev}
                aria-label="Previous"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="carousel-btn disabled:opacity-30"
                onClick={() => emblaApi?.scrollNext()}
                disabled={!canNext}
                aria-label="Next"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex gap-4 sm:gap-6">{children}</div>
        </div>
      </div>
    </section>
  );
}
