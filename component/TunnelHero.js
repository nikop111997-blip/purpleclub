"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CITIES, FORM_URL } from "@/app/data/cities";

/* ------------------------------------------------------------------ */
/*  1. CONTENT: one image (right wall) + one card (left wall) per city */
/*     Edit cities, dates and card text in /data/cities.js             */
/* ------------------------------------------------------------------ */
const ITEMS = CITIES.flatMap((c) => [
  { kind: "image", side: 1, slug: c.slug, title: c.name, meta: `Launch on ${c.date}`, src: c.image },
  { kind: "card", side: -1, slug: c.slug, title: c.name, date: c.date, body: c.cardText },
]);

const GATE_IMAGE = "https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=max&w=2400&q=90"; // seen through the gate, then fills the screen

/* ------------------------------------------------------------------ */
/*  2. TUNNEL GEOMETRY (px in 3D space)                                */
/* ------------------------------------------------------------------ */
const P = 1200; // CSS perspective
const FOCUS = 700; // distance from camera where an item is sharp
const GAP = 650; // spacing between items along the tunnel
const SPAN = 2400; // distance over which blur / tilt ramp in
const WALL = 1400; // half width of tunnel
const HALL = 650; // half height of tunnel
const GATE_W = 640;
const GATE_H = 800;
const GATE_B = 28; // doorway frame thickness
const N = ITEMS.length;
const L = FOCUS + N * GAP + 400; // gate position

/* ------------------------------------------------------------------ */
/*  3. SCROLL PACING: the camera slows to a near-stop at every item    */
/* ------------------------------------------------------------------ */
const SEG_VH = 120; // screens of scrolling per item (raise = slower)
const FINAL_W = 1.7; // gate fly-through length, in item-segments
const WEIGHTS = [...Array(N - 1).fill(1), FINAL_W];
const TOTAL = WEIGHTS.reduce((a, b) => a + b, 0);
const SECTION_HEIGHT = `${100 + SEG_VH * TOTAL}svh`;

const PURPLE = "#6b3fa0";
const GATE_CY = HALL - GATE_H / 2 + GATE_B / 2; // vertical centre of the gate image

const BG_WALL = `linear-gradient(to bottom, rgba(8,3,16,.55) 0%, rgba(8,3,16,0) 24%, rgba(8,3,16,0) 70%, rgba(8,3,16,.6) 100%), linear-gradient(to right, rgba(8,3,16,.8) 0%, rgba(8,3,16,.32) 65%, rgba(255,240,255,.08) 100%), ${PURPLE}`;
const BG_CEIL = `linear-gradient(to bottom, rgba(255,240,255,.1) 0%, rgba(8,3,16,.35) 40%, rgba(8,3,16,.8) 100%), ${PURPLE}`;
const BG_BACK = `radial-gradient(ellipse at 50% 75%, rgba(255,245,255,.2) 0%, transparent 62%), linear-gradient(to bottom, rgba(8,3,16,.45), rgba(8,3,16,0) 30%), ${PURPLE}`;

const TILE = 275;
const FLOOR_STYLE = {
  backgroundImage: [
    "linear-gradient(rgba(255,255,255,.10) 2px, transparent 2px)",
    "linear-gradient(90deg, rgba(255,255,255,.10) 2px, transparent 2px)",
    "conic-gradient(rgba(255,255,255,.05) 25%, transparent 0 50%, rgba(255,255,255,.05) 0 75%, transparent 0)",
    "linear-gradient(to bottom, #2b1a45 0%, #150c24 45%, #07040c 100%)",
  ].join(","),
  backgroundSize: `${TILE}px ${TILE}px, ${TILE}px ${TILE}px, ${TILE * 2}px ${TILE * 2}px, 100% 100%`,
  backgroundPosition: "center top, center top, center top, 0 0",
};

// a flat plane lying on the floor. length runs from the gate (far) toward the camera
const floorPlane = (w, len, cx, lift) => ({
  width: w,
  height: len,
  marginLeft: -w / 2,
  marginTop: -len / 2,
  transform: `translate3d(${cx}px,${HALL - lift}px,${-L + len / 2}px) rotateX(90deg)`,
});

