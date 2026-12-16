/**
 * ============================================================
 *  config.ts — ENDA KÄLLAN TILL SANNING
 * ============================================================
 *
 *  ALLT varumärkesspecifikt bor i den här filen. Komponenterna
 *  läser härifrån — inget märkesnamn, ingen färg och ingen produkt
 *  är hårdkodad någon annanstans i koden.
 *
 *  Vad du ändrar var:
 *    brand     → namn, slogan, kontakt, sociala länkar
 *    theme     → färgerna för ljust och mörkt läge
 *    shipping  → fraktpris och gräns för fri frakt
 *    products  → sortimentet (priser i KRONOR, inte öre)
 *
 *  Bilder: lägg riktiga foton i /public (t.ex. /public/products/) och
 *  peka ut dem under `images`. Produktbilder ska vara stående 3:4,
 *  gärna 1200 x 1600 px. Logotypen bor i /public/brand/ och som
 *  React-komponenter i src/components/brand/marks.tsx.
 */

export type Product = {
  id: string;
  name: string;
  description: string;
  /** Pris i KRONOR (t.ex. 199). Omvandling till öre sker i checkout-API:t. */
  price: number;
  /** Sökvägar relativa till /public. Första bilden visas i produktgrids. */
  images: string[];
  sizes: string[];
  colors: string[];
  /** Används av filtren i butiken. Lägg till egna kategorier fritt. */
  category: string;
  /** Visas i dragspelet på produktsidan. */
  details: string[];
  /** Markerar plagget som "Nyhet" i gridden. */
  isNew?: boolean;
  /**
   * Friställda bilder till klädstången på startsidan: transparent bakgrund
   * (webp eller png), plagget upprätt och huvans eller kragens topp mitt i
   * bildens överkant. Där sätter stången sin galgkrok. Den första bilden
   * hänger på stången, alla visas när man öppnar plagget (t.ex. rygg och
   * framsida). Saknas fältet används images i stället.
   */
  railImages?: string[];
};

