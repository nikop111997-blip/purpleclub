"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, CalendarDays, Plus, Sparkles, X } from "lucide-react";

import { CITIES, FORM_URL } from "@/app/data/cities";
import Link from "next/link";

/* ------------------------------------------------------------------ */
/* Registration modal: city details + embedded Google Form             */
/* ------------------------------------------------------------------ */
function JoinModal({ city, onClose }) {
  useEffect(() => {
    if (!city) return;

    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [city, onClose]);

  if (!city) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#210b32]/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Join Purple Club ${city.name}`}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-[620px] flex-col overflow-hidden rounded-t-3xl bg-[#fffcf5] shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#2a0e3d] shadow ring-1 ring-black/10 transition hover:bg-[#f3e9fa]"
        >
          <X size={18} />
        </button>

        <div className="border-b border-dashed border-[#2a0e3d]/15 px-6 pb-5 pt-6 pr-16">
          <span className="inline-flex items-center gap-2 rounded-xl border border-[#2a0e3d]/20 bg-[#faf1dd] px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#2a0e3d]">
            <CalendarDays size={13} />
            {city.longDate}
          </span>
          <h3 className="mt-3 text-2xl font-medium tracking-[-0.03em] text-[#14081c] sm:text-3xl">
            Purple Club {city.name}
          </h3>
          <p className="mt-2 text-sm leading-6 text-[#5d4a6b]">{city.about}</p>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <iframe
            src={FORM_URL}
            title={`Join Purple Club ${city.name}`}
            className="h-[640px] w-full border-0"
            loading="lazy"
          >
            Loading…
          </iframe>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main section                                                        */
/* ------------------------------------------------------------------ */
export default function LaunchingSoonSection() {
  // Only cities that have a launch date count as "launching soon"
  const clubs = CITIES.filter((c) => c.date);

  // index: row being hovered (null = nothing hovered, photo hidden)
  // last: last hovered row, so the photo keeps its content while fading out
  // top: vertical position of the photo (follows the hovered row)
  const [hover, setHover] = useState({ index: null, last: 0, top: 0 });
  const [selected, setSelected] = useState(null);

  const PHOTO_HEIGHT = 440;

  const showPhoto = (i, row) => {
    const listHeight = row.parentElement.offsetHeight;
    const centered = row.offsetTop + row.offsetHeight / 2 - PHOTO_HEIGHT / 2;
    const top = Math.min(
      Math.max(centered, 0),
      Math.max(listHeight - PHOTO_HEIGHT, 0)
    );
    setHover({ index: i, last: i, top });
  };

  const hidePhoto = () => setHover((h) => ({ ...h, index: null }));

  const closeModal = useCallback(() => setSelected(null), []);

  if (clubs.length === 0) return null;

  return (
    <>
      <section className="relative w-full overflow-hidden bg-[#6b3fa0] px-5 py-20 md:py-28">
        <div className="mx-auto w-full max-w-[1400px]">
          {/* Label pill */}
          <span className="inline-flex items-center gap-2 rounded-xl border border-[#d4ff3f]/20 bg-[#d4ff3f]/30 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#d4ff3f]">
            <Sparkles size={16} />
            Launching soon
          </span>

          {/* Heading + intro */}
          <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <h2 className="text-[40px] font-medium leading-[1.02] tracking-[-0.05em] text-[#fff] sm:text-6xl md:text-[68px]">
              Three cities.
              <br />
              One January.
            </h2>

            <p className="max-w-[360px] text-sm font-sans leading-7 text-[#f9f2fe] md:pb-3 md:text-[16px] font-semibold">
              Purple Club is opening its doors across India, starting in
              January 2027. Pick your city, save your spot, and be there from
              day one.
            </p>
          </div>

          {/* List + floating photo */}
          <div className="relative mt-14 md:mt-20">
            <ul
              className="relative z-10 w-full"
              onMouseLeave={hidePhoto}
            >
              {clubs.map((club, i) => (
                <Link
                href={`/cities/${club.slug}`}
                  key={club.slug}
                  onMouseEnter={(e) => showPhoto(i, e.currentTarget)}
                  className="border-t border-dashed border-[#d19bfa] last:border-b"
                >
                  <button
                    type="button"
                    onBlur={hidePhoto}
                    className="group flex w-full flex-col gap-4 py-7 text-left md:flex-row md:items-center md:gap-8 md:py-9"
                  >
                    {/* Number + name */}
                    <div className="flex items-center gap-5 md:w-[46%]">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#d4ff3f] text-lg text-[#14081c] transition ">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-3xl font-medium tracking-[-0.04em] text-[#fcf8ff] sm:text-4xl">
                        {club.name}
                      </span>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-1 flex-wrap items-center gap-2.5 pl-16 md:pl-0">
                      <Tag>Launching Soon</Tag>
                      <Tag>Chance to Become Charter Coach/Member</Tag>
                    </div>

                    {/* Arrow */}
                    <span className="hidden h-11 w-11 shrink-0 items-center justify-center bg-[#6b3fa0]/20 rounded-full border border-[#c895ea] text-[#e8cef9] transition group-hover:border-[#4b096c] group-hover:bg-[#d4ff3f] group-hover:text-black md:flex">
                      <ArrowUpRight size={18} />
                    </span>
                  </button>

                  {/* Mobile photo + blurb */}
                  <div className="flex items-center gap-4 pb-7 pl-16 md:hidden">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#e9d8f4]">
                      {club.image && (
                        <Image
                          src={club.image}
                          alt={club.name}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <p className="text-sm leading-6 text-[#ffff]">
                      {club.cardText}
                    </p>
                  </div>
                </Link>
              ))}
            </ul>

            {/* Tilted photo: appears only while hovering a row (desktop) */}
            <div
              style={{ top: hover.top }}
              className={`pointer-events-none absolute right-24 z-30 hidden h-[340px] w-[350px] rotate-[4deg] transition-all duration-500 ease-out md:block lg:w-[270px] ${
                hover.index !== null
                  ? "translate-x-0 scale-100 opacity-100"
                  : "translate-x-8 scale-95 opacity-0"
              }`}
              aria-hidden="true"
            >
              <div className="relative h-full w-full overflow-hidden bg-[#e9d8f4] shadow-[0_30px_60px_-25px_rgba(42,14,61,0.5)]">
                {clubs.map((club, i) => (
                  <Image
                    key={club.slug}
                    src={club.image}
                    alt={club.name}
                    fill
                    sizes="370px"
                    className={`object-cover transition-all duration-700 ${
                      i === hover.last
                        ? "scale-100 opacity-100"
                        : "scale-105 opacity-0"
                    }`}
                  />
                ))}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#210b32]/85 to-transparent p-4 pt-14">
                  <p className="text-sm leading-5 text-white">
                    {clubs[hover.last]?.cardText}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-10 text-sm text-[#f6eaff]">
            Click on the Name and Get to Know more about the purple launch in city
          </p>
        </div>
      </section>

      <JoinModal city={selected} onClose={closeModal} />
    </>
  );
}

function Tag({ children }) {
  return (
    <span className="flex items-center gap-1 rounded border border-[#d4ff3f]/25 bg-[#d4ff3f] px-2.5 py-1 text-sm text-[#060606]">
      <Plus size={13} />
      {children}
    </span>
  );
}