import { config, type Product } from "@/config";

/** Slå upp en produkt via id. Används av produktsidan och checkout-API:t. */
export function getProduct(id: string): Product | undefined {
  return config.products.find((p) => p.id === id);
}
