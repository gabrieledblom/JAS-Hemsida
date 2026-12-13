import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getProduct } from "@/lib/products";
import { config } from "@/config";

/*
  Skapar en Stripe Checkout Session (TESTLÄGE).

  Säkerhet: klienten skickar ENDAST { productId, size, color, quantity }.
  Priserna slås alltid upp server-side från config.ts — ett manipulerat
  klientanrop kan alltså aldrig ändra vad kunden betalar.
*/

type CheckoutItem = {
  productId: string;
  size: string;
  color: string;
  quantity: number;
};

export async function POST(req: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json(
      { error: "Stripe är inte konfigurerat. Sätt STRIPE_SECRET_KEY i .env.local." },
      { status: 500 },
    );
  }

  const stripe = new Stripe(secretKey);

  let items: CheckoutItem[];
  try {
    const body = await req.json();
    items = body.items;
  } catch {
    return NextResponse.json({ error: "Ogiltig förfrågan." }, { status: 400 });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Varukorgen är tom." }, { status: 400 });
  }

  // Bygg line_items från varukorgen, med priser från config (aldrig klienten).
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  for (const item of items) {
    const product = getProduct(item.productId);
    if (!product) {
      return NextResponse.json(
        { error: `Okänd produkt: ${item.productId}` },
        { status: 400 },
      );
    }

    // Stripe kräver ett minsta belopp (ca 3 kr) — fångar även placeholder-
    // produkter där price fortfarande är 0 i config.ts.
    if (product.price <= 0) {
      return NextResponse.json(
        { error: `"${product.name}" saknar pris. Fyll i price (i kronor) i src/config.ts.` },
        { status: 400 },
      );
    }

    const quantity = Math.max(1, Math.min(99, Math.floor(item.quantity ?? 1)));

    lineItems.push({
      quantity,
      price_data: {
        currency: "sek",
        // VIKTIGT: Stripe räknar i ÖRE — config-priset är i kronor, därav * 100.
        unit_amount: Math.round(product.price * 100),
        product_data: {
          // Storlek + färg bakas in i namnet så de syns på kvittot,
          // och läggs även i metadata för maskinläsbar orderhantering.
          name: `${product.name} – ${item.color} – ${item.size}`,
          metadata: {
            productId: product.id,
            size: item.size,
            color: item.color,
          },
        },
      },
    });
  }

  // Frakten raknas ut pa servern enligt samma regel som varukorgen visar,
  // sa att beloppet i kassan alltid stammer med det kunden sag.
  const subtotal = lineItems.reduce(
    (sum, li) => sum + (li.price_data?.unit_amount ?? 0) * (li.quantity ?? 1),
    0,
  );
  const shippingOre =
    subtotal >= config.shipping.freeAbove * 100 ? 0 : Math.round(config.shipping.fee * 100);

  // Basadress för redirect-URL:erna. I produktion: sätt NEXT_PUBLIC_SITE_URL.
  const origin =
    req.headers.get("origin") ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "http://localhost:3000";

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cancel`,
      // Frakt till Sverige — utöka listan när ni skeppar till fler länder.
      shipping_address_collection: { allowed_countries: ["SE"] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: { amount: shippingOre, currency: "sek" },
            display_name: shippingOre === 0 ? "Fri frakt" : "Frakt inom Sverige",
          },
        },
      ],
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json(
      { error: "Kunde inte starta betalningen. Försök igen." },
      { status: 500 },
    );
  }
}
