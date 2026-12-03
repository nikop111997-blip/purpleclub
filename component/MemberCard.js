
"use client";

import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import MembershipButton from "./MembershipButton";

const PLAN_LABEL = {
  CHARTER_COACH: {
    title: "CHARTER COACH",
    badge: "CHARTER COACHES",
  },
  CHARTER_MEMBERSHIP: {
    title: "CHARTER MEMBER",
    badge: "CHARTER MEMBERS",
  },
};

const LIME = "#c6f432";

function nameSizeClass(name = "") {
  if (name.length <= 14) return "text-[82px]";
  if (name.length <= 20) return "text-[70px]";
  return "text-[58px]";
}



function Logo() {
  return (
    <div className="absolute inset-x-0 top-[85px]">

      {/* Main Purple Club Logo */}
      <div className="flex justify-center">
        <img
          src="/light.png"
          alt="Purple Club"
          className="h-[100px] w-auto object-contain"
        />
      </div>

      {/* BY Kayapalat - aligned right below main logo */}
      <div className="absolute left-1/2 top-[105px] flex -translate-x-[-100px] items-center gap-2">
        <span className="text-[28px] font-medium text-white">
          By
        </span>

        <img
          src="https://admin.kayapalat.in/_next/image?url=%2Flogo.avif&w=384&q=75"
          alt="Kayapalat"
          className="h-[50px] w-auto object-contain"
        />
      </div>

    </div>
  );
}


function Background() {
  return (
    <>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#2c0750_0%,#4a0f8c_22%,#6a1db0_48%,#4a0a86_72%,#2f0556_100%)]" />

      <div className="absolute right-0 top-0 h-[18px] w-[520px] rounded-bl-[60px] bg-[#a3b83a] opacity-85" />

      <div className="absolute bottom-0 left-0 h-[18px] w-[520px] rounded-tr-[60px] bg-[#a3b83a] opacity-85" />
    </>
  );
}

function Underline() {
  return (
    <svg
      className="absolute left-[270px] top-[495px] h-[42px] w-[580px]"
      viewBox="0 0 580 42"
      fill="none"
    >
      <path
        d="M5 30 Q280 -12 575 28 Q300 12 5 30Z"
        fill={LIME}
      />
      <path
        d="M20 33 Q280 2 550 30"
        stroke={LIME}
        strokeWidth="3"
        opacity=".6"
      />
    </svg>
  );
}

function PhotoFrame({ photo, name, next, initials }) {
  return (
    <div
      className={`absolute left-[275px] top-[592px] h-[665px] w-[610px] overflow-hidden rounded-[22px] border-[8px] ${
        next
          ? "border-dashed border-[#c6f432]/80"
          : "border-[#c6f432]"
      }`}
    >
      {next ? (
        <div className="relative grid h-full w-full place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_38%,#7a2fd0_0%,#3a0a6e_55%,#1e0340_100%)]">
          <div className="absolute bottom-0 h-[55%] w-[85%] rounded-t-[48%] bg-[#18032e] opacity-90" />

          <div className="absolute top-[110px] h-[235px] w-[235px] rounded-full bg-[#18032e] opacity-90" />

          <div className="relative z-10 font-sans text-[320px] font-black leading-none text-[#c6f432] drop-shadow-[0_0_35px_rgba(198,244,50,0.55)]">
            ?
          </div>
        </div>
      ) : photo ? (
        <img
          src={photo}
          alt={name}
          crossOrigin="anonymous"
          className="h-full w-full object-cover object-bottom"
        />
      ) : (
        <div className="grid h-full w-full place-items-center bg-[#7a2fd0] font-sans text-[200px] font-extrabold">
          {initials}
        </div>
      )}
    </div>
  );
}

function MemberBadge({ badge }) {
  return (
    <svg
      className="absolute left-[128px] top-[1080px] h-[212px] w-[212px]"
      viewBox="0 0 200 200"
    >
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6dc8a" />
          <stop offset=".5" stopColor="#b88a2a" />
          <stop offset="1" stopColor="#f3d27a" />
        </linearGradient>

        <radialGradient id="pur" cx=".5" cy=".4" r=".7">
          <stop offset="0" stopColor="#5b1fa3" />
          <stop offset="1" stopColor="#2a0a52" />
        </radialGradient>
      </defs>

      <circle cx="100" cy="100" r="98" fill="url(#gold)" />

      <circle
        cx="100"
        cy="100"
        r="90"
        fill="url(#pur)"
        stroke="#f3d27a"
        strokeWidth="2"
      />

      {/* ORIGINAL PURPLE CLUB ICON */}
      <path
        d="M100 38c-22 0-34 12-30 24 4 10 22 8 30 4 12-6 30 2 24 18-6 14-30 22-48 26 28 4 54-6 62-26 8-22-12-46-38-46z"
        fill="#fbeab0"
      />

      <text
        x="100"
        y="126"
        textAnchor="middle"
        className="font-sans"
        fontWeight="800"
        fontSize="21"
        fill="#f6dc8a"
      >
        PURPLE CLUB
      </text>

      <path
        d="M44 136 H156"
        stroke="#f3d27a"
        strokeWidth="1.5"
      />

      <rect
        x="30"
        y="146"
        width="140"
        height="24"
        rx="4"
        fill="url(#gold)"
      />

      <text
        x="100"
        y="162.5"
        textAnchor="middle"
        className="font-sans"
        fontWeight="800"
        fontSize="12"
        fill="#2a0a52"
        textLength="118"
        lengthAdjust="spacingAndGlyphs"
      >
        {badge}
      </text>
    </svg>
  );
}

