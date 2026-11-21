"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock3, MapPin, Sparkles, Users } from "lucide-react";

const events = [
  {
    _id: "event001",
    name: "Sunday Experience - Kota_Purple_01",
    date: "2026-10-18",
    startTime: "06:31",
    endTime: "10:30",
    location: "Sethi Building, Gumanpura, Kota, Rajasthan",
    capacity: 100,
  },
  {
    _id: "event002",
    name: "Purple Morning Fitness",
    date: "2026-10-25",
    startTime: "06:00",
    endTime: "09:00",
    location: "Central Park, Jaipur, Rajasthan",
    capacity: 80,
  },
  {
    _id: "event003",
    name: "Wellness & Mindfulness Meetup",
    date: "2026-11-01",
    startTime: "07:00",
    endTime: "10:00",
    location: "Jawahar Circle, Jaipur, Rajasthan",
    capacity: 60,
  },
  {
    _id: "event004",
    name: "Purple Community Connect",
    date: "2026-11-08",
    startTime: "08:00",
    endTime: "11:00",
    location: "City Centre, Kota, Rajasthan",
    capacity: 100,
  },
  {
    _id: "event005",
    name: "Weekend Movement Experience",
    date: "2026-11-15",
    startTime: "06:30",
    endTime: "10:00",
    location: "Rambagh, Jaipur, Rajasthan",
    capacity: 75,
  },
  {
    _id: "event006",
    name: "Purple Sunday Social",
    date: "2026-11-22",
    startTime: "07:00",
    endTime: "10:30",
    location: "Kota, Rajasthan",
    capacity: 90,
  },
];

// lime card: a pale highlight from the top-left, a soft purple bloom on the left edge, deepening lime toward the bottom
const CARD_BG = [
  "radial-gradient(85% 50% at 8% 0%, rgba(255,255,255,.6) 0%, rgba(255,255,255,0) 68%)",
  "radial-gradient(55% 38% at 0% 42%, rgba(124,82,214,.3) 0%, rgba(124,82,214,0) 72%)",
  "linear-gradient(to bottom, #d9ff52 0%, #cbf531 55%, #b9e623 100%)",
].join(",");

