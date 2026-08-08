import { ImageResponse } from "next/og";
import { config } from "@/config";

/*
  Favicon genereras från config: varumärkets initial på temats huvudfärg.
  Byts automatiskt när brand.name/theme ändras — ingen bildfil behövs.
*/

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: config.theme.primary,
          color: config.theme.background,
          borderRadius: 7,
          fontSize: 19,
          fontWeight: 700,
          fontFamily: "sans-serif",
        }}
      >
        {config.brand.name.trim().charAt(0).toUpperCase()}
      </div>
    ),
    size,
  );
}
