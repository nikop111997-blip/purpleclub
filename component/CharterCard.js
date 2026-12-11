"use client";

import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { ArrowUpRight, MapPin } from "lucide-react";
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

  return (
    <article
      className={`${dmSans.className} group relative mx-auto w-full max-w-[390px] overflow-hidden rounded-[28px] border border-white/10 p-2 text-white shadow-[0_30px_60px_rgba(30,5,60,0.5)] transition-transform duration-300 hover:-translate-y-1.5 motion-reduce:transition-none`}
      
    >
      {/* ================= Banner ================= */}
      <div className="relative h-[150px] overflow-hidden rounded-[22px]">
        {/* MemberCard background gradient */}
        <div className="absolute inset-0 bg-[#d4ff3f]">
  <img
    src="/cits.jpg"
    alt=""
    className="h-full w-full object-cover opacity-20"
  />
</div>

    


        {/* Logo + By Kayapalat */}
        <div className="absolute left-4 top-4 z-10">
          <img src="/logod.png" alt="Purple Club" className="h-6 w-auto object-contain" />
          <div className="mt-1 flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-black/85">By</span>
            <img
  src={KAYAPALAT_LOGO}
  alt="Kayapalat"
  className="h-4 w-auto object-contain brightness-0"
/>
          </div>
        </div>

        {/* I'M IN. with lime underline  /  FIRST 50 */}
      

        {/* lime sparkle */}
        <svg viewBox="0 0 100 100" className="absolute bottom-6 left-[42%] z-10 h-6 w-6" aria-hidden="true">
          <path d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0Z" fill={LIME} />
        </svg>

        {/* Mojo */}
        <img
          src="/mojo.png"
          alt="Mojo"
          className="absolute -bottom-2 right-2 z-10 w-[92px] transition-transform duration-300 group-hover:-rotate-6 motion-reduce:transition-none"
        />
      </div>

      {/* ================= Avatar row ================= */}
      <div className="relative px-4">
        <div className="absolute -top-[58px] left-3 rounded-full p-2" >
          <div
            className="relative h-[104px] w-[104px] overflow-hidden rounded-full border-[4px]"
            style={{ borderColor: LIME, borderStyle: next ? "dashed" : "solid", backgroundColor: "#7a2fd0" }}
          >
            {next ? (
              <div className={`${display} grid h-full w-full place-items-center text-6xl font-extrabold`} style={{ color: LIME }}>
                ?
              </div>
            ) : photo ? (
              <img src={photo} alt={name} crossOrigin="anonymous" className="h-full w-full object-cover object-top" />
            ) : (
              <div className={`${display} grid h-full w-full place-items-center text-4xl font-extrabold`}>
                {initials}
              </div>
            )}
          </div>
        </div>

        {/* Gold badge (from MemberBadge) */}
        <div className="flex h-14 items-center justify-end">
          <span
            className={`${display} rounded-md px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide`}
            style={{ background: GOLD, color: "#2a0a52" }}
          >
            {next ? "Charter Members & Coaches" : label.badge}
          </span>
        </div>
      </div>

      {/* ================= Info ================= */}
      <div className="px-4 pb-4 pt-6">
        <div className="flex justify-between items-center">
        <p className={`${display} text-sm font-extrabold  tracking-[0.05em]`} style={{ color: LIME }}>
          {next ? "Be among the" : label.title}
        </p>
 <p className=" flex items-center gap-1 text-sm font-bold uppercase tracking-wider" style={{ color: LILAC }}>
          <MapPin size={14} />
          {city}
        </p>
        </div>
        <h3 className={`${display} mt-1 text-[30px] font-extrabold leading-[1.02] tracking-[-0.02em]`}>
          {next ? "First 50" : name}
        </h3>

       

        {!next && (
          <p
            className={`${display} mt-4 inline-block px-4 py-1.5 text-lg font-extrabold `}
            style={{ backgroundColor: LIME, color: "#1c0638" }}
          >
            Come Alive With Me!
          </p>
        )}

        <p className="mt-3 text-[15px] italic leading-snug text-white/90">
          {next ? "Charter Members & Coaches of " : "Be among the founders of "}
          <span className="font-bold" style={{ color: LIME }}>
            {next ? `Purple Club ${city}.` : "India’s Active Lifestyle Movement."}
          </span>
        </p>
      </div>

      {/* ================= Buttons ================= */}
      <div className="px-2 pb-2">
        {next ? (
          <div className="[&_button]:!w-full [&_button]:!rounded-full">
            <MembershipButton session={session} />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <a
              href={SITE_URL}
              className="flex items-center justify-center rounded-full py-3 text-sm font-bold transition hover:brightness-95"
              style={{ backgroundColor: LIME, color: BODY }}
            >
              Join me
            </a>
          </div>
        )}
      </div>
    </article>
  );
}