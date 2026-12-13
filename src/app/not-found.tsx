import Link from "next/link";
import { Sparkle } from "@/components/brand/marks";

/* 404 — visas bland annat för produkt-id som inte finns i config. */
export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[80dvh] max-w-[1400px] flex-col justify-center px-4 py-28 sm:px-8">
      <div className="max-w-xl">
        <Sparkle className="w-10 text-pop" />
        <h1 className="display mt-7 text-[clamp(2.2rem,8vw,3.4rem)]">Sidan finns inte</h1>
        <p className="mt-5 text-base leading-relaxed opacity-70">
          Länken kan vara gammal eller felstavad. Sortimentet ligger kvar där det brukar.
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
