"use client";

import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { MapPin } from "lucide-react";
import MembershipButton from "./MembershipButton";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap" });
const display = bricolage.className;

/* ---- Same content + colors as MemberCard ---- */
const PLAN_LABEL = {
  CHARTER_COACH: { title: "Charter Coach", badge: "Charter Coach" },
  CHARTER_MEMBERSHIP: { title: "Charter Member", badge: "Charter Member" },
};

const SITE_URL = "https://www.purpleclub.in";
const KAYAPALAT_LOGO =
  "https://admin.kayapalat.in/_next/image?url=%2Flogo.avif&w=384&q=75";

const LIME = "#c6f432";
const LILAC = "#c9a0f5";
const PURPLE = "#7a2fd0";
const BODY = "#2c0750";
const GOLD = "linear-gradient(135deg,#f6dc8a 0%,#b88a2a 50%,#f3d27a 100%)";

export default function ProfileCard({
  name = "",
  city = "",
  photo,
  plan,
  next = false,
  session,
}) {
  const label = PLAN_LABEL[plan] ?? PLAN_LABEL.CHARTER_MEMBERSHIP;
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  const fullName = next ? "First 50" : name;
  const parts = fullName.trim().split(/\s+/);
  const firstName = parts[0] || "";
  const restName = parts.slice(1).join(" ");

  return (
    <div className={`${dmSans.className} pc-wrap mx-auto w-full max-w-[340px]`}>
      {/* ---------- scoped animation styles ---------- */}
      <style>{`
        .pc-wrap { perspective: 1200px; }

        /* whole badge (ribbon + clip + card) swings from the top, settles, then idles */
        .pc-swing {
          transform-origin: 50% 0;
          animation:
            pc-swing 2s cubic-bezier(.3,.6,.4,1) both,
            pc-idle 4s ease-in-out 2s infinite;
        }
        .pc-wrap:hover .pc-swing { animation-play-state: paused; }

        @keyframes pc-swing {
          0%   { transform: rotate(-16deg); }
          18%  { transform: rotate(10deg); }
          36%  { transform: rotate(-6deg); }
          54%  { transform: rotate(3.5deg); }
          72%  { transform: rotate(-1.8deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes pc-idle {
          0%, 100% { transform: rotate(0.8deg); }
          50%      { transform: rotate(-0.8deg); }
        }

        /* light sweep across the card */
        .pc-shine::after {
          content: "";
          position: absolute;
          top: -20%; bottom: -20%; left: -60%;
          width: 40%;
          background: linear-gradient(100deg, transparent, rgba(255,255,255,.55), transparent);
          transform: skewX(-18deg);
          animation: pc-shine 6s ease-in-out 3.2s infinite;
        }
        @keyframes pc-shine {
          0%   { left: -60%; }
          35%, 100% { left: 160%; }
        }

        /* divider line draws in */
        .pc-line {
          transform-origin: left;
          animation: pc-draw 1s cubic-bezier(.2,.8,.2,1) 1s both;
        }
        @keyframes pc-draw { from { transform: scaleX(0); } to { transform: scaleX(1); } }

        /* mojo floats */
        .pc-float { animation: pc-float 3.6s ease-in-out infinite; }
        @keyframes pc-float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50%      { transform: translateY(-6px) rotate(-4deg); }
        }

        /* sparkle spins + pulses */
        .pc-spark { animation: pc-spark 4s ease-in-out infinite; }
        @keyframes pc-spark {
          0%, 100% { transform: rotate(0deg) scale(1); }
          50%      { transform: rotate(90deg) scale(1.25); }
        }

        /* photo window and text rise in after the swing starts */
        .pc-rise { animation: pc-rise .8s cubic-bezier(.2,.8,.2,1) both; }
        @keyframes pc-rise {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* badge pops */
        .pc-pop { animation: pc-pop .6s cubic-bezier(.3,1.6,.5,1) 1.3s both; }
        @keyframes pc-pop {
          from { opacity: 0; transform: scale(.6); }
          to   { opacity: 1; transform: scale(1); }
        }

        @media (prefers-reduced-motion: reduce) {
          .pc-swing, .pc-shine::after, .pc-line, .pc-float,
          .pc-spark, .pc-rise, .pc-pop { animation: none !important; }
        }
      `}</style>

      <div className="pc-swing flex flex-col items-center">
 

        {/* ================= Badge card ================= */}
        <article
          className="pc-shine group relative -mt-5 w-full overflow-hidden rounded-[28px] bg-[white] p-3.5 shadow-[0_30px_60px_rgba(30,5,60,0.45)] transition-transform duration-300 hover:scale-[1.02] motion-reduce:transition-none"
          style={{ color: BODY }}
        >
      

          {/* ================= Photo window ================= */}
          <div
            className="pc-rise relative h-[220px] overflow-hidden rounded-[22px]"
            style={{ backgroundColor: "#d4ff3f", animationDelay: ".7s" }}
          >
            <img
              src="/cits.jpg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-20"
            />

            {next ? (
              <div
                className={`${display} absolute inset-0 grid place-items-center text-[120px] font-extrabold`}
                style={{ color: PURPLE }}
              >
                ?
              </div>
            ) : photo ? (
              <img
                src={photo}
                alt={name}
                crossOrigin="anonymous"
                className="relative h-full w-full object-cover object-top"
              />
            ) : (
              <div
                className={`${display} relative grid h-full w-full place-items-center text-7xl font-extrabold`}
                style={{ color: PURPLE }}
              >
                {initials}
              </div>
            )}

            {/* sparkle */}
        

            {/* Mojo */}
         

            {/* gold badge */}
            <span
              className={`${display} pc-pop absolute bottom-3 left-3 z-10 rounded-md px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide shadow-md`}
              style={{ background: GOLD, color: "#2a0a52" }}
            >
              {next ? "Charter Members & Coaches" : label.badge}
            </span>
          </div>

          {/* ================= Name block ================= */}
          <div className="pc-rise px-1.5 pt-5" style={{ animationDelay: ".9s" }}>
            <h3
              className={`${display} text-[28px] font-bold leading-[0.95] tracking-[-0.01em]`}
              style={{ color: BODY }}
            >
              {firstName}
              {restName && (
                <>
                  <span className="">
                    {" "}{restName}
                  </span>
                </>
              )}
            </h3>

            <div className="mt-2 flex items-center justify-between">
              <p className={`${display} text-sm font-bold`} style={{ color: PURPLE }}>
                {next ? "Be among the" : label.title}
              </p>
              <p
                className="flex items-center gap-1 text-sm font-bold uppercase tracking-wider"
                style={{ color: PURPLE }}
              >
                <MapPin size={14} />
                {city}
              </p>
            </div>

            {/* divider (draws in) */}
            <div className="pc-line mt-3 h-[1px] w-full rounded-full opacity-30" style={{ backgroundColor: BODY }} />

            {!next && (
              <p
                className={`${display} mt-4 inline-block px-0 py-1.5 text-lg font-bold`}
              >
                Come Alive With Me!
              </p>
            )}

            <p className="mt-1 text-[15px] italic leading-snug" style={{ color: BODY }}>
              {next ? "Charter Members & Coaches of " : "Be among the founders of "}
              <span className="font-bold" style={{ color: PURPLE }}>
                {next ? `Purple Club ${city}.` : "India’s Active Lifestyle Movement."}
              </span>
            </p>
          </div>

          {/* ================= Buttons ================= */}
          <div className="pc-rise px-1 pb-1 pt-4" style={{ animationDelay: "1.1s" }}>
            {next ? (
              <div className="[&_button]:!w-full [&_button]:!rounded-full">
                <MembershipButton session={session} />
              </div>
            ) : (
              <a
                href={SITE_URL}
                className="flex items-center justify-center rounded-full py-3 text-sm font-bold transition hover:brightness-95 active:scale-[0.98]"
                style={{ backgroundColor: LIME, color: BODY }}
              >
                Join me
              </a>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}