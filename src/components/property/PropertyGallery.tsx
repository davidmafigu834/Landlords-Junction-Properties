"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";

export function PropertyGallery({ images, title }: { images: string[]; title: string }) {
  const photos = images.length ? images : ["/logo.png"];
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const current = photos[Math.min(active, photos.length - 1)] ?? photos[0];

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "ArrowRight") setActive((index) => (index + 1) % photos.length);
      if (event.key === "ArrowLeft") setActive((index) => (index - 1 + photos.length) % photos.length);
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, photos.length]);

  function step(direction: number) {
    setActive((index) => (index + direction + photos.length) % photos.length);
  }

  return (
    <div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-navy shadow-[0_10px_30px_rgba(4,24,48,0.12)]">
        <button
          type="button"
          className="absolute inset-0"
          onClick={() => setOpen(true)}
          aria-label={`Open photograph ${active + 1} of ${photos.length}`}
        >
          <Image
            src={current}
            alt={title}
            fill
            priority
            unoptimized={current.startsWith("http")}
            className="object-cover"
            sizes="(max-width:1024px) 100vw, 68vw"
          />
        </button>
        {photos.length > 1 && (
          <>
            <button
              type="button"
              className="absolute top-1/2 left-3 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md bg-white text-navy shadow-md"
              onClick={() => step(-1)}
              aria-label="Previous photograph"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="absolute top-1/2 right-3 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md bg-white text-navy shadow-md"
              onClick={() => step(1)}
              aria-label="Next photograph"
            >
              <ChevronRight size={18} />
            </button>
            <p className="absolute right-3 bottom-3 z-10 rounded-md bg-navy/85 px-2.5 py-1 text-xs font-semibold tracking-wider text-white">
              {active + 1} / {photos.length}
            </p>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {photos.map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show photograph ${index + 1}`}
              aria-current={index === active ? "true" : undefined}
              className={`relative aspect-[4/3] overflow-hidden rounded-md bg-paper ${
                index === active ? "ring-2 ring-orange" : "opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={src}
                alt=""
                fill
                unoptimized={src.startsWith("http")}
                className="object-cover"
                sizes="120px"
              />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-navy text-white" role="dialog" aria-modal="true" aria-label={title}>
          <div className="flex items-center justify-between px-4 py-3">
            <p className="text-sm tracking-wider">
              {active + 1} / {photos.length}
            </p>
            <button
              type="button"
              className="flex h-11 w-11 items-center justify-center"
              onClick={() => setOpen(false)}
              aria-label="Close photographs"
            >
              <X size={20} />
            </button>
          </div>
          <div className="relative min-h-0 flex-1">
            <Image
              src={current}
              alt={title}
              fill
              unoptimized={current.startsWith("http")}
              className="object-contain"
              sizes="100vw"
            />
            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  className="absolute top-1/2 left-3 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md bg-white text-navy"
                  onClick={() => step(-1)}
                  aria-label="Previous photograph"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="absolute top-1/2 right-3 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-md bg-white text-navy"
                  onClick={() => step(1)}
                  aria-label="Next photograph"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
