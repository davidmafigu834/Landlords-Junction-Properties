import { HomeHero } from "@/components/home/HomeHero";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { LifestyleGrid } from "@/components/home/LifestyleGrid";
import { ServicesGrid } from "@/components/home/ServicesGrid";
import { FloatingContactRail } from "@/components/home/FloatingContactRail";
import { SectionCarousel } from "@/components/ui/SectionCarousel";
import { PropertyCard } from "@/components/property/PropertyCard";
import { AreaCard } from "@/components/areas/AreaCard";
import { NewsCard } from "@/components/news/NewsCard";
import { getAreas, getPosts, getProperties } from "@/lib/data/queries";
import { isSegmiqConfigured } from "@/lib/segmiq";
import Link from "next/link";

export default async function HomePage() {
  const [saleProperties, rentalProperties, areas, posts] = await Promise.all([
    getProperties({ status: "FOR_SALE" }),
    getProperties({ status: "TO_LET" }),
    getAreas(),
    getPosts(),
  ]);

  return (
    <>
      <FloatingContactRail />
      <HomeHero />

      <SectionCarousel
        title="Properties For Sale"
        eyebrow={isSegmiqConfigured() ? "Homes and investments" : "Sample stock"}
        href="/properties?status=FOR_SALE"
        hrefLabel="View all for sale"
        tone="navy"
      >
        {saleProperties.map((p) => (
          <PropertyCard key={p.id} property={p} showBadge={false} />
        ))}
      </SectionCarousel>

      {rentalProperties.length > 0 && (
        <SectionCarousel
          title="Properties For Rent"
          eyebrow="Available to let"
          href="/properties?status=TO_LET"
          hrefLabel="View all for rent"
        >
          {rentalProperties.map((p) => (
            <PropertyCard key={p.id} property={p} showBadge={false} />
          ))}
        </SectionCarousel>
      )}

      <section className="section-pad bg-white py-12 sm:py-16">
        <div className="container-site">
          <div className="mb-6 flex items-end justify-between gap-4 border-b border-line pb-5">
            <div>
              <p className="mb-2 text-[0.7rem] font-semibold tracking-[0.18em] text-orange uppercase">
                Where we work
              </p>
              <h2 className="display text-3xl text-ink sm:text-4xl">Areas</h2>
            </div>
            <Link href="/areas" className="btn-orange px-4 text-xs">
              View all
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {areas.map((area) => (
              <AreaCard key={area.id} area={area} properties={saleProperties.concat(rentalProperties)} compact />
            ))}
          </div>
        </div>
      </section>

      <WhyChooseUs />
      <ServicesGrid />
      <LifestyleGrid />

      <SectionCarousel title="Insights" href="/news" hrefLabel="View all">
        {posts.map((post) => (
          <NewsCard key={post.id} post={post} />
        ))}
      </SectionCarousel>
    </>
  );
}
