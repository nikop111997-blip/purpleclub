"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
});

const display = bricolage.className;

const stories = [
  {
    quote: "I hadn't run since school.",
    name: "Nidhi Nivedita",
    role: "Ex Banker",
    city: "Noida",
    image: "/nidhi.jpeg",
  },
  {
    quote: "My children said, Mummy, you won't last 10 minutes.",
    name: "Shradha Rastogi",
    role: "Home Maker",
    city: "Prayagraj",
    image: "/shardha.jpeg",
  },
  {
    quote: "I came for my health. I stayed for my friends.",
    name: "Manjari Saxena",
    role: "Ex Journalist",
    city: "-",
    image: "/Manjari.jpeg",
  },
  {
    quote: "I was the one everyone joked about.",
    name: "Swati Mathur",
    role: "IT Professional",
    city: "Faridabad",
    image: "/swa.jpeg",
  },
];

const groups = [
  "Professional",
  "Homemaker",
  "Business owner",
  "Parent",
  "Student",
  "Senior",
];

// Alternating card themes
const THEMES = [
  {
    bg: "#ffffff",
    fg: "#14051f",
    muted: "rgba(20,5,31,0.65)",
    name: "#6b3fa0",
    sticker: "#d4ff3f",
    stroke: "#6b3fa0",
    divider: "rgba(20,5,31,0.15)",
    tilt: "lg:-rotate-[1.5deg]",
  },
  {
    bg: "#6b3fa0",
    fg: "#ffffff",
    muted: "rgba(255,255,255,0.78)",
    name: "#d4ff3f",
    sticker: "#ff8ad8",
    stroke: "#d4ff3f",
    divider: "rgba(255,255,255,0.25)",
    tilt: "lg:rotate-[1.5deg]",
  },
];

// Per-photo cropping (kept from the original)
const imageCrop = (index) =>
  index === 2 ? "scale-110 object-[40%_center]" : "scale-110 object-center";

