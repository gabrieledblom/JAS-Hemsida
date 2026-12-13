import type { Metadata } from "next";
import Link from "next/link";
import { config, categories, type Product } from "@/config";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Butik",
  description: `Hela sortimentet från ${config.brand.name}.`,
};

type Search = { kategori?: string; sortering?: string };

const SORTS = [
  { key: "nyast", label: "Nyast" },
  { key: "billigast", label: "Lägsta pris" },
  { key: "dyrast", label: "Högsta pris" },
] as const;

function sortProducts(list: Product[], sort?: string): Product[] {
  const out = [...list];
  if (sort === "billigast") return out.sort((a, b) => a.price - b.price);
  if (sort === "dyrast") return out.sort((a, b) => b.price - a.price);
  // Standard: nyheter först, därefter sortimentets egen ordning ur config.
  return out.sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew)));
}

/** Bygger en länk som behåller övriga filter men byter ut ett värde. */
function hrefWith(current: Search, patch: Search): string {
  const params = new URLSearchParams();
  const merged = { ...current, ...patch };
  if (merged.kategori) params.set("kategori", merged.kategori);
  if (merged.sortering) params.set("sortering", merged.sortering);
  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

/*
  Butiken. Filter och sortering är vanliga länkar med query-parametrar,
  inte klient-state: de fungerar utan JavaScript, går att dela och
  bokmärka, och syns för sökmotorer.
*/
export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const activeCategory = categories.includes(sp.kategori ?? "") ? sp.kategori : undefined;
  const activeSort = SORTS.some((s) => s.key === sp.sortering) ? sp.sortering : undefined;

  const filtered = activeCategory
    ? config.products.filter((p) => p.category === activeCategory)
    : config.products;
  const products = sortProducts(filtered, activeSort);

  return (
    <section className="mx-auto max-w-[1400px] px-4 pb-24 pt-28 sm:px-8 md:pt-36">
      <Reveal>
        <h1 className="display text-[clamp(2.4rem,9vw,4rem)]">
          {activeCategory ?? "Allt"}
        </h1>
      </Reveal>

      {/* Filterrad */}
      <Reveal delay={0.06}>
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <nav aria-label="Filtrera på kategori" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            <ul className="flex w-max gap-2">
              {[undefined, ...categories].map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <li key={cat ?? "alla"}>
                    <Link
                      href={hrefWith({ sortering: activeSort }, { kategori: cat })}
                      aria-current={isActive ? "page" : undefined}
                      className={`label-wide block rounded-full border px-4 py-2.5 transition-colors ${
                        isActive
                          ? "border-primary bg-primary text-surface"
                          : "hairline hover:bg-accent"
                      }`}
                    >
                      {cat ?? "Allt"}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <nav aria-label="Sortera" className="flex gap-2">
              {SORTS.map((s) => {
                const isActive = activeSort === s.key || (!activeSort && s.key === "nyast");
                return (
                  <Link
                    key={s.key}
                    href={hrefWith({ kategori: activeCategory }, { sortering: s.key })}
                    aria-current={isActive ? "true" : undefined}
                    className={`rounded-full px-3 py-2 text-xs transition-colors ${
                      isActive ? "bg-accent font-semibold" : "opacity-60 hover:opacity-100"
                    }`}
                  >
                    {s.label}
                  </Link>
                );
              })}
            </nav>
            <p className="shrink-0 text-xs opacity-70" aria-live="polite">
              {products.length} {products.length === 1 ? "plagg" : "plagg"}
            </p>
          </div>
        </div>
      </Reveal>

      {/* Dold rubrik: haller rubriknivaerna i ordning mellan h1 och kortens h3. */}
      <h2 className="sr-only">Produkter</h2>

      {products.length === 0 ? (
        /* Tomt läge: inte en återvändsgränd, utan vägen tillbaka. */
        <div className="hairline mt-14 rounded-card border border-dashed px-6 py-20 text-center">
          <p className="display text-xl">Inga plagg här just nu</p>
          <p className="mx-auto mt-3 max-w-sm text-sm opacity-60">
            Den här kategorin är tom för tillfället. Resten av sortimentet finns kvar.
          </p>
          <Link
            href="/shop"
            className="label-wide mt-7 inline-block rounded-full bg-primary px-6 py-3.5 text-surface transition-opacity hover:opacity-85"
          >
            Visa allt
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14">
          {products.map((product, i) => (
            <Reveal key={product.id} delay={(i % 3) * 0.07}>
              <ProductCard product={product} sizes="(max-width: 768px) 50vw, 33vw" priority={i < 3} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
