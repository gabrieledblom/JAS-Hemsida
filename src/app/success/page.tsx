import type { Metadata } from "next";
import Link from "next/link";
import { config } from "@/config";
import { Sparkle } from "@/components/brand/marks";

export const metadata: Metadata = { title: "Tack för din beställning", robots: { index: false } };

/*
  Sidan Stripe skickar tillbaka till efter genomförd checkout.

  OBS: Den här sidan BEKRÄFTAR INTE betalningen — det gör webhooken
  (/api/webhook, eventet checkout.session.completed). Att användaren landar
  här betyder bara att hen kom tillbaka från Stripe. All riktig
  orderhantering utgår från webhooken.
*/
export default function SuccessPage() {
  return (
    <section className="mx-auto flex min-h-[80dvh] max-w-[1400px] flex-col justify-center px-4 py-28 sm:px-8">
      <div className="max-w-xl">
        <Sparkle className="spin-slow w-12 text-pop" />
        <h1 className="display mt-7 text-[clamp(2.2rem,8vw,3.4rem)]">Tack för din beställning</h1>
        <p className="mt-5 text-base leading-relaxed opacity-70">
          Din betalning behandlas. Du får en orderbekräftelse till din e-post så snart den är
          verifierad, och plagget skickas inom ett dygn.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            href="/shop"
            className="label-wide rounded-full bg-primary px-7 py-4 text-surface transition-opacity hover:opacity-85"
          >
            Till butiken
          </Link>
          <a
            href={`mailto:${config.brand.email}`}
            className="label-wide hairline rounded-full border px-7 py-4 transition-colors hover:bg-accent"
          >
            Frågor om ordern
          </a>
        </div>
      </div>
    </section>
  );
}
