
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bricolage_Grotesque,
  DM_Sans,
} from "next/font/google";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export default function NotFound() {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowContent(true);
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#35104e]">

      {/* Panda Video */}
      <video
        src="/202.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 z-0 h-full w-full object-cover"
      />

      {/* Background Overlay */}
      <div className="absolute inset-0 z-[1] bg-black/10" />

      {/* Center Content */}
      <div
        className={`absolute left-1/2 top-1/2 z-10 flex w-[90%] max-w-[650px] -translate-x-1/2 flex-col items-center text-center text-white transition-all duration-1000 ease-out ${
          showContent
            ? "-translate-y-1/2 opacity-100"
            : "translate-y-[-40%] opacity-0"
        }`}
      >
        {/* Error Label */}
        <span
          className={`${dmSans.className} mb-5 rounded-full border border-white/25 bg-white/10 px-5 py-2 text-xs font-bold tracking-[0.3em] backdrop-blur-md`}
        >
          Not Found
        </span>

        {/* Main Heading */}
        <h1
          className={`${bricolage.className} text-5xl font-extrabold leading-[1.05] tracking-[-0.04em] sm:text-6xl md:text-7xl`}
        >
          You came to
          <br />
          <span className="text-[#B9D63B]">
            the wrong path.
          </span>
        </h1>

        {/* Description */}
        <p
          className={`${dmSans.className} mt-6 max-w-md text-sm leading-7 text-white/80 sm:text-base`}
        >
          Looks like you've wandered somewhere
          you shouldn't be. Let's get you back home.
        </p>

        {/* Home Button */}
        <Link
          href="/"
          className={`${dmSans.className} group mt-9 inline-flex items-center gap-5 rounded-full bg-[#B9D63B] px-8 py-4 text-sm font-bold text-[#35104e] shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white`}
        >
          Move to Home

          <span className="text-xl transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
            ↗
          </span>
        </Link>
      </div>

    </main>
  );
}