export const config = {
  brand: {
    name: "Jaxom",
    tagline: "For those who want to stand out",
    /** Logotypen som fil. I koden används <Wordmark/> och <Sparkle/> istället. */
    logo: "/brand/logo.svg",
    email: "hej@jaxom.se",
    instagram: "https://instagram.com/jaxom.eu",
    /** Kort rad under hero-rubriken. Håll den under 20 ord. */
    story: "Hoodies i små upplagor, med motiv som syns på långt håll. När en upplaga är slut kommer något nytt.",
    /** Längre varumärkestext till sektionen längre ner på startsidan. */
    manifesto:
      "Jaxom gör hoodies i små upplagor. Varje motiv ritas fram för sig, sätts på ett svart plagg och släpps i ett begränsat antal. Är det slut är det slut, och nästa släpp blir något nytt. Det är hela idén.",
  },

  theme: {
    /** Huvudfärg: text, knappar, mörka ytor. */
    primary: "#0E0E0E",
    /** Lugn accentyta bakom bilder och kort. */
    accent: "#F2F2F0",
    /** Sidans bakgrund. */
    background: "#FFFFFF",
    /**
     *  Framhävd yta: badges, mätare, enstaka kort. Just nu samma svarta
     *  som primary, så uttrycket är helt svartvitt. Vill du ha en
     *  signalfärg senare räcker det att byta hex:en här (och i dark) —
     *  text ovanpå ytan ritas alltid i bakgrundsfärgen.
     */
    pop: "#0E0E0E",
    /**
     *  Mörkt läge. Står den på false är bakgrunden alltid vit, oavsett vad
     *  besökarens telefon eller webbläsare är inställd på. Sätt den till
     *  true om du vill att sajten ska följa systemets inställning igen —
     *  färgerna nedan används bara då.
     */
    followSystemDarkMode: false,
    /** Samma roller i mörkt läge. Används bara om flaggan ovan är true. */
    dark: {
      primary: "#FFFFFF",
      accent: "#1C1C1C",
      background: "#0E0E0E",
      pop: "#FFFFFF",
    },
  },

  shipping: {
    /** Fraktavgift i kronor. 0 = alltid fri frakt. */
    fee: 59,
    /** Ordervärde i kronor där frakten blir fri. */
    freeAbove: 800,
  },

  products: [
    {
      id: "chase-your-dreams-rosa",
      name: "Chase Your Dreams Rosa",
      description:
        "Svart hoodie med Chase Your Dreams i upphöjd chenille över ryggen, där Your är rosa. Jaxom-stjärnan sitter broderad på huvan.",
      price: 199,
      images: ["/products/jaxom-rosa-bak.jpg", "/products/jaxom-rosa-fram.jpg"],
      railImages: ["/products/jaxom-rosa-bak-rail.webp", "/products/jaxom-rosa-fram-rail.webp"],
      sizes: ["S", "M", "L", "XL"],
      colors: ["Svart"],
      category: "Hoodies",
      details: [
        "Chenillebokstäver på ryggen, Your i rosa",
        "Jaxom-logga med stjärna på bröstet",
        "Broderad stjärna på huvan",
        "Begränsad upplaga",
      ],
      isNew: true,
    },
    {
      id: "statue-hoodie",
      name: "Statue Hoodie",
      description:
        "Svart hoodie med en linjeteckning av en antik byst på ryggen och ett rött penseldrag över ögonen. Jaxom-stjärnan sitter broderad på huvan.",
      price: 199,
      images: ["/products/jaxom-statue-bak.jpg", "/products/jaxom-statue-fram.jpg"],
      railImages: ["/products/jaxom-statue-bak-rail.webp", "/products/jaxom-statue-fram-rail.webp"],
      sizes: ["S", "M", "L", "XL"],
      colors: ["Svart"],
      category: "Hoodies",
      details: [
        "Vit linjeteckning med rött penseldrag på ryggen",
        "Jaxom-logga med stjärna på bröstet",
        "Broderad stjärna på huvan",
        "Begränsad upplaga",
      ],
      isNew: true,
    },
    {
      id: "chase-your-dreams-kamo",
      name: "Chase Your Dreams Kamo",
      description:
        "Svart hoodie med Chase Your Dreams i vit chenille över ryggen, där Your är i kamouflage. Jaxom-stjärnan sitter broderad på huvan.",
      price: 199,
      images: ["/products/jaxom-kamo-bak.jpg", "/products/jaxom-kamo-fram.jpg"],
      railImages: ["/products/jaxom-kamo-bak-rail.webp", "/products/jaxom-kamo-fram-rail.webp"],
      sizes: ["S", "M", "L", "XL"],
      colors: ["Svart"],
      category: "Hoodies",
      details: [
        "Chenillebokstäver på ryggen, Your i kamouflage",
        "Jaxom-logga med stjärna på bröstet",
        "Broderad stjärna på huvan",
        "Begränsad upplaga",
      ],
    },
    {
      id: "chase-your-dreams-denim",
      name: "Chase Your Dreams Denim",
      description:
        "Marinblå hoodie med Chase Your Dreams över ryggen, där Chase och Dreams är i denim och Your i vit chenille. Jaxom-stjärnan sitter broderad på huvan.",
      price: 199,
      images: ["/products/jaxom-denim-bak.jpg", "/products/jaxom-denim-fram.jpg"],
      railImages: ["/products/jaxom-denim-bak-rail.webp", "/products/jaxom-denim-fram-rail.webp"],
      sizes: ["S", "M", "L", "XL"],
      colors: ["Marinblå"],
      category: "Hoodies",
      details: [
        "Bokstäver i denim och chenille på ryggen",
        "Jaxom-logga med stjärna på bröstet",
        "Broderad stjärna på huvan",
        "Begränsad upplaga",
      ],
    },
  ] satisfies Product[],
};

export type SiteConfig = typeof config;

/** Kategorierna som finns i sortimentet, i den ordning de dyker upp. */
export const categories = Array.from(
  new Set(config.products.map((p) => p.category)),
);
