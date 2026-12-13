import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";
import { config } from "@/config";
import { CartProvider } from "@/components/cart-context";
import { Nav } from "@/components/nav";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import "./globals.css";

/*
  Archivo är en variabel font med breddaxel. Vi använder samma familj för
  brödtext (normal bredd) och display (expanderad, se .display i globals.css).
  Ett typsnitt = snabbare laddning och ett sammanhållet uttryck.
*/
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${config.brand.name} - ${config.brand.tagline}`,
    template: `%s - ${config.brand.name}`,
  },
  description: config.brand.story,
  openGraph: {
    type: "website",
    locale: "sv_SE",
    siteName: config.brand.name,
    title: `${config.brand.name} - ${config.brand.tagline}`,
    description: config.brand.story,
  },
  twitter: { card: "summary_large_image" },
};

/*
  Temafärgerna ur config blir CSS-variabler. Alla komponenter använder samma
  tokens, så ingen komponent behöver veta vilket läge som är aktivt.

  Mörkt läge är avstängt via config.theme.followSystemDarkMode. Med den på
  false ritas bara :root, och bakgrunden är vit för alla besökare oavsett
  vad deras system står på.
*/
const darkCss = `
@media (prefers-color-scheme: dark) {
  :root {
    --primary: ${config.theme.dark.primary};
    --accent: ${config.theme.dark.accent};
    --background: ${config.theme.dark.background};
    --pop: ${config.theme.dark.pop};
    color-scheme: dark;
  }
}`;

const themeCss = `
:root {
  --primary: ${config.theme.primary};
  --accent: ${config.theme.accent};
  --background: ${config.theme.background};
  --pop: ${config.theme.pop};
  color-scheme: light;
}${config.theme.followSystemDarkMode ? darkCss : ""}`;

/** Organisationsdata för sökmotorer. */
const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: config.brand.name,
  description: config.brand.story,
  url: siteUrl,
  logo: `${siteUrl}/brand/logo.svg`,
  email: config.brand.email,
  sameAs: [config.brand.instagram],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="sv" className={archivo.variable} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body>
        <a href="#innehall" className="skip-link label-wide rounded-full bg-primary px-5 py-3 text-surface">
          Hoppa till innehållet
        </a>

        {/* All varukorgs-state bor i React (Context) — ingen browser-lagring. */}
        <CartProvider>
          <Nav />
          <main id="innehall">{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
