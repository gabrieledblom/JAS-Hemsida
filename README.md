# Jaxom

Webbshop för ett klädmärke. Next.js (App Router) + TypeScript, Tailwind CSS v4,
Framer Motion och Stripe Checkout i **testläge**.

Allt som är varumärkesspecifikt — namn, text, färger, frakt och hela sortimentet —
ligger i **en enda fil**: `src/config.ts`. Inga komponenter hårdkodar något av det.

---

## Kom igång

```bash
npm install
cp .env.local.example .env.local   # fyll i dina Stripe-testnycklar
npm run dev                        # http://localhost:3000
```

---

## 1. Fyll i `src/config.ts`

Filen har tre delar.

### `brand`
| Fält | Vad det styr |
| --- | --- |
| `name` | Visas i nav, sidfot, titlar och strukturerad data |
| `tagline` | Hero-rubriken på startsidan |
| `story` | Kort underrubrik i heron (håll den på ~15 ord) |
| `manifesto` | Längre text i avsnittet "Få plagg, gjorda ordentligt" |
| `email`, `instagram` | Kontaktlänkar i sidfoten |
| `logo` | Sökväg till logotypen, se *Logotyp* nedan |

### `theme`
Fyra färger för ljust läge och fyra för mörkt (`theme.dark`):
`primary` (text/knappar), `background`, `accent` (lugna ytor) och `pop`
(framhävda ytor: Nyhet-märket, varukorgens fraktmätare).

Paletten är helt svartvit: `pop` har samma hex som `primary`, och
text ovanpå en pop-yta ritas alltid i bakgrundsfärgen. Vill du ha en
signalfärg igen räcker det att byta `pop` i både ljust och mörkt läge.
De skrivs in som CSS-variabler i `layout.tsx` och plockas upp av Tailwind som
`text-primary`, `bg-surface`, `bg-accent`, `bg-pop`. Byter du dem här byter hela
sajten färg.

**Mörkt läge är avstängt.** `theme.followSystemDarkMode` står på `false`, vilket
betyder att bakgrunden är vit för alla besökare oavsett vad deras telefon eller
webbläsare är inställd på. Sätt den till `true` om du vill att sajten ska följa
systemets inställning — då används färgerna under `theme.dark`.

### `shipping`
```ts
shipping: { fee: 59, freeAbove: 800 }   // kronor
```
Styr fraktraden i varukorgen, "handla för X kr till"-mätaren **och** fraktsatsen
som skickas till Stripe. Ändra på ett ställe, så stämmer kassan.

### `products`
```ts
{
  id: "orbit-hoodie",          // används i URL:en /product/orbit-hoodie
  name: "Orbit Hoodie",
  description: "…",            // visas överst på produktsidan
  price: 199,                  // I KRONOR. Stripe får priset × 100 (öre).
  images: ["/placeholder/product-1.svg"],
  sizes: ["XS","S","M","L","XL"],   // ["One size"] förväljs automatiskt
  colors: ["Svart","Benvit","Mossgrön"],
  category: "Överdelar",       // kategorierna i butiksfiltret byggs av dessa
  details: ["450 g/m² borstad bomull", "…"],
  railImages: ["/products/orbit-bak.webp", "/products/orbit-fram.webp"], // friställda bilder till klädstången (valfritt)
  isNew: true,                 // ger "Nyhet"-märket
}
```

`categories` längst ned i filen räknas fram automatiskt ur produkterna — du
behöver aldrig underhålla någon separat lista.

---

## 2. Bilder

Produktbilderna i `/public/placeholder/` är **platshållare**, inte färdig grafik.
Byt ut dem mot riktiga foton innan lansering.

| Fil | Format | Används till |
| --- | --- | --- |
| `product-1…6.svg` | 3:4 | Produktkort och produktsidor |
| `editorial.svg` | 4:5 | Varumärkesavsnittet på startsidan |
| `wide.svg` | 20:11 | Kampanjrutan i bento-rutnätet |

Lägg dina egna filer i `/public/` och peka om `images` i `config.ts`.
Behåll proportionerna, annars beskärs bilderna.

En sak att tänka på om du gör egna platthållare: ingen bild får ha exakt
samma ton som sidbakgrunden, varken `#FFFFFF` (ljust läge) eller `#0E0E0E`
(mörkt), annars försvinner den. Plattorna ligger därför mellan `#242422`
och `#EDEDEA` och har en hårfin kant.

---

### Klädstången på startsidan

Sektionen "På stången" hänger upp hela sortimentet på en böjd stång.
Man sveper eller klickar mellan plaggen och trycker på det som hänger
framme för att välja storlek och lägga det i varukorgen direkt.

