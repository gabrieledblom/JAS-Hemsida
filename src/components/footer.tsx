import Link from "next/link";
import { config, categories } from "@/config";
import { Wordmark, Sparkle } from "@/components/brand/marks";
import { Newsletter } from "@/components/newsletter";

/*
  Sidfot. Mörk yta som avslutar sidan tillsammans med varumärkessektionen
  ovanför — ett medvetet mörkt ankare, inte ett slumpmässigt temabyte.
  Färgerna är fasta här (inte temavariabler) eftersom ytan alltid är mörk.
*/
export function Footer() {
  return (
    <footer className="bg-[#0E0E0E] text-[#FFFFFF]">
      <div className="mx-auto max-w-[1400px] px-4 pb-28 pt-16 sm:px-8 md:pb-10 md:pt-20">
        <div className="grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Newsletter />
          </div>

          <nav aria-label="Sidfot" className="grid grid-cols-2 gap-8 md:col-span-6 md:col-start-7 md:grid-cols-2">
            <div>
              <h2 className="label-wide opacity-50">Handla</h2>
              <ul className="mt-3.5 space-y-2 text-sm">
                <li>
                  <Link href="/shop" className="underline-offset-4 hover:underline">
                    Allt
                  </Link>
                </li>
                {categories.map((c) => (
                  <li key={c}>
                    <Link
                      href={`/shop?kategori=${encodeURIComponent(c)}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {c}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="label-wide opacity-50">Kontakt</h2>
              <ul className="mt-3.5 space-y-2 text-sm">
                <li>
                  <a href={`mailto:${config.brand.email}`} className="underline-offset-4 hover:underline">
                    {config.brand.email}
                  </a>
                </li>
                <li>
                  <a
                    href={config.brand.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-offset-4 hover:underline"
                  >
                    Instagram
                  </a>
                </li>
                <li className="pt-1 opacity-60">Frakt och retur inom 30 dagar</li>
              </ul>
            </div>
          </nav>
        </div>

        {/* Stor ordbild som avslut, med stjärnan som prick över slutet. */}
        <div className="relative mt-14 md:mt-20">
          <Wordmark className="w-full opacity-[0.14]" />
          <Sparkle className="spin-slow absolute -top-3 right-0 w-8 text-[#FFFFFF] sm:w-12" />
        </div>

        <div className="hairline mt-8 flex flex-col gap-2 border-t border-white/15 pt-6 text-[11px] opacity-50 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {config.brand.name}. Alla rättigheter förbehållna.
          </p>
          <p>Priser inkl. moms. Betalning via Stripe.</p>
        </div>
      </div>
    </footer>
  );
}
