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
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { config, type Product } from "@/config";
import { formatPrice } from "@/lib/format";
import { RailDetail } from "@/components/rail/rail-detail";
import { Sparkle } from "@/components/brand/marks";

/** Galgens mått i SVG-enheter. Krokens topp vilar på stången. */
const HOOK_W = 40;
const HOOK_H = 46;

type Geometry = {
  width: number;
  height: number;
  spacing: number;
  garmentH: number;
  rodTop: number;
  baseSag: number;
  /** Galgen skalas med plaggen så den ser lika kraftig ut i alla storlekar. */
  hookScale: number;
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
    hookScale: mobile ? 0.9 : 1.25,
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
  // Hänglappen sitter löst i en tråd och släpar efter lite mer.
  const tagSwing = useSpring(swingTarget, { stiffness: 45, damping: 3.2, mass: 0.7 });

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
    const W = g.width;
    const cx = W / 2;
    const p = pos.get();
    const mobile = W < 768;
    const floor = g.height - (mobile ? 34 : 46);
    const k = mobile ? 0.85 : 1;

    // Ljuset: en mjuk spot bakom plagget som hänger framme, som i en
    // butik där bara ett plagg är upplyst.
    // Ellipsen når noll innan scenens kant, och falloffen följer en mjuk
    // kurva så inga ljusa ringar eller raka kanter syns.
    const spotY = g.rodTop + g.baseSag + g.garmentH * 0.6;
    const ry = Math.min(spotY, g.height - spotY) * 0.98;
    const rx = Math.max(g.garmentH * 1.25, W * (mobile ? 0.72 : 0.34));
    const spot = ctx.createRadialGradient(cx, spotY, 0, cx, spotY, rx);
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      const ease = 1 - t * t * (3 - 2 * t);
      spot.addColorStop(t, `rgba(255,255,255,${(0.92 * ease).toFixed(3)})`);
    }
    ctx.save();
    ctx.translate(cx, spotY);
    ctx.scale(1, ry / rx);
    ctx.translate(-cx, -spotY);
    ctx.fillStyle = spot;
    ctx.fillRect(0, spotY - rx, W, rx * 2);
    ctx.restore();

    // Golvet: ett svagt band kring skuggorna som tonar ut åt båda håll.
    const ground = ctx.createLinearGradient(0, floor - 70, 0, g.height);
    ground.addColorStop(0, "rgba(0,0,0,0)");
    ground.addColorStop(0.6, "rgba(0,0,0,0.035)");
    ground.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = ground;
    ctx.fillRect(0, floor - 70, W, g.height - floor + 70);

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

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Upphängningen: två tunna stänger ner från taket. De tonar in uppifrån
    // så det inte syns var taket slutar.
    const drops = (mobile ? [0.05, 0.95] : [0.09, 0.91]).map((f) => f * W);
    for (const x of drops) {
      const y = rodY(g, x - cx, sag);
      const fade = (rgb: string, a: number) => {
        const gr = ctx.createLinearGradient(0, 0, 0, y);
        gr.addColorStop(0, `rgba(${rgb},0)`);
        gr.addColorStop(0.55, `rgba(${rgb},${a})`);
        gr.addColorStop(1, `rgba(${rgb},${a})`);
        return gr;
      };
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, y);
      ctx.strokeStyle = fade("70,70,67", 1);
      ctx.lineWidth = 3.6 * k;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 0.6 * k, 0);
      ctx.lineTo(x - 0.6 * k, y);
      ctx.strokeStyle = fade("235,235,231", 0.9);
      ctx.lineWidth = 1 * k;
      ctx.stroke();
    }

    // Stången: ett blankt metallrör. Flera lager från mörk kant till ljus
    // mitt ger rundningen, en tunn linje överst blir högdagern.
    const path = new Path2D();
    const steps = 64;
    for (let s = 0; s <= steps; s++) {
      const x = (s / steps) * W;
      const y = rodY(g, x - cx, sag);
      if (s === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    const layers: [string, number, number][] = [
      ["#3B3B39", 8.4, 0],
      ["#5F5F5C", 6.8, -0.4],
      ["#8B8B87", 5.2, -0.9],
      ["#B7B7B3", 3.6, -1.4],
      ["#DCDCD8", 2.1, -1.9],
    ];
    layers.forEach(([color, width, dy], idx) => {
      ctx.save();
      if (idx === 0) {
        ctx.shadowColor = "rgba(0,0,0,0.24)";
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 11;
      }
      ctx.translate(0, dy * k);
      ctx.strokeStyle = color;
      ctx.lineWidth = width * k;
      ctx.stroke(path);
      ctx.restore();
    });

    // Ett ljusblänk som glider längs röret när stången rör sig.
    const gx = cx - W * 0.06 + Math.sin(p * 0.75) * W * 0.24;
    const reach = mobile ? 70 : 130;
    const glint = ctx.createLinearGradient(gx - reach, 0, gx + reach, 0);
    glint.addColorStop(0, "rgba(255,255,255,0)");
    glint.addColorStop(0.5, "rgba(255,255,255,1)");
    glint.addColorStop(1, "rgba(255,255,255,0)");
    ctx.save();
    ctx.translate(0, -2.1 * k);
    ctx.strokeStyle = glint;
    ctx.lineWidth = 2.2 * k;
    ctx.stroke(path);
    ctx.restore();

    // Fästen där taklinorna möter stången.
    for (const x of drops) {
      const y = rodY(g, x - cx, sag);
      const cw = 12 * k;
      const ch = 13 * k;
      const metal = ctx.createLinearGradient(x - cw / 2, 0, x + cw / 2, 0);
      metal.addColorStop(0, "#2F2F2D");
      metal.addColorStop(0.3, "#9A9A96");
      metal.addColorStop(0.45, "#F4F4F1");
      metal.addColorStop(0.7, "#6A6A67");
      metal.addColorStop(1, "#2F2F2D");
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.25)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = metal;
      ctx.beginPath();
      ctx.roundRect(x - cw / 2, y - ch / 2 - 1.5 * k, cw, ch, 3 * k);
      ctx.fill();
      ctx.restore();
    }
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
                  tagSwing={tagSwing}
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
                  style={{ top: geo.rodTop + geo.baseSag + HOOK_H * geo.hookScale + geo.garmentH / 2 - 22 }}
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
  tagSwing,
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
  tagSwing: MotionValue<number>;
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
    // Längre ut tonar plaggen bort, så stången känns lång utan att samma
    // plagg syns i båda kanterna.
    if (a < 1.3) return 1;
    if (a < 2.1) return 1 - (a - 1.3) * 0.8;
    return Math.max(0, 0.36 - (a - 2.1) * 0.8);
  });
  const shade = useTransform(d, (v) => `brightness(${1 - Math.min(1, Math.abs(v)) * 0.28})`);
  const zIndex = useTransform(d, (v) => 100 - Math.round(Math.abs(v) * 10));
  const rotateZ = useTransform(swing, (s) => (reduceMotion ? 0 : s));
  // Lappen hänger snett av sig själv och pendlar mer än plagget.
  const tagRotate = useTransform(tagSwing, (s) => (reduceMotion ? -4 : -4 + s * 1.6));
  const k = geo.hookScale;
  const uid = useId().replace(/:/g, "");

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
        {/* Galgen: en blank krok som vilar på stången och en svart hals
            som försvinner in bakom huvan. */}
        <svg
          width={HOOK_W * k}
          height={HOOK_H * k}
          viewBox={`0 0 ${HOOK_W} ${HOOK_H}`}
          aria-hidden
          className="block shrink-0 overflow-visible"
          style={{ marginTop: -7 * k }}
        >
          <defs>
            <linearGradient id={`${uid}-chrome`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#3A3A38" />
              <stop offset="0.35" stopColor="#A9A9A5" />
              <stop offset="0.5" stopColor="#F5F5F2" />
              <stop offset="0.68" stopColor="#7A7A76" />
              <stop offset="1" stopColor="#2E2E2C" />
            </linearGradient>
            <linearGradient id={`${uid}-neck`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#0B0B0B" />
              <stop offset="0.42" stopColor="#3C3C3A" />
              <stop offset="0.55" stopColor="#5A5A57" />
              <stop offset="1" stopColor="#0B0B0B" />
            </linearGradient>
          </defs>
          <path
            d="M20 46 V27 C20 21.5 26.4 19 28.6 14.6 C31.4 9 28.2 1.6 21.4 1.6 C15.6 1.6 12.6 5.6 12.6 10"
            fill="none"
            stroke={`url(#${uid}-chrome)`}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M19.4 44 V27 C19.4 21.3 25.6 18.7 27.8 14.4 C30.4 9.2 27.6 2.6 21.4 2.6"
            fill="none"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="0.7"
            strokeLinecap="round"
          />
          <rect x="16.4" y="26" width="7.2" height="1.6" rx="0.8" fill={`url(#${uid}-chrome)`} />
          <rect x="16.8" y="27.4" width="6.4" height="11" rx="1.4" fill={`url(#${uid}-neck)`} />
        </svg>

        <motion.div
          layoutId={`rail-garment-${slot}`}
          style={{ filter: shade, height: geo.garmentH, marginTop: -12 * k }}
          className="relative"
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

        {/* Hänglappen: hänger i en tråd från galgens hals. */}
        <motion.span
          aria-hidden
          className="pointer-events-none absolute block"
          style={{
            left: `calc(50% + ${3.2 * k}px)`,
            top: 24 * k,
            rotate: tagRotate,
            originX: 0,
            originY: 0,
          }}
        >
          <svg width={18 * k} height={30 * k} viewBox="0 0 18 30" className="block overflow-visible">
            <path d="M0.4 0.4 C3 9 9 16 12 28.6" fill="none" stroke="#8E8E8A" strokeWidth="0.7" />
          </svg>
          <span
            className="absolute flex flex-col items-center rounded-[2px] bg-[#FBFAF6] text-primary shadow-[0_4px_10px_rgba(0,0,0,0.16),0_0_0_0.5px_rgba(0,0,0,0.08)]"
            style={{
              left: 12 * k,
              top: 27 * k,
              width: 20 * k,
              height: 30 * k,
              translate: "-50% 0",
              rotate: "6deg",
              paddingTop: 3 * k,
            }}
          >
            <span
              className="block rounded-full border border-black/25 bg-accent"
              style={{ width: 3.4 * k, height: 3.4 * k }}
            />
            <Sparkle className="mt-auto mb-auto" style={{ width: 14 * k }} />
          </span>
        </motion.span>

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
