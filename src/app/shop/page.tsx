import type { Metadata } from "next";
import { config } from "@/config";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Butik",
  description: `Alla plagg från ${config.brand.name}.`,
};

/*
  Butikssida: hela sortimentet ur config.products.
  Mobil: 2 kolumner. Desktop: 3 kolumner med generösa mellanrum.
  (Asymmetrin bor på landningssidan — i butiken vinner överskådlighet.)
*/
export default function ShopPage() {
  return (
    <section className="mx-auto max-w-[1400px] px-4 pb-24 pt-28 sm:px-8 md:pt-36">
      <Reveal>
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="display text-4xl sm:text-5xl">Butik</h1>
          <p className="text-sm opacity-50">{config.products.length} plagg</p>
        </div>
      </Reveal>

      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 md:gap-y-14">
        {config.products.map((product, i) => (
          <Reveal key={product.id} delay={(i % 3) * 0.07}>
            <ProductCard
              product={product}
              sizes="(max-width: 768px) 50vw, 33vw"
              priority={i < 3}
            />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
