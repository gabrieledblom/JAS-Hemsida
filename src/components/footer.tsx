import Link from "next/link";
import { config } from "@/config";

/*
  Sidfot. Server-komponent — ingen interaktivitet behövs här.
  Stort varumärkesnamn som avslut ger sajten en tydlig "utgång".
*/
export function Footer() {
  return (
    <footer className="hairline border-t">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-8">
        <p className="display text-[clamp(2.5rem,10vw,7rem)] leading-none opacity-[0.08]" aria-hidden>
          {config.brand.name}
        </p>

        <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-2 text-sm">
            <a
              href={`mailto:${config.brand.email}`}
              className="w-fit underline-offset-4 transition-opacity hover:underline hover:opacity-70"
            >
              {config.brand.email}
            </a>
            <a
              href={config.brand.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="w-fit underline-offset-4 transition-opacity hover:underline hover:opacity-70"
            >
              Instagram
            </a>
            <Link
              href="/shop"
              className="w-fit underline-offset-4 transition-opacity hover:underline hover:opacity-70"
            >
              Butik
            </Link>
          </div>

          <p className="text-xs opacity-50">
            © {new Date().getFullYear()} {config.brand.name}. Alla rättigheter förbehållna.
          </p>
        </div>
      </div>
    </footer>
  );
}
