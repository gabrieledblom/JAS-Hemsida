import { config } from "@/config";
import { Sparkle } from "@/components/brand/marks";

/*
  Varumärkesband. Ren CSS-animation på transform (GPU-vänlig), stoppas av
  prefers-reduced-motion i globals.css. Max ETT band per sida.
*/
export function BrandMarquee() {
  const items = ["Fri frakt över 800 kr", config.brand.tagline, "30 dagars öppet köp", "Sytt för att hålla"];

  return (
    <div className="hairline overflow-hidden border-y bg-accent py-4" aria-hidden>
      <div className="marquee-track flex w-max">
        {/* Två identiska halvor gör loopen sömlös vid -50 %. */}
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {items.map((text, i) => (
              <span key={`${half}-${i}`} className="label-wide flex shrink-0 items-center whitespace-nowrap">
                <Sparkle className="mx-6 w-3.5 shrink-0 text-pop sm:mx-8" />
                {text}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
