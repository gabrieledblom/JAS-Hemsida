import Image from "next/image";
import Link from "next/link";
import { config } from "@/config";
import { Hero } from "@/components/hero";
import { BrandMarquee } from "@/components/marquee";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";

/*
  Landningssida. Sektioner (alla med olika layoutfamiljer):
  1. Hero        — asymmetrisk split (klient, entré-animation)
  2. Marquee     — varumärkesband
  3. Utvalda     — asymmetrisk produktgrid (1 stor + 2 små)
  4. Kampanj     — fullbredd bild med överlappande textkort
  5. Footer      — stort märkesnamn (i layouten)
*/
export default function HomePage() {
  const [first, second, third] = config.products;

  return (
    <>
      <Hero />

      <BrandMarquee />

      {/* ── Utvalda plagg — asymmetrisk grid ── */}
      <section className="mx-auto max-w-[1400px] px-4 py-20 sm:px-8 md:py-28">
        <Reveal>
          <h2 className="display text-3xl sm:text-4xl">Utvalda plagg</h2>
        </Reveal>

        {/* Mobil: 1 stor + 2 i rad. Desktop: 12-kolumners asymmetri (7/5). */}
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-12 md:gap-6">
          <Reveal className="col-span-2 md:col-span-7">
            <ProductCard product={first} sizes="(max-width: 768px) 100vw, 58vw" />
          </Reveal>
          <div className="col-span-2 grid grid-cols-2 gap-4 md:col-span-5 md:grid-cols-1 md:content-end md:gap-6">
            <Reveal delay={0.08}>
              <ProductCard product={second} sizes="(max-width: 768px) 50vw, 30vw" />
            </Reveal>
            <Reveal delay={0.16} className="md:hidden lg:block">
              <ProductCard product={third} sizes="(max-width: 768px) 50vw, 30vw" />
            </Reveal>
          </div>
        </div>

        <Reveal className="mt-10">
          <Link
            href="/shop"
            className="label-wide inline-flex items-center gap-2.5 underline-offset-8 transition-opacity hover:underline hover:opacity-70"
          >
            Till butiken ({config.products.length} plagg)
          </Link>
        </Reveal>
      </section>

      {/* ── Kampanj — fullbredd bild med överlappande textkort ── */}
      <section className="pb-24 md:pb-32">
        <div className="relative">
          <Reveal>
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-accent sm:aspect-[2/1] md:aspect-[21/9]">
              <Image
                src="/placeholder/wide.svg"
                alt={`Kampanjbild för ${config.brand.name}`}
                fill
                sizes="100vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          {/* Textkortet överlappar bildens nederkant — medveten asymmetri. */}
          <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
            <Reveal delay={0.1}>
              {/* relative krävs för att kortet ska målas ovanpå fill-bilden (som är absolut positionerad). */}
              <div className="relative -mt-12 max-w-lg rounded-xl bg-primary p-7 text-surface shadow-2xl sm:-mt-16 sm:p-9 md:-mt-20 md:ml-[8%]">
                <p className="display text-2xl sm:text-3xl">{config.brand.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed opacity-70">
                  Följ oss för nyheter, släpp och en titt bakom kulisserna.
                </p>
                <a
                  href={config.brand.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label-wide mt-5 inline-block underline underline-offset-8 transition-opacity hover:opacity-70"
                >
                  Följ oss på Instagram
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
