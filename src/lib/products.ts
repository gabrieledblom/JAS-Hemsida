import { config, type Product } from "@/config";

/** Slå upp en produkt via id. Används av produktsidan och checkout-API:t. */
export function getProduct(id: string): Product | undefined {
  return config.products.find((p) => p.id === id);
}

/**
 * Plagg att visa som "fler i samma anda" på produktsidan.
 * Samma kategori först, fylls på med övriga om det inte räcker.
 */
export function getRelated(id: string, limit = 3): Product[] {
  const current = getProduct(id);
  if (!current) return [];
  const others = config.products.filter((p) => p.id !== id);
  const sameCategory = others.filter((p) => p.category === current.category);
  const rest = others.filter((p) => p.category !== current.category);
  return [...sameCategory, ...rest].slice(0, limit);
}
