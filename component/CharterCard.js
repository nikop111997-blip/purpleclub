"use client";

import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { Plus } from "lucide-react";
import MembershipButton from "./MembershipButton";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap" });
const display = bricolage.className;

const PLAN_LABEL = {
  CHARTER_COACH: { title: "Charter Coach" },
  CHARTER_MEMBERSHIP: { title: "Charter Member" },
};

const SITE_URL = "https://www.purpleclub.in";
const PURPLE = "#7a2fd0";
const BODY = "#2c0750";
/* Softens only the lower part of the photo, with no hard edge */
const BLUR_MASK = "linear-gradient(180deg, transparent 62%, #000 86%)";

export default function ProfileCard({
  name = "",
  city = "",
  photo,
  plan,
  next = false,
  session,
}) {
  const label = PLAN_LABEL[plan] ?? PLAN_LABEL.CHARTER_MEMBERSHIP;
  const initials = name.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const heading = next ? "First 50" : name;
  const status = next
    ? "Charter Members & Coaches"
    : label.title;

  return (
    <div className={`${dmSans.className} pc-wrap mx-auto w-full max-w-[340px]`}>
      <style>{`
        .pc-wrap { perspective: 1200px; }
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
        @media (prefers-reduced-motion: reduce) {
          .pc-swing, .pc-spin { animation: none !important; }
        }
      `}</style>

      <div className="pc-swing">
        <article
          className="w-full rounded-[36px] bg-[#c6f432] border-4 border-[#000] p-3 shadow-[0_30px_60px_rgba(30,5,60,0.25)]"
          style={{ color: BODY }}
        >
          {/* photo panel */}
          <div className="relative isolate aspect-[7/8] overflow-hidden rounded-[26px] bg-[#e4e2e5]">
            {!next && photo ? (
              <>
                <img
                  src={photo}
                  alt={name}
                  crossOrigin="anonymous"
                  className="absolute inset-0 h-full w-full object-cover object-top"
                />
                {/* blurred copy, visible only toward the bottom */}
                <img
                  src={photo}
                  alt=""
                  aria-hidden="true"
                  crossOrigin="anonymous"
                  className="absolute inset-0 h-full w-full scale-105 object-cover object-top blur-[7px]"
                  style={{ maskImage: BLUR_MASK, WebkitMaskImage: BLUR_MASK }}
                />
              </>
            ) : (
              <div
                className={`${display} absolute inset-0 grid place-items-center pt-12 font-extrabold ${next ? "text-[140px]" : "text-8xl"}`}
                style={{ color: PURPLE }}
                aria-hidden="true"
              >
                {next ? "?" : initials}
              </div>
            )}

           
          </div>

          {/* footer */}
          {next ? (
            <div className="px-1 pb-1 pt-4 text-center">
              <p className="mb-3 text-sm">
                Be among the Charter Members &amp; Coaches of Purple Club {city}.
              </p>
              <div className="[&_button]:!w-full [&_button]:!rounded-2xl [&_button]:!bg-[#17141a] [&_button]:!text-white">
                <MembershipButton session={session} />
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 px-1 pb-1.5 pt-5">
              <div className="flex min-w-0 items-center gap-2.5">
            
                <div className="min-w-0 leading-tight">
                  <p className="text-2xl font-semibold font-medium">{heading}</p>
                  <p className="mt-0 text-lg text-gray-950">{status} - {city}</p>
                </div>
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}