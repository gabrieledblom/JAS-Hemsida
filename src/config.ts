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
};

export const config = {
  brand: {
    name: "Jaxom",
    tagline: "Plagg med tyngd",
    /** Logotypen som fil. I koden används <Wordmark/> och <Sparkle/> istället. */
    logo: "/brand/logo.svg",
    email: "hej@jaxom.se",
    instagram: "https://instagram.com/jaxom",
    /** Kort rad under hero-rubriken. Håll den under 20 ord. */
    story: "Vi gör få plagg och gör dem ordentligt. Tunga tyger, raka snitt, färger som håller.",
    /** Längre varumärkestext till sektionen längre ner på startsidan. */
    manifesto:
      "Vi släpper inga kollektioner. Ett plagg tas fram när vi har något att tillföra, sys i tyger som tål att användas varje dag och ligger kvar så länge folk vill ha det. Blir något bra behöver det inte göras om nästa säsong.",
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
      id: "orbit-hoodie",
      name: "Orbit Hoodie",
      description:
        "Tung collegehoodie i 450 g borstad bomull. Boxig passform, dubbellagd huva och ribbade muddar som behåller formen.",
      price: 199,
      images: ["/placeholder/product-1.svg"],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Svart", "Benvit", "Mossgrön"],
      category: "Överdelar",
      details: [
        "450 g/m² borstad bomull, förkrympt",
        "Boxig passform, ta en storlek ner för tajtare fall",
        "Tvättas i 30° ut och in",
      ],
      isNew: true,
    },
    {
      id: "static-tee",
      name: "Static Tee",
      description:
        "Kraftig t-shirt i 240 g ekologisk bomull. Lite bredare över axeln, rak nedtill och med en nacklist som inte töjer sig.",
      price: 199,
      images: ["/placeholder/product-2.svg"],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Svart", "Benvit", "Syrgrön"],
      category: "Överdelar",
      details: [
        "240 g/m² ekologisk bomull",
        "Rak, något bred passform",
        "Tvättas i 30°, tål torktumling på låg värme",
      ],
    },
    {
      id: "drift-cargo",
      name: "Drift Cargo",
      description:
        "Cargobyxa i tvättad ripstop med vida ben och fyra fickor som rymmer något på riktigt. Resår bak i midjan.",
      price: 199,
      images: ["/placeholder/product-3.svg"],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Betonggrå", "Svart"],
      category: "Byxor",
      details: [
        "Tvättad bomullsripstop",
        "Vida ben, resår bak i midjan",
        "Innerbenslängd 78 cm i storlek M",
      ],
    },
    {
      id: "halo-varsity",
      name: "Halo Varsity",
      description:
        "Collegejacka med ullkropp, ärmar i läderimitation och tryckknappar i metall. Quiltat foder hela vägen ner.",
      price: 199,
      images: ["/placeholder/product-4.svg"],
      sizes: ["S", "M", "L", "XL"],
      colors: ["Svart/Benvit", "Mossgrön/Svart"],
      category: "Ytterplagg",
      details: [
        "Ullblandning med ärmar i läderimitation",
        "Quiltat foder, tryckknappar i metall",
        "Kemtvätt",
      ],
      isNew: true,
    },
    {
      id: "loop-beanie",
      name: "Loop Mössa",
      description:
        "Ribbstickad mössa i merinoull med dubbelvikt kant. Sitter tätt utan att klia.",
      price: 199,
      images: ["/placeholder/product-5.svg"],
      sizes: ["One size"],
      colors: ["Svart", "Benvit", "Syrgrön"],
      category: "Accessoarer",
      details: [
        "100 % merinoull",
        "Dubbelvikt kant, one size",
        "Handtvätt i kallt vatten",
      ],
    },
    {
      id: "nova-sweatpants",
      name: "Nova Sweatpants",
      description:
        "Mjukisbyxa i samma 450 g-tyg som Orbit. Avsmalnande ben, djupa sidfickor och dragsko i midjan.",
      price: 199,
      images: ["/placeholder/product-6.svg"],
      sizes: ["XS", "S", "M", "L", "XL"],
      colors: ["Svart", "Betonggrå"],
      category: "Byxor",
      details: [
        "450 g/m² borstad bomull",
        "Avsmalnande ben, dragsko i midjan",
        "Tvättas i 30° ut och in",
      ],
    },
  ] satisfies Product[],
};

export type SiteConfig = typeof config;

/** Kategorierna som finns i sortimentet, i den ordning de dyker upp. */
export const categories = Array.from(
  new Set(config.products.map((p) => p.category)),
);
