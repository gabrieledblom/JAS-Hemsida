import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import type { CSSProperties, ReactNode } from "react";
import { config } from "@/config";
import { CartProvider } from "@/components/cart-context";
import { Nav } from "@/components/nav";
import { CartDrawer } from "@/components/cart-drawer";
import { Footer } from "@/components/footer";
import "./globals.css";

/*
  Archivo är en variabel font med bredd-axel — vi använder den både för
  brödtext (normal bredd) och display-rubriker (expanderad, se .display i
  globals.css). En enda font = snabb laddning och sammanhållet uttryck.
*/
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${config.brand.name} - ${config.brand.tagline}`,
    template: `%s - ${config.brand.name}`,
  },
  description: config.brand.tagline,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  // Temafärgerna från config.ts blir CSS-variabler på <html>.
  // Allt färgbruk i sajten utgår från dessa tre variabler.
  const themeVars = {
    "--primary": config.theme.primary,
    "--accent": config.theme.accent,
    "--background": config.theme.background,
  } as CSSProperties;

  return (
    <html lang="sv" style={themeVars} className={archivo.variable}>
      <body>
        {/* All varukorgs-state bor i React (Context) — ingen browser-lagring. */}
        <CartProvider>
          <Nav />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