function MapShade({ index = 0 }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 520"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16]"
      style={{
        transform: `rotate(${index * 8}deg) scale(1.25)`,
        WebkitMaskImage:
          "linear-gradient(to bottom, black 0%, black 65%, transparent 100%)",
        maskImage:
          "linear-gradient(to bottom, black 0%, black 65%, transparent 100%)",
      }}
    >
      {/* Map background */}
      <rect width="400" height="520" fill="#d4ff3f" opacity=".06" />

      {/* Water / River */}
      <path
        d="M-40 360 C60 300 95 390 165 345 S280 250 440 290"
        fill="none"
        stroke="#8bbde9"
        strokeWidth="35"
        opacity=".25"
      />
      <path
        d="M-40 360 C60 300 95 390 165 345 S280 250 440 290"
        fill="none"
        stroke="#8bbde9"
        strokeWidth="2"
        strokeDasharray="5 8"
        opacity=".7"
      />

      {/* Green parks */}
      <path
        d="M20 30 L115 30 L125 105 L40 125 L15 95Z"
        fill="#d4ff3f"
        opacity=".17"
      />
      <path
        d="M270 355 L380 335 L400 450 L300 470 L265 415Z"
        fill="#d4ff3f"
        opacity=".18"
      />
      <path
        d="M20 420 L95 390 L130 475 L45 505Z"
        fill="#d4ff3f"
        opacity=".12"
      />

      {/* Buildings */}
      <g fill="#24152e" opacity=".20">
        <rect x="35" y="155" width="48" height="35" rx="3" />
        <rect x="90" y="145" width="40" height="55" rx="3" />
        <rect x="150" y="40" width="55" height="42" rx="3" />
        <rect x="225" y="55" width="45" height="55" rx="3" />
        <rect x="305" y="100" width="55" height="40" rx="3" />
        <rect x="30" y="250" width="45" height="55" rx="3" />
        <rect x="100" y="245" width="55" height="40" rx="3" />
        <rect x="240" y="170" width="50" height="42" rx="3" />
        <rect x="320" y="205" width="45" height="55" rx="3" />
        <rect x="160" y="420" width="55" height="40" rx="3" />
        <rect x="225" y="465" width="45" height="35" rx="3" />
      </g>

      {/* Building details */}
      <g stroke="#24152e" strokeWidth="1" opacity=".15">
        <path d="M35 170H83 M90 165H130 M150 60H205 M225 75H270" />
        <path d="M30 270H75 M100 260H155 M240 185H290 M320 225H365" />
      </g>

      {/* Main roads */}
      <g
        fill="none"
        stroke="#ffffff"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M-20 120 C80 130 130 105 210 140 S330 180 430 155" strokeWidth="12" />
        <path d="M80 -20 C90 100 150 180 125 280 S100 430 150 540" strokeWidth="12" />
        <path d="M270 -20 C250 100 300 190 260 290 S300 440 275 540" strokeWidth="10" />
        <path d="M-20 225 C100 205 190 240 280 220 S370 200 430 225" strokeWidth="9" />
        <path d="M-20 445 C80 400 150 425 230 405 S350 370 430 390" strokeWidth="10" />
      </g>

      {/* Road centre lines */}
      <g
        fill="none"
        stroke="#5c3f9e"
        strokeWidth="1.5"
        strokeDasharray="8 8"
        opacity=".45"
      >
        <path d="M-20 120 C80 130 130 105 210 140 S330 180 430 155" />
        <path d="M80 -20 C90 100 150 180 125 280 S100 430 150 540" />
        <path d="M270 -20 C250 100 300 190 260 290 S300 440 275 540" />
      </g>

      {/* Smaller streets */}
      <g
        fill="none"
        stroke="#ffffff"
        strokeWidth="4"
        strokeLinecap="round"
        opacity=".8"
      >
        <path d="M-10 55 L410 85" />
        <path d="M-10 180 L410 195" />
        <path d="M-10 315 L410 300" />
        <path d="M-10 480 L410 465" />
        <path d="M35 -10 L60 530" />
        <path d="M180 -10 L190 530" />
        <path d="M345 -10 L330 530" />
        <path d="M-10 270 L410 255" />
      </g>

      {/* Small roundabouts */}
      <g fill="#d4ff3f" stroke="#5c3f9e" strokeWidth="2">
        <circle cx="125" cy="225" r="10" />
        <circle cx="270" cy="220" r="10" />
        <circle cx="190" cy="405" r="9" />
      </g>

      {/* Location pin */}
      <g transform="translate(200 260)">
        <circle r="36" fill="#d4ff3f" opacity=".15" />
        <circle r="25" fill="#d4ff3f" opacity=".25" />

        <path
          d="M0 -23 C-14 -23 -22 -13 -22 0 C-22 15 0 35 0 35 C0 35 22 15 22 0 C22 -13 14 -23 0 -23Z"
          fill="#5c3f9e"
          stroke="#d4ff3f"
          strokeWidth="3"
        />

        <circle cx="0" cy="-1" r="8" fill="#d4ff3f" />
      </g>

    </svg>
  );
}

function formatDate(date) {
  const parsed = new Date(`${date}T00:00:00`);
  return {
    day: parsed.toLocaleDateString("en-IN", { day: "2-digit" }),
    month: parsed.toLocaleDateString("en-IN", { month: "short" }),
    weekday: parsed.toLocaleDateString("en-IN", { weekday: "long" }),
  };
}

function formatTime(time) {
  const [hours, minutes] = time.split(":");
  const d = new Date();
  d.setHours(Number(hours), Number(minutes));
  return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
}

