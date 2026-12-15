"use client";

/*
  Klädstången.

  Plaggen hänger på en böjd stång. Plagget i mitten är vänt mot besökaren,
  grannarna är vridna i profil. Man bläddrar med pilarna, piltangenterna
  eller genom att svepa, och trycker på plagget i mitten för att öppna
  köppanelen.

  Uppdelning:
    · `pos` är en kontinuerlig position längs stången (0, 1, 2 ...). Allt
      annat räknas fram ur den: varje plaggs x, vridning, höjd på stången
      och skuggan på golvet. Ingen React-state per bildruta.
    · Stången och golvskuggorna ritas i en <canvas>. Stången sviktar när
      plaggen glider (hastigheten går genom en fjäder med låg dämpning,
      så den gungar efter en stund innan den lägger sig).
    · Plaggen är vanliga DOM-element med 3D-transform, så de går att
      klicka på, läsas av skärmläsare och laddas via next/image.

  Plaggen hämtas ur config.products (fältet railImages). Är sortimentet
  litet hängs det upp två gånger så stången aldrig ser tom ut.
*/

import Image from "next/image";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { config, type Product } from "@/config";
import { formatPrice } from "@/lib/format";
import { RailDetail } from "@/components/rail/rail-detail";

/** Krokens höjd i px. Krokens spets ligger på stången. */
const HOOK_H = 34;

type Geometry = {
  width: number;
  height: number;
  spacing: number;
  garmentH: number;
  rodTop: number;
  baseSag: number;
};

function geometryFor(width: number): Geometry {
  const mobile = width < 768;
  return {
    width,
    height: mobile ? 470 : 660,
    spacing: mobile ? Math.max(130, width * 0.38) : Math.min(340, Math.max(240, width * 0.22)),
    garmentH: mobile ? 245 : 390,
    rodTop: mobile ? 44 : 56,
    baseSag: mobile ? 16 : 30,
  };
}

/** Avstånd från plagg i till positionen p, inom (-n/2, n/2]. */
function wrapDelta(i: number, p: number, n: number) {
  let d = (i - p) % n;
  if (d > n / 2) d -= n;
  if (d <= -n / 2) d += n;
  return d;
}

/** Stångens höjd vid x (px från mitten): högst i kanterna, lägst i mitten. */
function rodY(g: Geometry, xFromCenter: number, sag: number) {
  const half = g.width / 2 || 1;
  const t = Math.min(1, Math.abs(xFromCenter) / half);
  return g.rodTop + sag * (1 - t * t);
}

