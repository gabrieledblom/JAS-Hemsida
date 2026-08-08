import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/config";
import { formatPrice } from "@/lib/format";

/*
  Produktkort. Server-komponent — hovern görs med ren CSS (mjuk zoom på
  bilden) så kortet inte behöver skickas som klient-JS.
*/
export function ProductCard({
  product,
  sizes = "(max-width: 768px) 50vw, 33vw",
  priority = false,
}: {
  product: Product;
  /** next/image sizes-attribut — sätts per grid-placering. */
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <Link href={`/product/${product.id}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-accent">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="truncate text-sm font-semibold">{product.name}</h3>
        <p className="shrink-0 text-sm tabular-nums opacity-70">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}