export default function EventsSection() {
  const sliderRef = useRef(null);
  const [active, setActive] = useState(0);

  const scroll = (direction) => {
    const el = sliderRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
  };

  const onScroll = () => {
    const el = sliderRef.current;
    if (!el) return;
    const i = Math.round((el.scrollLeft / (el.scrollWidth - el.clientWidth || 1)) * (events.length - 1));
    setActive(Math.min(events.length - 1, Math.max(0, i)));
  };

  return (
    <section className="overflow-hidden bg-[#5c3f9e] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
      <div className="mx-auto max-w-[1400px]">
        {/* Section header */}
        <div className="mb-10 flex flex-col justify-between gap-7 border-t border-white/20 pt-8 sm:flex-row sm:items-end">
          <div>
            <p className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#d4ff3f]">
              <Sparkles size={15} />
              PURPLE CLUB / EXPERIENCES
            </p>
            <h2 className="text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Moments worth
              <br />
              <span className="text-[#d4ff3f]">showing up for.</span>
            </h2>
            <p className="mt-5 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
              Discover what&rsquo;s happening in your community. From fitness and wellness to exciting meetups,
              there&rsquo;s always something happening at Purple Club.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <span className="mr-3 text-xs font-semibold tabular-nums text-white/60">
              {String(active + 1).padStart(2, "0")} / {String(events.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label="Previous events"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-white transition hover:border-[#d4ff3f] hover:bg-[#d4ff3f] hover:text-[#24152e]"
            >
              <ArrowLeft size={19} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label="Next events"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-[#d4ff3f] text-[#24152e] transition hover:scale-105"
            >
              <ArrowRight size={19} />
            </button>
          </div>
        </div>

        {/* Slider */}
        <div
          ref={sliderRef}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {events.map((event, index) => {
            const date = formatDate(event.date);
            return (
              <article
                key={event._id}
                className="relative w-[98%] shrink-0 snap-start flex-col overflow-hidden  p-6 text-[#24152e] shadow-[0_20px_50px_-20px_rgba(20,8,40,0.55)] sm:w-[48%] lg:w-[calc(25%-12px)] lg:p-7"
                style={{ background: CARD_BG }}
              >
                  <MapShade index={index} />

                <div className="relative z-10 flex flex-1 flex-col">
                  {/* top row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#24152e] text-[#d4ff3f]">
                        <Sparkles size={19} />
                      </span>
                      <span className="text-lg font-semibold">Purple Club</span>
                    </div>
                    <span className="rounded-full border border-[#24152e]/35 px-4 py-2 text-sm font-medium">
                      {date.weekday}
                    </span>
                  </div>

                  {/* big date */}
                  <div className="mt-10 flex items-start gap-2">
                    <span className="text-[4.5rem] font-extralight leading-[0.9] tracking-[-0.06em]">{date.day}</span>
                    <span className="mt-2 text-2xl font-light uppercase text-[#5c3f9e]">{date.month}</span>
                    <ArrowUpRight size={26} strokeWidth={1.6} className="ml-1 mt-3 text-[#5c3f9e]" />
                  </div>

                  {/* the important things */}
                  <div className="mt-auto pt-10">
                    <h4 className="m-0 max-w-[300px] text-[20px] font-semibold leading-[1.1] tracking-[-0.02em]">
                      {event.name}
                    </h4>

                    <div className="mt-6 space-y-3 border-t border-[#24152e]/20 pt-5 text-[15px] font-medium">
                      <div className="flex items-center gap-3">
                        <Clock3 size={18} className="shrink-0 text-[#5c3f9e]" />
                        {formatTime(event.startTime)} &ndash; {formatTime(event.endTime)}
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin size={18} className="mt-0.5 shrink-0 text-[#5c3f9e]" />
                        <span className="line-clamp-2">{event.location}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Users size={18} className="shrink-0 text-[#5c3f9e]" />
                        {event.capacity} spots
                      </div>
                    </div>
                  </div>

           
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/20 pt-6">
          <p className="text-xs text-white/60">Explore experiences. Create memories.</p>
          <p className="text-xs font-semibold text-[#d4ff3f]">06 EXPERIENCES</p>
        </div>
      </div>
    </section>
  );
}