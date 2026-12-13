import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaretLeft } from "@phosphor-icons/react/dist/ssr";
import { config } from "@/config";
import { getProduct, getRelated } from "@/lib/products";
import { ProductDetails } from "@/components/product-details";
import { ProductCard } from "@/components/product-card";
import { Reveal } from "@/components/reveal";

/*
  Produktdetaljsida. Statisk per produkt (generateStaticParams).
  Storleks- och färgval bor i klientkomponenten ProductDetails.
*/

export function generateStaticParams() {
  return config.products.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description,
    openGraph: { title: product.name, description: product.description },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();

  const related = getRelated(id, 3);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  // Produktdata för sökmotorer och rika sökresultat.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map((i) => `${siteUrl}${i}`),
    brand: { "@type": "Brand", name: config.brand.name },
    category: product.category,
    offers: {
      "@type": "Offer",
      price: product.price,
      priceCurrency: "SEK",
      availability: "https://schema.org/InStock",
      url: `${siteUrl}/product/${product.id}`,
    },
  };

  return (
    <section className="mx-auto max-w-[1400px] px-4 pb-24 pt-24 sm:px-8 md:pt-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Brödsmula: vägen tillbaka till rätt del av sortimentet. */}
      <nav aria-label="Brödsmula" className="mb-6">
        <Link
          href={`/shop?kategori=${encodeURIComponent(product.category)}`}
          className="inline-flex items-center gap-1.5 text-xs opacity-60 transition-opacity hover:opacity-100"
        >
          <CaretLeft size={12} weight="bold" aria-hidden />
          {product.category}
        </Link>
      </nav>

      <ProductDetails product={product} />

      {related.length > 0 && (
        <div className="mt-24 md:mt-32">
          <Reveal>
            <h2 className="display text-[clamp(1.5rem,5vw,2.2rem)]">Fler i samma anda</h2>
          </Reveal>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
            {related.map((p, i) => (
              <Reveal key={p.id} delay={i * 0.07}>
                <ProductCard product={p} sizes="(max-width: 768px) 50vw, 33vw" />
              </Reveal>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
