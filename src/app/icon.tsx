import { ImageResponse } from "next/og";
import { config } from "@/config";
import { Sparkle } from "@/components/brand/marks";

/*
  Favicon: varumärkets stjärna i bakgrundsfärgen på mörk platta.
  Genereras ur config, så den följer med om temat ändras.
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
        }}
      >
        <Sparkle style={{ width: 24, height: 24 }} />
      </div>
    ),
    size,
  );
}
