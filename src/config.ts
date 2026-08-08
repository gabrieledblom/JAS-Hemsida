/**
 * ============================================================
 *  config.ts — ENDA KÄLLAN TILL SANNING
 * ============================================================
 *
 *  ALLT varumärkesspecifikt bor i den här filen.
 *  Komponenterna läser härifrån — inget märkesnamn, ingen färg
 *  och ingen produkt är hårdkodad någon annanstans.
 *
 *  Så här fyller du i:
 *  1. brand   → namn, slogan, logga, kontaktuppgifter
 *  2. theme   → tre färger som styr hela sajtens utseende
 *  3. products→ byt ut placeholder-produkterna mot riktiga
 *
 *  Bilder: lägg riktiga bilder i /public/ (t.ex. /public/products/)
 *  och uppdatera sökvägarna nedan. Produktbilder bör vara 3:4
 *  (stående), t.ex. 1200 x 1600 px.
 */

export type Product = {
  id: string;
  name: string;
  description: string;
  /** Pris i KRONOR (t.ex. 499) — INTE öre. Omvandling till öre sker i checkout-API:t. */
  price: number;
  /** Sökvägar relativa till /public. Första bilden visas i grids. */
  images: string[];
  sizes: string[];
  colors: string[];
};

export const config = {
  brand: {
    name: "MÄRKESNAMN",                          // ← ditt varumärkesnamn
    tagline: "SLOGAN HÄR",                       // ← kort slogan, visas i hero
    logo: "/placeholder/logo.svg",               // ← byt till din logga
    email: "info@example.com",
    instagram: "https://instagram.com/EXEMPEL",
  },

  theme: {
    /** Huvudfärg — text, knappar, mörka ytor. */
    primary: "#111111",
    /** Accentyta — används som lugn bakgrund bakom produktbilder m.m. */
    accent: "#EEEEEE",
    /** Sajtens bakgrundsfärg. */
    background: "#FFFFFF",
  },

  products: [
    {
      id: "prod-1",
      name: "PRODUKTNAMN 1",
      description:
        "PRODUKTBESKRIVNING. Ett par meningar om material, passform och känsla. Byt ut mig i config.ts.",
      price: 199, // kronor
      images: ["/placeholder/product-1.svg"],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Färg 1", "Färg 2"],
    },
    {
      id: "prod-2",
      name: "PRODUKTNAMN 2",
      description:
        "PRODUKTBESKRIVNING. Ett par meningar om material, passform och känsla. Byt ut mig i config.ts.",
      price: 199,
      images: ["/placeholder/product-2.svg"],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Färg 1", "Färg 2"],
    },
    {
      id: "prod-3",
      name: "PRODUKTNAMN 3",
      description:
        "PRODUKTBESKRIVNING. Ett par meningar om material, passform och känsla. Byt ut mig i config.ts.",
      price: 199,
      images: ["/placeholder/product-3.svg"],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Färg 1", "Färg 2"],
    },
    {
      id: "prod-4",
      name: "PRODUKTNAMN 4",
      description:
        "PRODUKTBESKRIVNING. Ett par meningar om material, passform och känsla. Byt ut mig i config.ts.",
      price: 199,
      images: ["/placeholder/product-4.svg"],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Färg 1", "Färg 2"],
    },
    {
      id: "prod-5",
      name: "PRODUKTNAMN 5",
      description:
        "PRODUKTBESKRIVNING. Ett par meningar om material, passform och känsla. Byt ut mig i config.ts.",
      price: 199,
      images: ["/placeholder/product-5.svg"],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Färg 1", "Färg 2"],
    },
    {
      id: "prod-6",
      name: "PRODUKTNAMN 6",
      description:
        "PRODUKTBESKRIVNING. Ett par meningar om material, passform och känsla. Byt ut mig i config.ts.",
      price: 199,
      images: ["/placeholder/product-6.svg"],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Färg 1", "Färg 2"],
    },
  ] satisfies Product[],
};

export type SiteConfig = typeof config;
