import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle } from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = { title: "Tack för din beställning" };

/*
  Sidan Stripe skickar tillbaka till efter genomförd checkout.

  OBS: Den här sidan BEKRÄFTAR INTE betalningen — det gör webhooken
  (/api/webhook, eventet checkout.session.completed). Att användaren
  landar här betyder bara att hen kom tillbaka från Stripe. All riktig
  orderhantering utgår från webhooken.
*/
export default function SuccessPage() {
  return (
    <section className="mx-auto flex min-h-[70dvh] max-w-[1400px] flex-col justify-center px-4 py-28 sm:px-8">
      <div className="max-w-xl">
        <CheckCircle size={44} weight="light" aria-hidden />
        <h1 className="display mt-6 text-4xl sm:text-5xl">Tack för din beställning</h1>
        <p className="mt-5 text-base leading-relaxed opacity-70">
          Din betalning behandlas. Du får en orderbekräftelse via mejl så snart
          betalningen är verifierad.
        </p>
        <Link
          href="/shop"
          className="label-wide mt-8 inline-block rounded-full bg-primary px-7 py-4 text-surface transition-opacity hover:opacity-85"
        >
          Fortsätt handla
        </Link>
      </div>
    </section>
  );
}
