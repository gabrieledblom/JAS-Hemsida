import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { config } from "@/config";
import { Hero } from "@/components/hero";
import { BrandMarquee } from "@/components/marquee";
import { ClothingRail } from "@/components/rail/clothing-rail";
import { Reveal } from "@/components/reveal";
import { Lockup, Sparkle } from "@/components/brand/marks";

/*
  Startsidan. Varje sektion har sin egen layoutfamilj så sidan aldrig
  upprepar samma rytm:
    1. Hero          — asymmetrisk split
    2. Band          — horisontell marquee
    3. Utvalda       — asymmetriskt produktrutnät (7/5)
    4. Berättelsen   — redaktionellt uppslag med bild och citat
    5. Hantverket    — bento med olika bakgrunder per ruta
    6. Avslut        — mörkt block med logotypen, flyter in i sidfoten
*/
export default function HomePage() {
  return (
    <>
      <Hero />
      <BrandMarquee />

      {/* ── 3. Klädstången: hela sortimentet, svep och köp direkt ── */}
      <ClothingRail />

      {/* ── 4. Berättelsen ───────────────────────────────────── */}
      <section id="om" className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-8 md:pb-28">
        <div className="grid gap-8 md:grid-cols-12 md:items-center md:gap-14">
          <Reveal className="md:col-span-5">
            <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-accent">
              <Image
                src="/products/jaxom-kamo-sno.jpg"
                alt={`Plagg från ${config.brand.name}`}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1} className="md:col-span-6 md:col-start-7">
            <h2 className="display text-[clamp(1.9rem,6vw,3rem)]">Små upplagor, stora motiv</h2>
            <p className="mt-6 max-w-[52ch] text-base leading-relaxed opacity-75">
              {config.brand.manifesto}
            </p>
            <p className="mt-7 flex items-start gap-3 text-sm leading-relaxed">
              <Sparkle className="mt-1 w-4 shrink-0 text-pop" />
              <span className="opacity-70">
                Varje motiv görs i en begränsad upplaga. När den är slut är den slut.
              </span>
            </p>
          </Reveal>
        </div>
      </section>

      {/* ── 5. Hantverket, som bento med olika bakgrunder ────── */}
      <section className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-8 md:pb-28">
        <div className="grid gap-4 md:grid-cols-12 md:gap-6">
          <Reveal className="md:col-span-7">
            <div className="flex h-full flex-col justify-between hairline rounded-card border bg-accent p-7 sm:p-9">
              <Sparkle className="w-9" />
              <div className="mt-14 md:mt-20">
                <p className="display text-[clamp(1.6rem,4.5vw,2.4rem)]">Chase your dreams</p>
                <p className="mt-3 max-w-[38ch] text-sm leading-relaxed opacity-70">
                  Bokstäverna på ryggen är upphöjd chenille som går att känna med handen. Samma motiv i
                  tre versioner: rosa, kamouflage och denim.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="md:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-accent md:aspect-auto md:h-full md:min-h-72">
              <Image
                src="/products/jaxom-denim-sno.jpg"
                alt="Chase Your Dreams Denim i snön"
                fill
                sizes="(max-width: 768px) 100vw, 36vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.14} className="md:col-span-12">
            <div className="grid gap-6 rounded-card bg-accent p-7 sm:grid-cols-3 sm:p-9">
              {[
                ["Fri frakt över 800 kr", "Skickas inom ett dygn från Stockholm."],
                ["30 dagars öppet köp", "Returfrakten är kostnadsfri inom Sverige."],
                ["Begränsad upplaga", "Varje motiv görs i ett litet antal."],
              ].map(([title, body]) => (
                <div key={title}>
                  <h3 className="text-sm font-semibold">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed opacity-60">{body}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── 6. Avslut: mörkt block som går ihop med sidfoten ─── */}
      <section className="bg-[#0E0E0E] px-4 pb-16 pt-20 text-[#FFFFFF] sm:px-8 md:pb-24 md:pt-28">
        <div className="mx-auto max-w-[1400px]">
          <Reveal>
            <Lockup className="w-full max-w-4xl" title={`${config.brand.name} logotyp`} />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <p className="max-w-[40ch] text-base leading-relaxed opacity-70">
                {config.products.length} motiv på stången just nu, alla i begränsad upplaga.
              </p>
              <Link
                href="/shop"
                className="label-wide group inline-flex w-fit items-center gap-2.5 rounded-full bg-[#FFFFFF] px-7 py-4 text-[#0E0E0E] transition-opacity hover:opacity-90"
              >
                Till butiken
                <ArrowRight
                  size={16}
                  weight="bold"
                  aria-hidden
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
