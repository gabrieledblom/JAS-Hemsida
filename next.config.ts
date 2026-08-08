import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Placeholder-bilderna är lokala SVG:er, så ingen extern bildkonfiguration behövs.
  // När riktiga produktbilder hostas externt (t.ex. en CDN), lägg till domänen här:
  // images: { remotePatterns: [{ protocol: "https", hostname: "cdn.example.com" }] },
};

export default nextConfig;
