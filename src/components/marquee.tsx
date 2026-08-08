/*
  Varumärkes-marquee: märkesnamnet rullar långsamt förbi i stor display-stil.
  Ren CSS-animation (transform, GPU-vänlig) — stannar helt för användare
  med prefers-reduced-motion. Max EN marquee per sida.
*/

import { config } from "@/config";

export function BrandMarquee() {
  // Namnet upprepas så att bandet alltid är bredare än viewporten;
  // två identiska halvor gör loopen sömlös (-50% translation).
  const items = Array.from({ length: 6 }, () => config.brand.name);

  return (
    <div className="hairline overflow-hidden border-y py-6" aria-hidden>
      <div className="marquee-track flex w-max gap-10">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center gap-10">
            {items.map((name, i) => (
              <span key={i} className="display whitespace-nowrap text-4xl opacity-15 sm:text-5xl">
                {name}
              </span>
            ))}
          </div>
        ))}
      </div>

      {/* Animationen definieras lokalt så komponenten är självbärande. */}
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          .marquee-track { animation: brand-marquee 30s linear infinite; }
        }
        @keyframes brand-marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(calc(-50% - 1.25rem)); }
        }
      `}</style>
    </div>
  );
}
