import { NextResponse } from "next/server";
import Stripe from "stripe";

/*
  Stripe-webhook — SANNINGEN om betalningar.

  Lita aldrig på att användaren landar på /success: den sidan nås även om
  någon skriver in URL:en för hand. Först när Stripe skickar
  "checkout.session.completed" hit (med giltig signatur) är ordern betald.

  Lokal utveckling:
    stripe listen --forward-to localhost:3000/api/webhook
  CLI:n skriver ut whsec_... — lägg den i STRIPE_WEBHOOK_SECRET i .env.local.
*/

export async function POST(req: Request) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secretKey || !webhookSecret) {
    return NextResponse.json(
      { error: "Stripe-nycklar saknas i .env.local." },
      { status: 500 },
    );
  }

  const stripe = new Stripe(secretKey);

  // VIKTIGT: signaturen verifieras mot den RÅA bodyn — req.text(), inte req.json().
  const rawBody = await req.text();
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Signatur saknas." }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Ogiltig webhook-signatur:", err);
    return NextResponse.json({ error: "Ogiltig signatur." }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;

      // ────────────────────────────────────────────────────────────────
      // HÄR läggs orderhanteringen in när det blir aktuellt:
      //   1. Hämta raderna:  stripe.checkout.sessions.listLineItems(session.id)
      //      (storlek/färg ligger i varje rads product metadata)
      //   2. Spara ordern i databas / skicka till orderhanteringssystem
      //   3. Skicka orderbekräftelse/kvitto via mejl till session.customer_details.email
      //   4. Ev. notifiera er själva (mejl/Slack) om ny order
      // Bygg INTE lagersystem här ännu — det är medvetet utelämnat.
      // ────────────────────────────────────────────────────────────────
      console.log(`✅ Betalning klar för session ${session.id}`);
      break;
    }

    default:
      // Övriga event ignoreras tills vidare — men svara alltid 200
      // så Stripe inte fortsätter skicka om dem.
      break;
  }

  return NextResponse.json({ received: true });
}