export function ClothingRail() {
  const reduceMotion = useReducedMotion();
  const products = config.products;
  const n = products.length;

  // Hängs upp flera gånger tills stången har minst 7 platser.
  const repeat = Math.max(1, Math.ceil(7 / n));
  const slots = useMemo(
    () => Array.from({ length: n * repeat }, (_, i) => ({ slot: i, product: products[i % n] })),
    [n, repeat, products],
  );
  const total = slots.length;

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [geo, setGeo] = useState<Geometry>(() => geometryFor(390));

  const pos = useMotionValue(0);
  const velocity = useVelocity(pos);
  // Stångens svikt: hastigheten blir extra nedböjning, via en fjäder som
  // gungar några gånger efter att plaggen stannat.
  const sagTarget = useTransform(velocity, (v) => Math.min(18, Math.abs(v) * 4.5));
  const sagSpring = useSpring(sagTarget, { stiffness: 140, damping: 7, mass: 0.6 });
  // Plaggen pendlar åt motsatt håll mot rörelsen och svänger tillbaka.
  const swingTarget = useTransform(velocity, (v) => Math.max(-9, Math.min(9, -v * 3.2)));
  const swing = useSpring(swingTarget, { stiffness: 90, damping: 6, mass: 0.8 });

  const [active, setActive] = useState(0);
  const [openSlot, setOpenSlot] = useState<number | null>(null);
  const activeProduct = products[((active % n) + n) % n];

  useMotionValueEvent(pos, "change", (p) => {
    const a = (((Math.round(p) % total) + total) % total);
    setActive((prev) => (prev === a ? prev : a));
  });

  // ── Mått ──────────────────────────────────────────────────────────
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setGeo(geometryFor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
    // Scenen monteras om när panelen stängs, då behövs en ny observatör.
  }, [openSlot]);

  // ── Canvas: stång och golvskuggor ─────────────────────────────────
  const geoRef = useRef(geo);
  geoRef.current = geo;
  const openRef = useRef(openSlot);
  openRef.current = openSlot;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = geoRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(g.width * dpr);
    const h = Math.round(g.height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, g.width, g.height);

    const sag = g.baseSag + (reduceMotion ? 0 : sagSpring.get());
    const cx = g.width / 2;
    const p = pos.get();
    const floor = g.height - (g.width < 768 ? 34 : 46);

    // Golvskuggor: bredast under plagget som är vänt framåt.
    for (let i = 0; i < total; i++) {
      const d = wrapDelta(i, p, total);
      if (Math.abs(d) > 2.6) continue;
      const turn = Math.cos(Math.min(1, Math.abs(d)) * 1.25);
      const rw = g.garmentH * (0.22 + 0.5 * turn);
      const alpha = 0.16 * Math.max(0, 1 - Math.max(0, Math.abs(d) - 1.6));
      const x = cx + d * g.spacing;
      const grad = ctx.createRadialGradient(x, floor, 0, x, floor, rw);
      grad.addColorStop(0, `rgba(0,0,0,${alpha})`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.translate(x, floor);
      ctx.scale(1, 0.12);
      ctx.translate(-x, -floor);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, floor, rw, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Stången: en mörk bas, en mellanton och en tunn högdager ovanpå,
    // med en mjuk skugga under. Ritas som en kurva genom 48 punkter.
    const path = new Path2D();
    const steps = 48;
    for (let s = 0; s <= steps; s++) {
      const x = (s / steps) * g.width;
      const y = rodY(g, x - cx, sag);
      if (s === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.22)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 10;
    ctx.strokeStyle = "#5E5E5B";
    ctx.lineWidth = 7;
    ctx.stroke(path);
    ctx.restore();
    ctx.strokeStyle = "#A6A6A2";
    ctx.lineWidth = 4.5;
    ctx.save();
    ctx.translate(0, -0.8);
    ctx.stroke(path);
    ctx.strokeStyle = "rgba(255,255,255,0.9)";
    ctx.lineWidth = 1.4;
    ctx.translate(0, -1.2);
    ctx.stroke(path);
    ctx.restore();
  }, [pos, reduceMotion, sagSpring, total]);

  // Rita om när något som påverkar bilden ändras, högst en gång per bildruta.
  const frame = useRef(0);
  const schedule = useCallback(() => {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      draw();
    });
  }, [draw]);
  useMotionValueEvent(pos, "change", schedule);
  useMotionValueEvent(sagSpring, "change", schedule);
  useEffect(() => {
    schedule();
    return () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [geo, schedule, openSlot]);

  // ── Navigering ────────────────────────────────────────────────────
  const goTo = useCallback(
    (target: number) => {
      if (reduceMotion) {
        pos.set(target);
        return;
      }
      animate(pos, target, { type: "spring", stiffness: 120, damping: 20, mass: 1 });
    },
    [pos, reduceMotion],
  );
  const step = useCallback((dir: 1 | -1) => goTo(Math.round(pos.get()) + dir), [goTo, pos]);

  /** Gå till en plats på kortaste vägen runt stången. */
  const goToSlot = useCallback(
    (slot: number) => goTo(pos.get() + wrapDelta(slot, pos.get(), total)),
    [goTo, pos, total],
  );

  // Svep: pekaren drar stången, vid släpp landar den på närmaste plagg
  // med lite fart kvar. touch-action: pan-y låter sidan scrolla vertikalt.
  const drag = useRef<{ x: number; p: number; t: number; moved: boolean; lastX: number; lastT: number } | null>(null);
  const suppressClick = useRef(false);

  function onPointerDown(e: React.PointerEvent) {
    if (openSlot !== null || e.button !== 0) return;
    pos.stop();
    const now = performance.now();
    drag.current = { x: e.clientX, p: pos.get(), t: now, moved: false, lastX: e.clientX, lastT: now };
  }
  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (d.moved) {
      pos.set(d.p - dx / geo.spacing);
      d.lastX = e.clientX;
      d.lastT = performance.now();
    }
  }
  function onPointerUp(e: React.PointerEvent) {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.moved) return;
    suppressClick.current = true;
    requestAnimationFrame(() => (suppressClick.current = false));
    const dt = Math.max(16, performance.now() - d.lastT);
    const vx = (e.clientX - d.lastX) / dt; // px per ms
    const fling = -(vx * 220) / geo.spacing;
    goTo(Math.round(pos.get() + Math.max(-2, Math.min(2, fling))));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (openSlot !== null) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  }

  // Stången monteras om när panelen stängs, så fokus lämnas tillbaka till
  // plagget som hänger framme på den nya stången.
  const restoreFocus = useRef(false);
  useEffect(() => {
    if (openSlot !== null || !restoreFocus.current) return;
    restoreFocus.current = false;
    const id = requestAnimationFrame(() =>
      stageRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus(),
    );
    return () => cancelAnimationFrame(id);
  }, [openSlot]);

  function onGarmentClick(slot: number, isCenter: boolean) {
    if (suppressClick.current) return;
    if (isCenter) {
      setOpenSlot(slot);
    } else {
      goToSlot(slot);
    }
  }

  const closeDetail = useCallback(() => {
    restoreFocus.current = true;
    setOpenSlot(null);
  }, []);

  const openProduct = openSlot === null ? null : slots[openSlot].product;
  const shownIndex = ((active % n) + n) % n;

  return (
    <section aria-labelledby="stangen-rubrik" className="bg-accent">
      <div className="mx-auto max-w-[1400px] px-4 pt-16 sm:px-8 md:pt-24">
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 id="stangen-rubrik" className="display text-[clamp(1.9rem,6vw,3rem)]">
              På stången
            </h2>
            <p className="mt-3 max-w-[40ch] text-sm leading-relaxed opacity-70">
              Svep mellan plaggen och tryck på det som hänger framme för att se det närmare.
            </p>
          </div>
          <p className="label-wide shrink-0 tabular-nums opacity-70" aria-hidden>
            {String(shownIndex + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </p>
        </div>
      </div>

      {/* Skärmläsare får veta vilket plagg som hänger framme. */}
      <p className="sr-only" aria-live="polite">
        {`${activeProduct.name}, ${formatPrice(activeProduct.price)}. Plagg ${shownIndex + 1} av ${n}.`}
      </p>

      <div className="relative mx-auto max-w-[1600px]">
        <AnimatePresence mode="popLayout" initial={false}>
          {openProduct === null ? (
            <motion.div
              key="stage"
              ref={stageRef}
              role="group"
              aria-roledescription="karusell"
              aria-label="Plaggen på stången"
              tabIndex={0}
              onKeyDown={onKeyDown}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={() => (drag.current = null)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
              className="relative select-none overflow-hidden outline-none [touch-action:pan-y] focus-visible:ring-2 focus-visible:ring-primary"
              style={{ height: geo.height, perspective: 1400 }}
            >
              <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />

              {slots.map(({ slot, product }) => (
                <RailGarment
                  key={slot}
                  slot={slot}
                  product={product}
                  total={total}
                  geo={geo}
                  pos={pos}
                  sag={sagSpring}
                  swing={swing}
                  reduceMotion={Boolean(reduceMotion)}
                  isCenter={slot === active}
                  onActivate={onGarmentClick}
                />
              ))}

              {/* Pilarna sitter i kanterna, i höjd med plaggen. */}
              {([-1, 1] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => step(dir)}
                  aria-label={dir < 0 ? "Föregående plagg" : "Nästa plagg"}
                  className={`absolute z-[200] flex h-11 w-11 items-center justify-center rounded-full border border-primary/15 bg-surface/85 backdrop-blur transition-colors hover:bg-surface ${
                    dir < 0 ? "left-3 md:left-8" : "right-3 md:right-8"
                  }`}
                  style={{ top: geo.rodTop + geo.baseSag + HOOK_H + geo.garmentH / 2 - 22 }}
                >
                  {dir < 0 ? <ArrowLeft size={16} aria-hidden /> : <ArrowRight size={16} aria-hidden />}
                </button>
              ))}
            </motion.div>
          ) : (
            <RailDetail
              key="detail"
              product={openProduct}
              layoutId={`rail-garment-${openSlot}`}
              index={products.indexOf(openProduct)}
              count={n}
              onClose={closeDetail}
            />
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ── Ett plagg på stången ─────────────────────────────────────────── */

function RailGarment({
  slot,
  product,
  total,
  geo,
  pos,
  sag,
  swing,
  reduceMotion,
  isCenter,
  onActivate,
}: {
  slot: number;
  product: Product;
  total: number;
  geo: Geometry;
  pos: MotionValue<number>;
  sag: MotionValue<number>;
  swing: MotionValue<number>;
  reduceMotion: boolean;
  isCenter: boolean;
  onActivate: (slot: number, isCenter: boolean) => void;
}) {
  const d = useTransform(pos, (p) => wrapDelta(slot, p, total));
  const x = useTransform(d, (v) => v * geo.spacing);
  const y = useTransform([d, sag], ([v, s]: number[]) =>
    rodY(geo, v * geo.spacing, geo.baseSag + (reduceMotion ? 0 : s)),
  );
  // Grannarna står i profil, vridna bort från mitten.
  const rotateY = useTransform(d, (v) => -Math.sign(v) * Math.min(1, Math.abs(v)) * 70);
  const scale = useTransform(d, (v) => 1 - Math.min(1, Math.abs(v)) * 0.1);
  const opacity = useTransform(d, (v) => {
    const a = Math.abs(v);
    return a < 2.1 ? 1 : Math.max(0, 1 - (a - 2.1) / 0.45);
  });
  const shade = useTransform(d, (v) => `brightness(${1 - Math.min(1, Math.abs(v)) * 0.28})`);
  const zIndex = useTransform(d, (v) => 100 - Math.round(Math.abs(v) * 10));
  const rotateZ = useTransform(swing, (s) => (reduceMotion ? 0 : s));

  const src = product.railImages?.[0] ?? product.images[0];

  return (
    <motion.div
      className="absolute left-1/2 top-0 w-0"
      style={{ x, y, rotateY, rotateZ, scale, opacity, zIndex, originX: 0, originY: 0 }}
    >
      <button
        type="button"
        tabIndex={isCenter ? 0 : -1}
        aria-hidden={isCenter ? undefined : true}
        onClick={() => onActivate(slot, isCenter)}
        className="group absolute left-0 top-0 flex -translate-x-1/2 cursor-pointer flex-col items-center outline-none"
      >
        {/* Galgkroken: spetsen vilar på stången. */}
        <svg width="26" height={HOOK_H} viewBox="0 0 26 34" aria-hidden className="-mt-1.5 overflow-visible">
          <path
            d="M13 34 V18 C13 13 18 11 20 8 C22.5 4.5 20 0.8 15.5 0.8 C11.8 0.8 9.6 3.2 9.6 6"
            fill="none"
            stroke="#7C7C79"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
        <motion.div
          layoutId={`rail-garment-${slot}`}
          style={{ filter: shade, height: geo.garmentH }}
          className="relative -mt-1"
        >
          <Image
            src={src}
            alt=""
            width={1200}
            height={800}
            sizes="(max-width: 768px) 90vw, 620px"
            draggable={false}
            className="h-full w-auto max-w-none object-contain drop-shadow-[0_18px_22px_rgba(0,0,0,0.18)] transition-transform duration-500 group-hover:scale-[1.02] group-focus-visible:scale-[1.02]"
          />
        </motion.div>
        {isCenter && (
          <span className="mt-4 flex flex-col items-center gap-1 text-center">
            <span className="text-sm font-semibold">{product.name}</span>
            <span className="text-xs tabular-nums opacity-70">{formatPrice(product.price)}</span>
            <span className="label-wide mt-2 border-b border-primary/40 pb-1 transition-colors group-hover:border-primary">
              Visa plagget
            </span>
          </span>
        )}
      </button>
    </motion.div>
  );
}