function Mojo() {
  return (
    <>


      <img
        src="/mojo.png"
        alt="Mojo"
        className="absolute left-[765px] top-[899px] w-[250px]"
      />
    </>
  );
}

function MemberContent({ name, city, label }) {
  return (
    <>
      <div className="absolute inset-x-0 top-[1365px] text-center">
        <div className="font-sans text-[64px] font-extrabold leading-none tracking-[3px] text-[#c6f432]">
          {label.title}
        </div>

        <div
          className={`mt-[18px] px-[50px] font-sans font-extrabold uppercase leading-[1.05] tracking-[2px] ${nameSizeClass(name)}`}
        >
          {name}
        </div>

        <div className="mt-[16px] font-sans text-[38px] font-extrabold uppercase leading-none tracking-[3px] text-[#c9a0f5]">
          {city}
        </div>
      </div>

      <div className="absolute left-[160px] top-[1630px] flex h-[100px] w-[790px] items-center justify-center bg-[#c6f432] font-sans text-[60px] font-extrabold tracking-[2px] text-[#1c0638] [clip-path:polygon(6%_0,100%_0,97%_100%,0_100%)]">
        Come Alive With Me!
      </div>

      <div className="absolute inset-x-0 top-[1790px] text-center font-sans text-[38px] font-medium italic tracking-[3px]">
        Be among the founders of
      </div>

      <div className="absolute inset-x-0 top-[1852px] text-center font-sans text-[38px] font-extrabold italic tracking-[2px] text-[#c6f432]">
        India's Active Lifestyle Movement.
      </div>
    </>
  );
}

function NextContent({ session }) {
  return (
    <>
      {/* Centered Hero Message */}
      <div className="absolute inset-x-0 top-[950px] -translate-y-1/2 px-[80px] text-center">
        <div className="font-sans text-[80px] font-bold uppercase leading-none tracking-[4px] text-white">
          Be Among the
        </div>

        <div className="mt-[10px] font-sans text-[330px] font-extrabold leading-none tracking-[4px] text-[#c6f432]">
          FIRST 50
        </div>

        <div className="mt-[20px] font-sans text-[64px] font-bold uppercase leading-tight tracking-[3px] text-white">
          Charter Members &amp; Coaches
        </div>
      </div>

     

      {/* Membership Button */}
      <div className="absolute left-1/2 top-[1650px] flex h-[130px] w-[850px] -translate-x-1/2 items-center justify-center">
        <div className="w-full [&_button]:!h-[140px] [&_button]:!w-full [&_button]:!text-[36px]">
          <MembershipButton session={session} />
        </div>
      </div>
    </>
  );
}

export default function MemberCard({
  name = "",
  city = "",
  photo,
  plan,
  cardRef,
  next = false,
  session,
}) {
  const label =
    PLAN_LABEL[plan] ?? PLAN_LABEL.CHARTER_MEMBERSHIP;

  const [authOpen, setAuthOpen] = useState(false);
  const initials = name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("");

  return (
    <div
      ref={cardRef}
      className="relative h-[2220px] w-[1180px] shrink-0 overflow-hidden bg-[#2c0750] font-sans text-white"
    >
      <Background />

      <Logo />

      {next ? (
        <NextContent session={session} />
      ) : (
        <>
          <div className="absolute inset-x-0 top-[290px] text-center font-sans text-[205px] font-bold leading-none tracking-[-8px]">
            I'M IN.
          </div>

          <Underline />

          <svg
            className="absolute left-[150px] top-[622px] h-[70px] w-[70px]"
            viewBox="0 0 100 100"
          >
            <path
              d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0Z"
              fill={LIME}
            />
          </svg>

          <PhotoFrame
            photo={photo}
            name={name}
            initials={initials}
            next={false}
          />

          <MemberBadge badge={label.badge} />

          <Mojo />

          <MemberContent
            name={name}
            city={city}
            label={label}
          />
        </>
      )}

      <div className="absolute inset-x-0 top-[1980px] text-center font-sans text-[40px] font-medium leading-none">
        www.purpleclub.in
      </div>
    </div>
  );
}