function StoryCard({ story, index }) {
  const t = THEMES[index % THEMES.length];

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-[28px] border-[3px] border-black shadow-[6px_6px_0_0_#000] transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:rotate-0 hover:shadow-[10px_10px_0_0_#000] motion-reduce:transition-none ${t.tilt}`}
      style={{ backgroundColor: t.bg, color: t.fg }}
    >
      {/* Quote */}
      <div className="relative flex-1 p-5 pb-4 sm:p-6">
        {/* Giant outlined quote mark */}
        <span
          aria-hidden="true"
          className={`${display} pointer-events-none absolute -left-1 -top-6 select-none text-[140px] font-extrabold leading-none opacity-40 transition-transform duration-300 group-hover:-rotate-6 motion-reduce:transition-none`}
          style={{ color: "transparent", WebkitTextStroke: `3px ${t.stroke}` }}
        >
          “
        </span>

        <span
          className={`${display} absolute right-4 top-4 rotate-6 rounded-full border-[3px] border-black px-3 py-1 text-xs font-extrabold text-[#14051f] shadow-[3px_3px_0_0_#000] transition-transform duration-200 group-hover:-rotate-6 motion-reduce:transition-none`}
          style={{ backgroundColor: t.sticker }}
        >
          0{index + 1}
        </span>

        <blockquote
          className={`${display} relative mt-14 text-2xl font-extrabold leading-[1.05] tracking-[-0.03em]`}
        >
          {story.quote}
        </blockquote>
      </div>

      {/* Profile */}
      <div
        className="mt-auto border-t-[3px] border-dashed p-5 sm:p-6"
        style={{ borderColor: t.divider }}
      >
        <div className="flex items-center gap-4">
          <div
            className="relative h-16 w-16 shrink-0 -rotate-3 overflow-hidden rounded-2xl border-[3px] border-black shadow-[3px_3px_0_0_#000] transition-transform duration-200 group-hover:rotate-3 motion-reduce:transition-none sm:h-[72px] sm:w-[72px]"
            style={{ backgroundColor: t.sticker }}
          >
            <Image
              src={story.image}
              alt={story.name}
              fill
              sizes="88px"
              className={`object-cover ${imageCrop(index)}`}
            />
          </div>

          <div className="min-w-0 flex-1">
            <p
              className={`${display} truncate text-lg font-extrabold tracking-tight`}
              style={{ color: t.name }}
            >
              {story.name}
            </p>

            <p className="mt-0.5 text-sm" style={{ color: t.muted }}>
              {story.role}
            </p>

            {story.city && story.city !== "-" && (
              <p
                className="mt-0.5 flex items-center gap-1 text-sm"
                style={{ color: t.muted }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
                  />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
                {story.city}
              </p>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function AboutRunClub() {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setExpanded(true), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section
      className={`${dmSans.className} w-full overflow-hidden bg-[#d4ff3f] px-5 py-16 text-[#1a1a1a] sm:px-8 sm:py-20 md:px-12 lg:px-20`}
    >
      <div className="mx-auto max-w-[1400px]">
        {/* Heading */}
        <div className="mb-10 max-w-5xl sm:mb-14">
          <h2
            className={`${display} text-lg font-semibold leading-tight tracking-tight text-black sm:text-2xl`}
          >
            Come as you are. Become who you could be.
          </h2>

          <h3
            className={`${display} mt-3 text-4xl font-extrabold leading-[0.95] tracking-[-0.045em] text-[#000] sm:text-5xl md:text-6xl lg:text-7xl`}
          >
            You don’t need to be fit to start. You need to start to get fit.
          </h3>

          <p className="mt-5 max-w-4xl font-semibold text-base leading-relaxed text-[#1a1a1a] sm:text-2xl">
            Every runner has a first day. Every journey starts somewhere.
            There’s a place for everyone at Purple Club.
          </p>
        </div>

        {/* Intro card */}
        {!expanded && (
          <div className="story-intro">
            <div className="relative flex min-h-[300px] flex-col items-center justify-center overflow-hidden rounded-[32px] border-[3px] border-black bg-[#6b3fa0] p-8 text-center text-white shadow-[8px_8px_0_0_#000] sm:min-h-[340px]">
              <span className="mb-5 -rotate-3 rounded-full border-[3px] border-black bg-[#ff8ad8] px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#14051f] shadow-[3px_3px_0_0_#000]">
                Purple Club
              </span>

              <h4
                className={`${display} text-5xl font-extrabold leading-[0.9] tracking-[-0.05em] sm:text-7xl`}
              >
                Success
                <span className="block text-[#d4ff3f]">Stories</span>
              </h4>

              <p className="mt-5 max-w-md text-base leading-relaxed text-white/80 sm:text-lg">
                Different starting points. One community. Meet the people who
                took the first step.
              </p>
            </div>
          </div>
        )}

        {/* Story cards */}
        {expanded && (
          <div className="story-results">
            {/* Desktop grid */}
            <div className="hidden items-stretch gap-7 lg:grid lg:grid-cols-4">
              {stories.map((story, index) => (
                <StoryCard key={story.quote} story={story} index={index} />
              ))}
            </div>

            {/* Mobile / tablet slider (padding keeps the hard shadows visible) */}
            <div className="-mx-1 flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain px-1 pb-5 pt-1 lg:hidden">
              {stories.map((story, index) => (
                <div
                  key={story.quote}
                  className="w-[85%] shrink-0 snap-start pr-2 sm:w-[48%]"
                >
                  <StoryCard story={story} index={index} />
                </div>
              ))}
            </div>

            <p className="mt-1 text-xs font-bold tracking-wide text-[#6b3fa0]/80 lg:hidden">
              Swipe to read more →
            </p>
          </div>
        )}

        {/* Community strip */}
        <div className="mt-10 border-t-[3px] border-dashed border-[#1a1a1a]/25 pt-7 sm:mt-14 sm:pt-9">
          <p
            className={`${display} mb-5 text-xl font-extrabold tracking-tight text-[#6b3fa0] sm:text-2xl`}
          >
            Are you a...
          </p>

          <div className="flex flex-wrap gap-3 sm:gap-4">
            {groups.map((group, i) => (
              <span
                key={group}
                className={`rounded-full border-[3px] border-black px-8 py-4 text-sm font-bold shadow-[3px_3px_0_0_#000] transition-transform duration-150 hover:-translate-y-0.5 motion-reduce:transition-none sm:px-5 sm:py-2.5 sm:text-base ${
                  i % 3 === 0
                    ? "-rotate-2 bg-white text-[#14051f]"
                    : i % 3 === 1
                      ? "rotate-1 bg-[#6b3fa0] text-white"
                      : "-rotate-1 bg-[#ff8ad8] text-[#14051f]"
                }`}
              >
                {group}
              </span>
            ))}
          </div>

          <p
            className={`${display} mt-7 text-lg font-extrabold tracking-tight text-[#6b3fa0] sm:text-xl`}
          >
           There is a place for you. Different lives. Different starting points. One community.
          </p>
        </div>
      </div>

      <style jsx>{`
        .story-intro {
          animation: introIn 600ms ease both;
        }
        .story-results {
          animation: resultsIn 700ms ease both;
        }
        @keyframes introIn {
          from {
            opacity: 0;
            transform: scale(0.97);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        @keyframes resultsIn {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .story-intro,
          .story-results {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}