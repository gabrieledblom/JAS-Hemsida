import type { Metadata } from "next";
import Link from "next/link";
import { ArrowCounterClockwise } from "@phosphor-icons/react/dist/ssr";

export const metadata: Metadata = { title: "Köpet avbröts" };

/*
  Sidan Stripe skickar tillbaka till när användaren avbryter checkouten.
  Varukorgen ligger kvar i React-state, så det är bara att fortsätta.
*/
export default function CancelPage() {
  return (
    <section className="mx-auto flex min-h-[70dvh] max-w-[1400px] flex-col justify-center px-4 py-28 sm:px-8">
      <div className="max-w-xl">
        <ArrowCounterClockwise size={44} weight="light" aria-hidden />
        <h1 className="display mt-6 text-4xl sm:text-5xl">Köpet avbröts</h1>
        <p className="mt-5 text-base leading-relaxed opacity-70">
          Ingen betalning har dragits. Dina varor ligger kvar i varukorgen om du
          vill slutföra köpet.
        </p>
        <Link
          href="/shop"
          className="label-wide mt-8 inline-block rounded-full bg-primary px-7 py-4 text-surface transition-opacity hover:opacity-85"
        >
          Tillbaka till butiken
        </Link>
      </div>
    </section>
  );
}
