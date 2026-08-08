import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { config } from "@/config";
import { getProduct } from "@/lib/products";
import { ProductDetails } from "@/components/product-details";

/*
  Produktdetaljsida. Statisk per produkt (generateStaticParams) —
  själva storleks-/färgvalet och "lägg i varukorg" bor i klientkomponenten
  ProductDetails.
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
  return { title: product.name, description: product.description };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getProduct(id);
  if (!product) notFound();

  return <ProductDetails product={product} />;
}
