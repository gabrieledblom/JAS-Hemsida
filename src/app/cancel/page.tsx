import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Köpet avbröts", robots: { index: false } };

/*
  Sidan Stripe skickar tillbaka till när användaren avbryter checkouten.
  Varukorgen ligger kvar i React-state, så det är bara att fortsätta.
*/
export default function CancelPage() {
  return (
    <section className="mx-auto flex min-h-[80dvh] max-w-[1400px] flex-col justify-center px-4 py-28 sm:px-8">
      <div className="max-w-xl">
        <h1 className="display text-[clamp(2.2rem,8vw,3.4rem)]">Köpet avbröts</h1>
        <p className="mt-5 text-base leading-relaxed opacity-70">
          Ingen betalning har dragits. Dina varor ligger kvar i varukorgen om du vill slutföra köpet.
        </p>
        <Link
          href="/shop"
          className="label-wide mt-9 inline-block rounded-full bg-primary px-7 py-4 text-surface transition-opacity hover:opacity-85"
        >
          Till butiken
        </Link>
      </div>
    </section>
  );
}
