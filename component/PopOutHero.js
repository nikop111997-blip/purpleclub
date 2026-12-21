"use client";

import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { Plus } from "lucide-react";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
});

/**
 * Pop-out hero card.
 * For the "breaking out of the frame" effect, `image` must be a cut-out PNG
 * with a transparent background (e.g. remove the background from /cits.jpg).
 */
export default function PopOutHero({
  image = "/home.png",
  name = "Purple Club member",
  words = ["Show.", "Up.", "Shine."],
  tagline = "Your first Purple Sunday is on us.",
  ctaText = "Book your free experience",
  ctaHref = "/#membership",
}) {
  return (
    <section
      className={`${dmSans.className} w-full bg-[#5c3f9e] px-4 pb-20 pt-24 sm:px-0 md:pb-24 md:pt-36`}
    >
      <div className="relative mx-auto max-w-[1400px]">
        {/* Lime card (no overflow-hidden here, so the person can pop out) */}
        <div className="relative min-h-[660px] rounded-[28px] bg-[#5c3f9e] border-2 border-white/20 backdrop-blur-2xl shadow-2xl  md:min-h-[480px]">
       

          {/* Text */}
          <div className="relative z-20 flex flex-col justify-center px-7 pt-10 sm:px-12 md:max-w-[56%]  md:py-14">
            <h1
              className={`${bricolage.className} text-[48px] font-extrabold leading-[0.88] tracking-[-0.05em] text-[#d4ff3f] sm:text-[88px] lg:text-[84px]`}
            >
             Welcome to the Purple Club {name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()}
            </h1>

            <p className="mt-6 max-w-xl text-lg font-semibold text-white sm:text-2xl">
              {tagline}
            </p>

            <a
              href={ctaHref}
              className="mt-8 inline-flex w-fit items-center border rounded-full bg-[#d4ff3f] px-8 sm:px-12 py-4 text-lg sm:text-xl font-bold text-[#000] transition hover:-translate-y-0.5 hover:bg-[#5c3f9e] hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#5c3f9e]/40"
            >
              {ctaText}
            </a>
          </div>

          {/* Person: pops out above the top edge and past the bottom */}
          <img
            src={image}
            alt={name}
            className="absolute bottom-[-40px] left-1/2 z-10 h-[340px] w-auto -translate-x-1/2 object-contain object-bottom drop-shadow-[0_24px_30px_rgba(20,5,31,0.35)] sm:h-[400px] md:bottom-[-48px] md:left-auto md:right-[-5%] md:h-[124%] md:translate-x-0"
          />
        </div>
      </div>
    </section>
  );
}