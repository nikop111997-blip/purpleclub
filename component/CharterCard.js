"use client";

import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import MembershipButton from "./MembershipButton";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap" });
const display = bricolage.className;

const PLAN_LABEL = {
  CHARTER_COACH: { title: "Charter Coach" },
  CHARTER_MEMBERSHIP: { title: "Charter Member" },
};

export default function ProfileCard({
  name = "",
  city = "",
  photo,
  plan,
  next = false,
  session,
}) {
  const label = PLAN_LABEL[plan] ?? PLAN_LABEL.CHARTER_MEMBERSHIP;
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const heading = next ? "First 50" : name;
  const status = next ? "Charter Members & Coaches" : label.title;

  return (
    <div className={`${dmSans.className} group mx-auto w-full max-w-[340px] [perspective:1200px]`}>
      {/* keyframes only; everything else is Tailwind */}
      <style>{`
        @keyframes pc-swing {
          0% { transform: rotate(-16deg); } 18% { transform: rotate(10deg); }
          36% { transform: rotate(-6deg); } 54% { transform: rotate(3.5deg); }
          72% { transform: rotate(-1.8deg); } 100% { transform: rotate(0deg); }
        }
        @keyframes pc-idle {
          0%, 100% { transform: rotate(0.8deg); } 50% { transform: rotate(-0.8deg); }
        }
      `}</style>

      <div className="origin-top group-hover:[animation-play-state:paused] motion-reduce:![animation:none]">
        <article className="w-full border border-[#5c3f9e] bg-linear-to-b from-[#d4ff3f] from-60% to-[#f1f0ee] text-[#5c3f9e]">
          {/* header bar, like the schedule tabs */}
          <div className="flex items-center justify-between gap-3 bg-[#5c3f9e] px-4 py-3 text-xs font-bold text-[#d4ff3f]">
            <span>Purple Club</span>
            <span className="uppercase">{city}</span>
          </div>

          {/* photo */}
          <div className="relative aspect-[7/8] overflow-hidden border-b border-[#5c3f9e]">
            {next ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4 text-center">
                <span aria-hidden="true" className={`${display} text-[80px] font-extrabold leading-none`}>
                  ?
                </span>
                <p className="text-sm leading-6">
                  Be among the Charter Coaches of Purple Club {city}.
                </p>
                <div className="w-full [&_button]:!w-full [&_button]:!rounded-none [&_button]:!bg-[#5c3f9e] [&_button]:!text-white">
                  <MembershipButton session={session} />
                </div>
              </div>
            ) : photo ? (
              <img
                src={photo}
                alt={name}
                crossOrigin="anonymous"
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
            ) : (
              <div
                aria-hidden="true"
                className={`${display} absolute inset-0 grid place-items-center text-8xl font-extrabold`}
              >
                {initials}
              </div>
            )}
          </div>

          {/* details */}
          <div className="px-4 py-5">
            <p className={`${display} break-words text-2xl font-semibold leading-tight tracking-[-0.02em]`}>
              {heading}
            </p>
            <p
              className={`mt-3 inline-block border border-current px-3 py-1 text-[11px] font-bold uppercase ${
                next ? "whitespace-nowrap tracking-normal" : "tracking-wider"
              }`}
            >
              {status}
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}