- Varje produkt behöver friställda bilder i `railImages`: transparent
  bakgrund (webp eller png), plagget upprätt och huvans eller kragens topp
  mitt i bildens överkant, där galgkroken sätts. Den första hänger på
  stången, alla går att bläddra mellan när plagget öppnas.
- Stången och golvskuggorna ritas i `<canvas>`
  (`src/components/rail/clothing-rail.tsx`). Stången sviktar och plaggen
  pendlar när man bläddrar, men allt står still för besökare som valt
  mindre rörelse.
- Färre än sju plagg hängs upp två gånger, så stången aldrig ser tom ut.

## 3. Logotyp

Logotypen finns både som React-komponenter och som fristående filer.

- `src/components/brand/marks.tsx` — `<Lockup>`, `<Wordmark>`, `<Sparkle>`.
  Alla ritas med `fill="currentColor"`, så de ärver textfärgen och funkar i
  både ljust och mörkt läge utan egna varianter.
- `public/brand/logo.svg`, `wordmark.svg`, `sparkle.svg` — för externt bruk.

Favicon (`src/app/icon.tsx`) och delningsbilden (`src/app/opengraph-image.tsx`)
genereras ur samma märken, så de följer med automatiskt om logotypen byts.

---

## 4. Stripe (testläge)

```bash
npm install stripe   # redan med i package.json
```

`.env.local`:
```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### Webhook lokalt
```bash
stripe login
stripe listen --forward-to localhost:3000/api/webhook
```
Kommandot skriver ut en `whsec_...` — lägg den i `STRIPE_WEBHOOK_SECRET`
och starta om dev-servern.

### Testkort
`4242 4242 4242 4242`, valfritt framtida utgångsdatum, valfri CVC och postnummer.

### Så hänger det ihop
- `src/app/api/checkout/route.ts` skapar sessionen. Klienten skickar **bara**
  `{ productId, size, color, quantity }` — priserna slås alltid upp ur
  `config.ts` på servern, så ett manipulerat anrop kan aldrig ändra beloppet.
  Beloppen räknas om till öre (`price × 100`). Frakten läggs på enligt
  `config.shipping`.
- `src/app/api/webhook/route.ts` läser **rå** body med `req.text()` och
  verifierar signaturen med `stripe.webhooks.constructEvent`. I
  `checkout.session.completed` finns en tydligt markerad plats för
  orderhantering och kvittoutskick.

> **Litar aldrig på `/success` för att bekräfta betalning.** Den sidan är bara en
> kvittering till kunden. Webhooken är sanningen.

Inga live-nycklar används. Allt ligger i testläge tills du själv byter.

---

## 5. Det som återstår innan lansering

- [ ] Riktiga produktfoton i stället för platshållarna
- [ ] `STRIPE_WEBHOOK_SECRET` ifylld och webhooken testad
- [ ] Koppla in en e-postleverantör i `src/components/newsletter.tsx`
      (det finns en `TODO` på rätt rad; formuläret simulerar just nu bara ett svar)
- [ ] Orderhantering och kvittomejl i webhookens `checkout.session.completed`
- [ ] Sätt `NEXT_PUBLIC_SITE_URL` till den skarpa domänen (styr sitemap, OG och redirect-URL:er)
- [ ] Se över priserna i `config.ts` — alla produkter ligger på 199 kr som teststartläge

---

## Struktur

```
src/
  config.ts                  ← allt varumärkesspecifikt
  app/
    page.tsx                 startsida
    shop/page.tsx            butik med kategori- och sorteringsfilter (vanliga länkar, funkar utan JS)
    product/[id]/page.tsx    produktsida
    success/ cancel/         efter kassan
    api/checkout/route.ts    skapar Stripe-session
    api/webhook/route.ts     tar emot Stripe-event
    icon.tsx opengraph-image.tsx sitemap.ts robots.ts
  components/
    brand/marks.tsx          logotypen som SVG-komponenter
    cart-context.tsx         varukorgens state (React Context, ingen browser-storage)
    cart-drawer.tsx          varukorgen som slide-over
    product-details.tsx      storlek, färg, antal, klistrad köpknapp på mobil
    …
```

## Tillgänglighet

Varje vy är granskad med axe (startsida, butik, produktsida, varukorg öppen,
mobilmeny öppen, success och cancel) utan anmärkningar. Varukorgen har
fokusfälla, stängs med Escape och lämnar tillbaka fokus till knappen som
öppnade den. All rörelse respekterar `prefers-reduced-motion`.