const LINK =
  "border-b border-[rgba(241,235,227,0.3)] pb-1 hover:border-[#f1ebe3] focus-visible:border-[#f1ebe3] focus-visible:outline-none";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => t * t * (3 - 2 * t);
const holdEase = (t, h0, h1) => ease(clamp((t - h0) / (1 - h0 - h1)));

function ItemFace({ it, onRatio }) {
  if (it.kind === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={it.src}
        alt={onRatio ? it.title : ""}
        draggable={false}
        decoding="async"
        onLoad={onRatio ? (e) => onRatio(it.slug, e.currentTarget.naturalWidth / e.currentTarget.naturalHeight) : undefined}
        className="block h-full w-full select-none object-cover rounded-2xl"
      />
    );
  }
  return (
    <div className="flex h-full w-full flex-col rounded-2xl justify-between bg-[#f1e9fb] p-[8%] text-[#2a1745]">
      <div>
        <h3 className="m-0 font-medium leading-none tracking-[-0.03em]" style={{ fontSize: "calc(var(--iw) * 0.11)" }}>
          {it.title}
        </h3>
        <p className="m-0 mt-[5%] font-medium text-[#6b3fa0]" style={{ fontSize: "calc(var(--iw) * 0.062)" }}>
          Launch on {it.date}
        </p>
      </div>
      <div>
        <p className="m-0 leading-[1.4]" style={{ fontSize: "calc(var(--iw) * 0.05)" }}>
          {it.body}
        </p>
        <span className="mt-[6%] inline-block border-b border-[#2a1745] pb-0.5 font-medium" style={{ fontSize: "calc(var(--iw) * 0.045)" }}>
          See city details
        </span>
      </div>
    </div>
  );
}

