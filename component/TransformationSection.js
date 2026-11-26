"use client";

import Link from "next/link";
import { ChevronsRight, Plus, Sparkles } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Copy + positions. x / y are % of the desktop stage (left / top).    */
/* ------------------------------------------------------------------ */
const BEFORE = [
  { label: "Skipping workouts", x: 9, y: 2 },
  { label: "Low energy", x: 31, y: 2 },
  { label: "Self-doubt", x: 21, y: 22 },
  { label: "Feeling stuck", x: 31, y: 42 },
  { label: "Going it alone", x: 19, y: 62 },
  { label: "Starting over (again)", x: 11, y: 82 },
  { label: "Burnout", x: 30, y: 82 },
];

const AFTER = [
  { label: "Daily Energy", x: 55, y: 2 },
  { label: "Real Strength", x: 71, y: 2 },
  { label: "Self-Confidence", x: 64, y: 22 },
  { label: "Your People", x: 55, y: 42 },
  { label: "Consistency", x: 65, y: 62 },
  { label: "Momentum", x: 54, y: 82 },
  { label: "Pure Joy", x: 67, y: 82 },
];

const ctaHref = "#find-a-club"; // change to your clubs section / page

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */
function Chip({ children, variant, delay = 0, className = "", style }) {
  const base =
    "pc-float inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-[12px] font-medium sm:text-[13px]";
  const look =
    variant === "after"
      ? "bg-[#d4ff3f] text-[#1d0b33] border shadow-[0_8px_26px_-8px_rgba(212,255,63,0.65)]"
      : "border border-dashed border-white/40 bg-white/[0.12] text-white";

  return (
    <span
      className={`${base} ${look} ${className}`}
      style={{ animationDelay: `${delay}s`, ...style }}
    >
      <Plus size={12} className="shrink-0 opacity-70" />
      {children}
    </span>
  );
}

