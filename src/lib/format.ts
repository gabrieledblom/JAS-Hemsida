/** Formatera ett pris i kronor till svensk valutanotation, t.ex. "499 kr". */
export function formatPrice(kronor: number): string {
  return new Intl.NumberFormat("sv-SE", {
    style: "currency",
    currency: "SEK",
    maximumFractionDigits: 0,
  }).format(kronor);
}