export default function TunnelHero() {
  const wrapRef = useRef(null);
  const stickyRef = useRef(null);
  const stageRef = useRef(null);
  const sceneRef = useRef(null);
  const introRef = useRef(null);
  const hintRef = useRef(null);
  const shadeRef = useRef(null);
  const finalTextRef = useRef(null);
  const itemRefs = useRef([]);
  const capRefs = useRef([]);
  const dimRefs = useRef([]);
  const softRefs = useRef([]);
  const [formOpen, setFormOpen] = useState(false);
  const gateHiRef = useRef(null);
  // each image keeps its own aspect ratio, so nothing is cropped
  const [ratios, setRatios] = useState({});
  const onRatio = useCallback((slug, r) => {
    if (r > 0) setRatios((prev) => (prev[slug] === r ? prev : { ...prev, [slug]: r }));
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const sticky = stickyRef.current;
    const stage = stageRef.current;
    const scene = sceneRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let vw = stage.clientWidth;
    let vh = stage.clientHeight;
    let lat = 800;
    let camMax = L;
    let mobile = false;
    let cur = 0;
    let lastRendered = -1;
    let raf = 0;
    let last = performance.now();
    let iwPx = 520;

    const measure = () => {
      vw = stage.clientWidth;
      vh = stage.clientHeight;
      mobile = vw < 768;
      const sF = P / (P + FOCUS);
      const iw = Math.min(520, (vw * (mobile ? 0.72 : 0.55)) / sF);
      iwPx = iw;
      stage.style.setProperty("--iw", `${iw}px`);
      stage.style.setProperty("--ih", `${iw * 1.22}px`);
      lat = Math.min((vw * (mobile ? 0.15 : 0.28)) / sF, WALL - 150);
      // scale at which the gate image fully covers the viewport -> camera flies through the gate
      const sEnd = Math.max(vw / (GATE_W - 2 * GATE_B), vh / (GATE_H - GATE_B)) * 1.03;
      camMax = L - (P / sEnd - P);
      lastRendered = -1;
    };

    // scroll progress -> camera distance, with a hold (near-stop) at each item
    const mapCam = (p) => {
      let x = p * TOTAL;
      for (let j = 0; j < N; j++) {
        const w = WEIGHTS[j];
        if (x <= w || j === N - 1) {
          const t = clamp(x / w);
          const a = j * GAP;
          if (j === N - 1) {
            const e = holdEase(t, 0.1, 0);
            return { cam: a + (camMax - a) * e, g: e };
          }
          return { cam: a + GAP * holdEase(t, 0.08, 0.08), g: 0 };
        }
        x -= w;
      }
      return { cam: camMax, g: 1 };
    };

    const render = (p) => {
      const { cam, g } = mapCam(p);
      const k = ease(clamp((g - 0.35) / 0.6));
      scene.style.transform = `translate3d(0,${-k * GATE_CY}px,${cam}px)`;

      ITEMS.forEach((it, i) => {
        const el = itemRefs.current[i];
        if (!el) return;
        const z = FOCUS + i * GAP;
        const d = z - cam; // distance in front of camera
        const t = clamp((d - FOCUS) / SPAN); // 0 = in focus, 1 = far away
        const u = clamp((FOCUS - d) / 650); // 0 = in focus, 1 = passed the camera

        if (u >= 1) {
          el.style.visibility = "hidden";
          el.style.pointerEvents = "none";
          return;
        }
        el.style.visibility = "visible";
        el.style.pointerEvents = t < 0.12 && u < 0.35 ? "auto" : "none";

        const rotDeg = it.side * (ease(t) * 72 + u * 35);
        // keep the whole item inside the wall so it is never sliced by it
        const maxX = WALL - 14 - (iwPx / 2) * Math.cos((Math.abs(rotDeg) * Math.PI) / 180);
        const x = it.side * Math.min(lat + (WALL - 20 - lat) * ease(t) + u * u * 1000, maxX);
        el.style.transform = `translate3d(${x.toFixed(1)}px,-20px,${-z}px) rotateY(${rotDeg.toFixed(2)}deg)`;
        el.style.opacity = ((1 - u) * (1 - t * 0.25)).toFixed(3);

        // "out of focus" = cross-fade to a pre-blurred copy. Only opacity changes per frame (no re-painting)
        const soft = softRefs.current[i];
        if (soft) soft.style.opacity = ease(clamp(t * 2.4 + u * 1.6)).toFixed(3);
        const dim = dimRefs.current[i];
        if (dim) dim.style.opacity = (t * 0.55).toFixed(3);
        const cap = capRefs.current[i];
        if (cap) cap.style.opacity = String(1 - clamp(Math.abs(d - FOCUS) / 420));
      });

      // intro copy
      const introO = 1 - clamp(cam / (GAP * 0.3));
      if (introRef.current) {
        introRef.current.style.opacity = String(introO);
        introRef.current.style.transform = `translate3d(${-(1 - introO) * 60}px,0,0)`;
        introRef.current.style.pointerEvents = introO < 0.2 ? "none" : "auto";
      }
      if (hintRef.current) hintRef.current.style.opacity = String(1 - clamp(cam / (GAP * 0.08)));

      // fly-through: draw the gate view as a flat, full-resolution layer on the exact same rect
      const hi = gateHiRef.current;
      if (hi) {
        if (g > 0) {
          const sg = P / (P + (L - 2 - cam));
          const w = (GATE_W - 2 * GATE_B) * sg;
          const h = (GATE_H - GATE_B) * sg;
          const cy = vh / 2 + GATE_CY * (1 - k) * sg;
          hi.style.visibility = "visible";
          hi.style.left = `${(vw / 2 - w / 2).toFixed(2)}px`;
          hi.style.top = `${(cy - h / 2).toFixed(2)}px`;
          hi.style.width = `${w.toFixed(2)}px`;
          hi.style.height = `${h.toFixed(2)}px`;
        } else {
          hi.style.visibility = "hidden";
        }
      }

      // final copy appears once the gate image fills the screen
      const o = clamp((g - 0.88) / 0.12);
      if (shadeRef.current) shadeRef.current.style.opacity = String(o);
      if (finalTextRef.current) {
        finalTextRef.current.style.opacity = String(o);
        finalTextRef.current.style.transform = `translate3d(0,${(1 - o) * 28}px,0)`;
        finalTextRef.current.style.pointerEvents = o > 0.8 ? "auto" : "none";
      }
    };

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const max = Math.max(1, wrap.offsetHeight - vh);
      const target = clamp(-wrap.getBoundingClientRect().top / max);
      // frame-rate independent smoothing (same feel at 60 / 90 / 120 Hz)
      cur = reduce ? target : cur + (target - cur) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - cur) < 0.00003) cur = target;
      if (cur !== lastRendered) {
        lastRendered = cur;
        render(cur);
      }
      raf = requestAnimationFrame(loop);
    };

    measure();
    window.addEventListener("resize", measure);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, []);

  // form modal: close on Esc, lock page scroll while open
  useEffect(() => {
    if (!formOpen) return;
    const onKey = (e) => e.key === "Escape" && setFormOpen(false);
    window.addEventListener("keydown", onKey);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
  }, [formOpen]);

  return (
    <>
      <section ref={wrapRef} className="relative bg-[#6b3fa0]" style={{ height: SECTION_HEIGHT }} aria-label="Purple Club city launches">
        <div ref={stickyRef} className="sticky top-0 h-[100svh] overflow-hidden">
          <div ref={stageRef} className="absolute inset-0 [perspective-origin:50%_50%] bg-[#1a0f2a]" style={{ perspective: P }}>
            {/* 3D scene: translated along Z by scroll */}
            <div ref={sceneRef} className="absolute left-1/2 top-1/2 h-0 w-0 [transform-style:preserve-3d]">
              {/* floor */}
              <div
                className="absolute left-0 top-0 will-change-transform"
                style={{
                  ...FLOOR_STYLE,
                  width: WALL * 2,
                  height: L,
                  marginLeft: -WALL,
                  marginTop: -L / 2,
                  transform: `translate3d(0,${HALL}px,${-L / 2}px) rotateX(90deg)`,
                }}
              />
              {/* ceiling */}
              <div
                className="absolute left-0 top-0 will-change-transform"
                style={{
                  background: BG_CEIL,
                  width: WALL * 2,
                  height: L,
                  marginLeft: -WALL,
                  marginTop: -L / 2,
                  transform: `translate3d(0,${-HALL}px,${-L / 2}px) rotateX(90deg)`,
                }}
              />
              {/* side walls */}
              {[-1, 1].map((side) => (
                <div
                  key={side}
                  className="absolute left-0 top-0 will-change-transform"
                  style={{
                    background: BG_WALL,
                    width: L,
                    height: HALL * 2,
                    marginLeft: -L / 2,
                    marginTop: -HALL,
                    transform: `translate3d(${side * WALL}px,0,${-L / 2}px) rotateY(90deg)`,
                  }}
                />
              ))}
              {/* back wall */}
              <div
                className="absolute left-0 top-0 will-change-transform"
                style={{
                  background: BG_BACK,
                  width: WALL * 2,
                  height: HALL * 2,
                  marginLeft: -WALL,
                  marginTop: -HALL,
                  transform: `translate3d(0,0,${-L}px)`,
                }}
              />

              {/* ---- light and shadow on the floor (gradients + masks only: no blur filters, so it stays smooth on phones) ---- */}
              <div
                className="pointer-events-none absolute left-0 top-0 [mask-image:linear-gradient(to_right,black_0%,black_26%,transparent_38%,transparent_62%,black_74%,black_100%)]"
                style={{
                  ...floorPlane(WALL * 2, 220, 0, 3),
                  background: "linear-gradient(to bottom, rgba(4,1,10,.75), rgba(4,1,10,0))",
                }}
              />
              <div
                className="pointer-events-none absolute left-0 top-0"
                style={{
                  ...floorPlane(1500, 1900, 0, 2),
                  background: [
                    "radial-gradient(ellipse 22% 38% at 50% 0%, rgba(255,252,240,.85) 0%, rgba(255,250,235,.45) 50%, transparent 100%)",
                    "radial-gradient(ellipse 42% 62% at 50% 0%, rgba(255,246,225,.5) 0%, rgba(255,246,225,.18) 55%, transparent 100%)",
                  ].join(","),
                }}
              />
              {[-1, 1].map((side) => (
                <div
                  key={side}
                  className="pointer-events-none absolute left-0 top-0 [mask-image:linear-gradient(to_right,transparent,black_35%,black_65%,transparent)]"
                  style={{
                    ...floorPlane(GATE_B + 40, 600, side * (GATE_W / 2 - GATE_B / 2), 4),
                    background: "linear-gradient(to bottom, rgba(10,4,20,.5), rgba(10,4,20,0))",
                  }}
                />
              ))}
              <div
                className="pointer-events-none absolute left-0 top-0 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
                style={{
                  ...floorPlane(GATE_W + 40, 40, 0, 5),
                  background: "linear-gradient(to bottom, rgba(8,3,16,.8), rgba(8,3,16,0))",
                }}
              />

              {/* gate: a doorway standing on the floor. All shading lives on the frame faces only */}
              <div
                className="absolute left-0 top-0"
                style={{
                  width: GATE_W,
                  height: GATE_H,
                  marginLeft: -GATE_W / 2,
                  marginTop: HALL - GATE_H,
                  transform: `translate3d(0,0,${-L + 2}px)`,
                }}
              >
                <div
                  className="absolute bg-cover bg-center"
                  style={{ left: GATE_B, right: GATE_B, top: GATE_B, bottom: 0, backgroundImage: `url(${GATE_IMAGE})` }}
                />
                <div
                  className="absolute left-0 top-0 w-full"
                  style={{
                    height: GATE_B,
                    clipPath: `polygon(0 0, 100% 0, calc(100% - ${GATE_B}px) 100%, ${GATE_B}px 100%)`,
                    background: "linear-gradient(to bottom, #f2f1ed 0%, #d6d4ce 55%, #9f9c95 100%)",
                  }}
                />
                <div
                  className="absolute left-0 top-0 h-full"
                  style={{
                    width: GATE_B,
                    clipPath: `polygon(0 0, 100% ${GATE_B}px, 100% 100%, 0 100%)`,
                    background: "linear-gradient(to right, #eceae5 0%, #cfcdc7 55%, #98958e 100%)",
                  }}
                />
                <div
                  className="absolute right-0 top-0 h-full"
                  style={{
                    width: GATE_B,
                    clipPath: `polygon(0 ${GATE_B}px, 100% 0, 100% 100%, 0 100%)`,
                    background: "linear-gradient(to left, #eceae5 0%, #cfcdc7 55%, #98958e 100%)",
                  }}
                />
              </div>

              {/* items on the walls: every image and card links to its city page */}
              {ITEMS.map((it, i) => (
                <div
                  key={`${it.slug}-${it.kind}`}
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  className="absolute left-0 top-0 ml-[calc(var(--iw)/-2)] w-[var(--iw)]"
                  style={(() => {
                    const ratio = it.kind === "image" ? clamp(ratios[it.slug] ?? 1 / 1.22, 0.5, 1.8) : 1 / 1.22;
                    return { height: `calc(var(--iw) / ${ratio})`, marginTop: `calc(var(--iw) / ${ratio} / -2)` };
                  })()}
                >
                  <Link
                    href={`/cities/${it.slug}`}
                    aria-label={`${it.title}, launch on ${CITIES.find((c) => c.slug === it.slug).date}`}
                    className="relative block h-180 w-full rounded-xl cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    
                    {/* sharp layer */}
                    <div className="relative rounded-2xl h-full w-full shadow-[0_30px_60px_rgba(0,0,0,0.5)] max-md:shadow-[0_16px_30px_rgba(0,0,0,0.5)]">
                      <ItemFace it={it} onRatio={onRatio} />
                    </div>
                    {/* pre-blurred layer, cross-faded in when the item is far away */}
                  
                    {/* distance dimming */}
                    <div
                      ref={(el) => {
                        dimRefs.current[i] = el;
                      }}
                      className="pointer-events-none absolute inset-0 bg-black opacity-0"
                    />
                    {it.kind === "image" && (
                      <div
                        ref={(el) => {
                          capRefs.current[i] = el;
                        }}
                        className="absolute left-0 top-[calc(100%+14px)] flex flex-col gap-0.5 whitespace-nowrap opacity-0"
                      >
                        <strong className="text-[0.95rem] font-medium text-white">{it.title}</strong>
                        <span className="text-[0.8rem] text-[#e4d6f7]">{it.meta}</span>
                      </div>
                    )}
                  </Link>
                </div>
              ))}
            </div>

            {/* crisp flat copy of the gate view, used while flying through */}
            <div
              ref={gateHiRef}
              className="pointer-events-none absolute bg-cover bg-center"
              style={{ visibility: "hidden", backgroundImage: `url(${GATE_IMAGE})` }}
            />

            {/* intro copy */}
            <div ref={introRef} className="absolute bottom-[8svh] left-[clamp(24px,5vw,96px)] w-[min(560px,88vw)] will-change-[opacity,transform]">
              <h1 className="mb-[1.4rem] text-4xl sm:text-5xl font-medium leading-[1.02] tracking-[-0.035em] text-[#f6f0ff]">
                The Purple Club is launching in your city.
              </h1>
              <p className="mb-7 max-w-[38ch] text-base leading-normal text-[#d9c8f0]">
                Kota, Hyderabad and Delhi come first, in January 2027. Scroll to see the dates.
              </p>
              <button type="button" onClick={() => setFormOpen(true)} className={`${LINK} cursor-pointer text-[0.95rem] font-medium text-[#f6f0ff]`}>
                Bring it to your city
              </button>
            </div>
            <div ref={hintRef} className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[0.8rem] text-[#d9c8f0]">
              Scroll
            </div>

            {/* final copy, shown over the gate image once it fills the screen */}
            <div
              ref={shadeRef}
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(20,8,36,0.85),transparent_80%)] opacity-0"
            />
            <div
              ref={finalTextRef}
              className="pointer-events-none absolute bottom-[10svh] left-[clamp(24px,4.5vw,88px)] w-[min(640px,88vw)] text-[#fbf8f3] opacity-0"
            >
              <h2 className="mb-4 text-4xl sm:text-5xl font-medium leading-[1.02] tracking-[-0.035em]">
                Bring the Purple Club to your city
              </h2>
              <p className="mb-6 max-w-[44ch] text-[1.05rem] leading-[1.45]">
                Don&rsquo;t see your city yet? Tell us where you want the next launch.
              </p>
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="cursor-pointer rounded-full bg-white px-6 py-3 font-medium text-[#2a1745] transition-transform active:scale-[0.97]"
              >
                Fill the form
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* form modal (outside the 3D stage so position:fixed works) */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Bring the Purple Club to your city"
          onClick={(e) => e.target === e.currentTarget && setFormOpen(false)}
        >
          <div className="relative flex h-[min(88svh,780px)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between gap-4 border-b border-black/10 px-5 py-3">
              <p className="m-0 font-medium text-[#2a1745]">Bring the Purple Club to your city</p>
              <button
                type="button"
                autoFocus
                onClick={() => setFormOpen(false)}
                className="cursor-pointer rounded-full bg-[#6b3fa0] px-4 py-1.5 text-sm font-medium text-white"
              >
                Close
              </button>
            </div>
            <iframe src={FORM_URL} title="Bring the Purple Club to your city" className="h-full w-full flex-1 border-0" loading="lazy" />
            <a
              href={FORM_URL}
              target="_blank"
              rel="noreferrer"
              className="border-t border-black/10 px-5 py-2 text-center text-sm text-[#6b3fa0] underline"
            >
              Form not loading? Open it in a new tab
            </a>
          </div>
        </div>
      )}
    </>
  );
}