# Klädbutik – e-handelstemplate

En färdig e-handelssajt för ett klädmärke, byggd som **template**: allt
varumärkesspecifikt (namn, färger, produkter, kontaktuppgifter) bor i **en
enda fil** – `src/config.ts`. Fyll i den, byt ut placeholder-bilderna, klart.

**Stack:** Next.js (App Router) + TypeScript, Tailwind CSS v4, Framer Motion,
Stripe Checkout (testläge). Mobile-first.

---

## Kom igång

```bash
npm install
npm run dev        # → http://localhost:3000
```

## 1. Fyll i config.ts

Öppna `src/config.ts`. Alla placeholders är i VERSALER så de är lätta att hitta:

| Fält | Vad du fyller i |
|---|---|
| `brand.name` | Varumärkesnamnet (visas i nav, marquee, footer, sidtitel) |
| `brand.tagline` | Slogan (blir hero-rubriken) |
| `brand.logo` | Sökväg till din logga i `/public` |
| `brand.email` / `brand.instagram` | Kontaktlänkar i footern |
| `theme.primary` | Huvudfärg: text, knappar, mörka ytor |
| `theme.accent` | Lugn accentyta bakom bilder m.m. |
| `theme.background` | Sajtens bakgrundsfärg |
| `products` | Produkterna – **priser i KRONOR** (t.ex. `499`), inte öre |

Inget annat behöver röras: komponenterna läser allt härifrån.

## 2. Lägg in bilder

- Placeholder-bilderna ligger i `/public/placeholder/` (grå rutor).
- Lägg riktiga bilder i t.ex. `/public/products/` och uppdatera sökvägarna i
  `config.ts` (`images: ["/products/hoodie-1.jpg"]`).
- **Produktbilder ska vara stående 3:4**, t.ex. 1200 × 1600 px.
- Kampanjbilden på startsidan (`/placeholder/wide.svg`) byts i
  `src/app/page.tsx` – gärna ca 2000 × 1100 px.

## 3. Stripe (TESTLÄGE)

1. Kopiera `.env.local.example` → `.env.local`.
2. Hämta din **testnyckel** (`sk_test_...`) på
   [dashboard.stripe.com/test/apikeys](https://dashboard.stripe.com/test/apikeys)
   och lägg den i `STRIPE_SECRET_KEY`.
3. Starta webhook-lyssnaren lokalt med Stripe CLI:

   ```bash
   stripe listen --forward-to localhost:3000/api/webhook
   ```

   CLI:n skriver ut en `whsec_...`-hemlighet – lägg den i
   `STRIPE_WEBHOOK_SECRET` i `.env.local` och starta om `npm run dev`.

4. Testa ett köp med Stripes testkort:

   | Kortnummer | Utgång | CVC |
   |---|---|---|
   | `4242 4242 4242 4242` | valfritt framtida datum | valfria 3 siffror |

**Viktigt om betalflödet:**
- `/success` bevisar INTE att betalningen gick igenom – den sidan kan vem som
  helst surfa till. **Webhooken är sanningen**: ordern är betald först när
  `checkout.session.completed` kommer in med giltig signatur i
  `src/app/api/webhook/route.ts`. Där finns en markerad TODO-kommentar för
  orderhantering/mejlkvitto.
- Priserna slås alltid upp server-side från `config.ts` i
  `src/app/api/checkout/route.ts` – klienten kan aldrig påverka beloppet.
  Stripe räknar i **öre**, så kronpriset multipliceras med 100 där.
- Kör **inga live-nycklar** förrän sajten är redo. Allt är byggt för testläge.

## Struktur

```
src/
  config.ts                  ← ENDA källan till varumärke/tema/produkter
  app/
    page.tsx                 ← Landning: hero, marquee, utvalda plagg, kampanj
    shop/page.tsx            ← Produktgrid
    product/[id]/page.tsx    ← Produktdetalj (storlek, färg, lägg i varukorg)
    success/ cancel/         ← Retursidor efter Stripe Checkout
    api/checkout/route.ts    ← Skapar Stripe Checkout Session
    api/webhook/route.ts     ← Verifierar betalningar (rå body + signatur)
  components/
    cart-context.tsx         ← Varukorgens state (React Context, ingen lagring)
    cart-drawer.tsx          ← Varukorg som slide-over med spring-fysik
    nav / footer / hero / marquee / product-card / product-details / reveal
```

## Bra att veta

- **Varukorgen** lever i React-state (ingen localStorage) – den töms vid
  sidomladdning. Det är medvetet enligt kravspecen.
- **Rörelser** respekterar `prefers-reduced-motion` överallt.
- **Mobil först:** hela flödet (butik → produkt → varukorg → checkout) är
  byggt och testat för mobilbredd.