function Orb({ size }) {
  // Two glows, each peaking right at the center and fading softly outward
  // ("closest-side" = nothing clipped at the outer edge). They are cut cleanly
  // down the middle, so a fine vertical line separates the two sides.
  return (
    <div
      className="relative mx-auto"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Left: dim lilac, "where you are" */}
      <div
        className="absolute inset-0"
        style={{
          clipPath: "inset(0 50% 0 0)",
          background:
            "radial-gradient(circle closest-side, rgba(188,158,232,0.92) 0%, rgba(168,134,222,0.70) 24%, rgba(145,106,205,0.40) 50%, rgba(125,85,185,0.14) 78%, rgba(107,63,160,0) 100%)",
        }}
      />

      {/* Right: bright lime, "where you could be" */}
      <div
        className="absolute inset-0"
        style={{
          clipPath: "inset(0 0 0 50%)",
          background:
            "radial-gradient(circle closest-side, rgba(247,255,200,1) 0%, rgba(228,255,120,0.98) 16%, rgba(212,255,63,0.78) 38%, rgba(190,230,70,0.38) 62%, rgba(170,200,90,0.11) 85%, rgba(107,63,160,0) 100%)",
        }}
      />

      {/* Fine dividing line, fading out at the top and bottom */}
      <div
        className="absolute left-1/2 top-[12%] h-[76%] w-px -translate-x-1/2"
        style={{
          background:
            "linear-gradient(to bottom, transparent, rgba(255,255,255,0.35) 30%, rgba(255,255,255,0.35) 70%, transparent)",
        }}
      />

      {/* Center emblem: scalloped medallion with a flower-of-life */}
      <svg
        viewBox="0 0 64 64"
        className="absolute left-1/2 top-1/2 h-[58px] w-[58px] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_14px_rgba(40,12,70,0.55)]"
      >
        <g fill="#3b1a66">
          {Array.from({ length: 30 }).map((_, i) => {
            const a = (i / 30) * Math.PI * 2;
            return (
              <circle
                key={i}
                cx={32 + Math.cos(a) * 26.5}
                cy={32 + Math.sin(a) * 26.5}
                r="2.6"
              />
            );
          })}
          <circle cx="32" cy="32" r="26" />
        </g>
        <g
          className="pc-spin"
          style={{ transformOrigin: "32px 32px" }}
          fill="none"
          stroke="#f1ffb0"
          strokeWidth="0.7"
          opacity="0.95"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <ellipse
              key={i}
              cx="32"
              cy="32"
              rx="6"
              ry="16.5"
              transform={`rotate(${i * 22.5} 32 32)`}
            />
          ))}
          <circle cx="32" cy="32" r="3" fill="#d4ff3f" stroke="none" />
        </g>
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */
export default function TransformationSection() {
  return (
    <section className="relative isolate w-full overflow-hidden bg-[#6b3fa0] px-5 py-20 text-white md:py-28">

      <style>{`
        @keyframes pc-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
        @keyframes pc-spin { to { transform: rotate(360deg) } }
        .pc-float { animation: pc-float 5s ease-in-out infinite }
        .pc-spin { animation: pc-spin 40s linear infinite }
        @media (prefers-reduced-motion: reduce) {
          .pc-float, .pc-spin { animation: none }
        }
      `}</style>

      <div className="mx-auto w-full max-w-[1400px]">
        {/* Heading */}
        <div className="relative z-10 text-center">
          <span className="inline-flex items-center gap-2 rounded-xl border border-[#d4ff3f] bg-[#d4ff3f]/30 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#d4ff3f]">
            <Sparkles size={15} className="text-[#d4ff3f]" />
            Transformation
          </span>

          <h2 className="mx-auto mt-7 max-w-[760px] text-[38px] font-medium leading-[1.05] tracking-[-0.05em] text-white sm:text-5xl md:text-[60px]">
            A stronger tomorrow
            <br />
            <span className="text-[#d4ff3f]">starts today</span>
          </h2>
        </div>

        {/* ---------- Desktop stage ---------- */}
        <div className="relative mx-auto mt-10 hidden h-[700px] w-full max-w-[1400px] font-sans md:block">
          {/* Orb behind everything */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <Orb size={760} />
          </div>

          {/* Side labels */}
          <p className="absolute left-[2%] top-[42%] text-xl font-medium tracking-[-0.03em] text-white">
            Where You Are
          </p>
          <p className="absolute right-[2%] top-[42%] text-xl font-medium tracking-[-0.03em] text-white">
            Where You Could Be
          </p>

          {/* Chips */}
          {BEFORE.map((c, i) => (
            <Chip
              key={c.label}
              variant="before"
              delay={i * 0.4}
              className="absolute"
              style={{ left: `${c.x}%`, top: `${c.y}%` }}
            >
              {c.label}
            </Chip>
          ))}

          {AFTER.map((c, i) => (
            <Chip
              key={c.label}
              variant="after"
              delay={i * 0.4 + 0.2}
              className="absolute"
              style={{ left: `${c.x}%`, top: `${c.y}%` }}
            >
              {c.label}
            </Chip>
          ))}
        </div>

        {/* ---------- Mobile layout ---------- */}
        <div className="mt-4 md:hidden">
          <Orb size={340} />

          <div className="mt-8 grid grid-cols-2 gap-x-4">
            <div>
              <p className="mb-4 text-base font-medium text-white">
                Where You Are
              </p>
              <div className="flex flex-col items-start gap-3">
                {BEFORE.map((c, i) => (
                  <Chip key={c.label} variant="before" delay={i * 0.3}>
                    {c.label}
                  </Chip>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-end">
              <p className="mb-4 text-base font-medium text-white">
                Where You Could Be
              </p>
              <div className="flex flex-col items-end gap-3">
                {AFTER.map((c, i) => (
                  <Chip key={c.label} variant="after" delay={i * 0.3 + 0.15}>
                    {c.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="relative z-10 mt-14 flex justify-center md:mt-14 font-sans">
          <Link
            href={ctaHref}
            className="group inline-flex items-center gap-4 border  rounded-full bg-[#d4ff3f] py-2 pl-6 pr-2 text-sm font-semibold text-[#1d0b33] shadow-[0_12px_40px_-12px_rgba(212,255,63,0.6)] transition hover:bg-[#e2ff74]"
          >
            Join Purple Club Today
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2a0e3d] text-[#d4ff3f] transition group-hover:translate-x-0.5">
              <ChevronsRight size={18} />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}