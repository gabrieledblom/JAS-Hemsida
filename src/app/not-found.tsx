import Link from "next/link";

/* 404 — visas t.ex. för produkt-id som inte finns i config. */
export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70dvh] max-w-[1400px] flex-col justify-center px-4 py-28 sm:px-8">
      <div className="max-w-xl">
        <h1 className="display text-4xl sm:text-5xl">Sidan finns inte</h1>
        <p className="mt-5 text-base leading-relaxed opacity-70">
          Länken kan vara gammal eller felstavad.
        </p>
        <Link
          href="/shop"
          className="label-wide mt-8 inline-block rounded-full bg-primary px-7 py-4 text-surface transition-opacity hover:opacity-85"
        >
          Till butiken
        </Link>
      </div>
    </section>
  );
}
