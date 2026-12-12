"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";

gsap.registerPlugin(ScrollTrigger);

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
});

const display = bricolage.className;

export default function PurpleClub({ session }) {
  const containerRef = useRef(null);
  const runnerImage = "/run.png";

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // DESKTOP ONLY: pinned full-screen slice animation
      mm.add("(min-width: 768px)", () => {
        const slices = gsap.utils.toArray(".image-slice");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "+=150%",
            scrub: 0.5,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.to(slices, {
          xPercent: 100,
          rotation: 15,
          duration: 1,
          ease: "power1.inOut",
          stagger: { amount: 1 },
        });

        tl.to(
          slices,
          {
            rotation: 0,
            duration: 1,
            ease: "power1.in",
          },
          1
        );

        return () => {
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      });

      // No GSAP animation or pinning on mobile
    }, container);

    const refresh = () => ScrollTrigger.refresh();

    window.addEventListener("load", refresh);
    const timer = window.setTimeout(refresh, 300);

    return () => {
      window.removeEventListener("load", refresh);
      window.clearTimeout(timer);
      ctx.revert();
    };
  }, []);

  const bookingHref = session ? "/dashboard" : "#membership";
  const slices = Array.from({ length: 100 }, (_, i) => i);

  return (
    <section
      ref={containerRef}
      className={`${dmSans.className} relative w-full border-t border-gray-950 bg-[#d4ff3f] text-gray-900 md:h-screen md:min-h-screen`}
    >
      <style jsx global>{`
        .image-slice {
          display: block;
          flex: 0 0 auto;
          width: 50vw;
          height: 1vh;
          background-size: 50vw 100vh;
          background-position: center var(--bg-pos-desktop);
          background-repeat: no-repeat;
          will-change: transform;
        }

        @media (prefers-reduced-motion: reduce) {
          .image-slice {
            will-change: auto;
          }
        }
      `}</style>

      {/* CONTENT LAYOUT */}
      <div className="relative flex w-full flex-col md:absolute md:inset-0 md:flex-row">
        {/* PANEL 2 — FIRST ON MOBILE, RIGHT ON DESKTOP (big type) */}
        <div className="order-1 flex w-full flex-col items-start justify-center border-b-2 border-black bg-[#d4ff3f] px-6 py-14 sm:px-10 md:order-2 md:h-full md:w-1/2 md:border-b-0 md:border-l md:px-12 md:py-10 lg:px-16">
          <h3
            className={`${display} mb-5 max-w-2xl text-5xl font-extrabold leading-[0.9] tracking-[-0.045em] text-[#6b3fa0] sm:text-6xl lg:text-6xl`}
          >
            What Happens on a Purple Sunday?
          </h3>

          <h4
            className={`${display} mb-4 max-w-xl text-2xl font-bold leading-tight tracking-tight text-gray-900 sm:text-3xl lg:text-4xl`}
          >
            90 minutes that make your whole week feel better.
          </h4>

          <p className="mb-6 max-w-lg font-semibold leading-8 text-gray-800 text-xl lg:text-2xl">
            No machines. No mirrors. No judgement.
            <br className="hidden sm:block" />
            Just fresh air, good company and four ways to come alive.
          </p>

          <p
            className={`${display} font-extrabold tracking-tight text-[#6b3fa0] text-xl lg:text-2xl`}
          >
            Come as you are. Come alive with us.
          </p>

          <a
            href={bookingHref}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#6b3fa0] bg-[#6b3fa0] px-7 py-3.5 text-sm font-bold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#552d87] sm:text-base lg:text-lg"
          >
            Book Your Free Purple Experience
            <ArrowRight size={20} />
          </a>
        </div>

        {/* STATIC IMAGE — SECOND ON MOBILE ONLY */}
        <div
          className="relative order-2 block h-[50vh] min-h-[300px] w-full shrink-0 bg-cover bg-center bg-no-repeat md:hidden"
          style={{ backgroundImage: `url("${runnerImage}")` }}
          role="img"
          aria-label="Purple Club runner"
        />

        {/* PANEL 1 — THIRD ON MOBILE, LEFT ON DESKTOP */}
        <div className="order-3 flex min-h-[50vh] w-full flex-col items-start justify-center bg-[#d4ff3f] px-6 py-12 sm:px-10 md:order-1 md:h-full md:min-h-0 md:w-1/2 md:px-12 md:py-0 lg:px-24">
          <h3
            className={`${display} mb-3 max-w-2xl text-3xl font-extrabold  leading-[0.95] tracking-[-0.04em] text-[#6b3fa0] sm:text-4xl md:mb-4 md:text-6xl`}
          >
            Your First Sunday Starts With A Hello
          </h3>

          <h2
            className={`${display} mb-3 text-2xl font-bold tracking-tight text-gray-800 sm:text-xl md:mb-6 md:text-4xl`}
          >
            Your first Purple experience is on us.
          </h2>

          <p className="max-w-[400px] leading-8 font-semibold text-gray-800 text-xl md:max-w-md md:text-2xl">
            We will welcome you, help you find your pace and introduce you to
            the people around you. Move together, pause together, refuel, and
            leave with a few more familiar faces.
          </p>

          <a
            href={bookingHref}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-black bg-[#6b3fa0] px-6 py-4 text-sm font-bold text-white transition-colors hover:bg-purple-400 md:mt-8 md:px-8 md:py-4 md:text-base"
          >
            Book your free purple experience
            <ArrowRight size={20} />
          </a>
        </div>
      </div>

      {/* DESKTOP ANIMATED IMAGE SLICES */}
      <div className="pointer-events-none absolute inset-0 z-10 hidden flex-col overflow-hidden md:flex">
        {slices.map((i) => (
          <div
            key={i}
            className="image-slice origin-center rounded-r-2xl shadow-lg"
            style={{
              backgroundImage: `url("${runnerImage}")`,
              "--bg-pos-desktop": `-${i}vh`,
            }}
          />
        ))}
      </div>
    </section>
  );
}