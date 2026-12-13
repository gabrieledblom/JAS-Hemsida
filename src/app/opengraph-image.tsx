import { ImageResponse } from "next/og";
import { config } from "@/config";
import { Lockup } from "@/components/brand/marks";

/*
  Delningsbild (Facebook, LinkedIn, iMessage m.fl.).
  Byggs ur config och logotypen, så den uppdaterar sig själv.
*/
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${config.brand.name} - ${config.brand.tagline}`;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: config.theme.primary,
          color: config.theme.background,
          padding: 80,
        }}
      >
        <Lockup style={{ width: 760 }} />
        <div style={{ display: "flex", fontSize: 38, letterSpacing: -1 }}>
          {config.brand.tagline}
        </div>
      </div>
    ),
    size,
  );
}
