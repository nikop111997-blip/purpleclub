"use client";

import React, { useEffect, useRef } from "react";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ProofSection from "@/component/ProofSection";
import CityLaunchSection from "./CityLaunchSection";
import PurpleExperienceVideo from "./PurpleExperienceVideo";
import SakuraRain from "./SakuraRain";

// Fonts: Bricolage Grotesque = chunky, playful display face for headings.
//        DM Sans = clean, friendly body face that stays readable on phones.
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const body = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
const DISPLAY = "font-[family-name:var(--font-display)]";

gsap.registerPlugin(ScrollTrigger);
// Stops the mobile URL-bar show/hide from re-measuring and jittering
ScrollTrigger.config({ ignoreMobileResize: true });

const PANDA_SRC = "/main.png";

// Height of the fixed navbar on phones + a little breathing room.
// "Meet Mojo" stops below this so the navbar never covers it.
// Increase it if your navbar is taller.
const MOBILE_NAV_OFFSET = 104;

const YOUTUBE_ID = "RaeGnFAYQBs";
const YOUTUBE_SRC =
  `https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}` +
  `?autoplay=1&mute=1&controls=0&loop=1&playlist=${YOUTUBE_ID}` +
  `&playsinline=1&modestbranding=1&rel=0&disablekb=1&iv_load_policy=3`;

// Scroll distance (px) per unit of timeline.
const PX_PER_UNIT_SIDE = 500;
const PX_PER_UNIT_STACK = 280;

// SIDE  = wide landscape screens: text on the left, panda on the right.
// STACK = everything else: panda on top, text underneath.
const SIDE_QUERY = "(min-width: 900px) and (min-aspect-ratio: 5/4)";
const STACK_QUERY = "not all and (min-width: 900px) and (min-aspect-ratio: 5/4)";

// Static trait badges placed around the panda (frame 2 only).
// Positions pull inward on phones so badges never get clipped by the screen edge.
const TRAITS = [
  { label: "Playful",      pos: "left-[-4%] top-[6%] sm:left-[-14%] sm:top-[8%]",         rot: -8, style: "bg-[#d4ff3f] text-black" },
  { label: "Curious",      pos: "right-[-4%] top-[16%] sm:right-[-14%] sm:top-[18%]",     rot: 6,  style: "bg-white text-black" },
  { label: "Confident",    pos: "left-[-6%] bottom-[24%] sm:left-[-16%]",                 rot: 5,  style: "border-2 border-[#d4ff3f] bg-[#6b3fa0] text-[#d4ff3f]" },
  { label: "Full of life", pos: "right-[-4%] bottom-[8%] sm:right-[-12%] sm:bottom-[10%]", rot: -6, style: "bg-[#ff5ca8] text-white" },
];

function PopText({ text }) {
  let i = 0;
  return (
    <span aria-label={text}>
      {text.split(" ").map((word, w, words) => (
        <span key={w} aria-hidden="true">
          <span className="inline-block whitespace-nowrap">
            {[...word].map((ch) => (
              <span
                key={i}
                className="inline-block group-hover:[animation:pop_0.45s_ease-out_both] motion-reduce:group-hover:[animation:none]"
                style={{ animationDelay: `${i++ * 45}ms` }}
              >
                {ch}
              </span>
            ))}
          </span>
          {w < words.length - 1 && " "}
        </span>
      ))}
    </span>
  );
}

export default function HomePage({ session }) {
  const outerRef = useRef(null); // React-owned scroll-space wrapper
  const animationSectionRef = useRef(null); // sticky section
  const videoBgRef = useRef(null);
  const heroTextRef = useRef(null);
  const meetTextRef = useRef(null);
  const sideWrapRef = useRef(null);
  const sideTextRef = useRef(null);
  const characterRef = useRef(null);
  const pandaImgRef = useRef(null);
  const badgesRef = useRef(null);
  const logosRef = useRef(null);
  const refreshedRef = useRef(false);

  const refreshOnce = () => {
    if (refreshedRef.current) return;
    refreshedRef.current = true;
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  useEffect(() => {
    const img = pandaImgRef.current;
    if (img && img.complete && img.naturalWidth) refreshOnce();
  }, []);

  // Re-measure once web fonts have loaded (text height changes the layout math)
  useEffect(() => {
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }, []);

  useGSAP(
    () => {
      const outer = outerRef.current;
      const section = animationSectionRef.current;
      const videoBg = videoBgRef.current;
      const heroText = heroTextRef.current;
      const meetText = meetTextRef.current;
      const sideWrap = sideWrapRef.current;
      const sideText = sideTextRef.current;
      const character = characterRef.current;
      const pandaImg = pandaImgRef.current;
      const badges = badgesRef.current;

      if (
        !outer ||
        !section ||
        !videoBg ||
        !heroText ||
        !meetText ||
        !sideWrap ||
        !sideText ||
        !character ||
        !pandaImg ||
        !badges
      ) {
        return;
      }

      // Frame 1: video + centered hero text visible. Panda + other text hidden.
      gsap.set(videoBg, { autoAlpha: 1 });
      gsap.set(heroText, { autoAlpha: 1, y: 0 });
      gsap.set(meetText, { autoAlpha: 0 });
      gsap.set(character, { autoAlpha: 0 });
      gsap.set(sideText, { autoAlpha: 0 });

      // mid       = panda pose in frame 2 (below the small "Meet Mojo")
      // end       = panda pose in frame 3
      // meetShift = how far "Meet Mojo" travels from center up to the top
      // meetScale = final size of "Meet Mojo" once the panda is shown
      const S = {
        mid: { x: 0, y: 0, scale: 1 },
        end: { x: 0, y: 0, scale: 1 },
        meetShift: 0,
        meetScale: 1,
      };

      const measure = (isSide) => {
        const vw = section.clientWidth;
        const vh = section.clientHeight;

        const ratio =
          pandaImg.naturalWidth && pandaImg.naturalHeight
            ? pandaImg.naturalHeight / pandaImg.naturalWidth
            : 1;

        const baseW = isSide ? Math.min(vw * 0.42, 640) : Math.min(vw * 0.8, 440);
        const baseH = baseW * ratio;
        gsap.set(character, { width: baseW });

        // "Meet Mojo": centered by CSS, then moves up to topPad and shrinks
        // topPad is the gap from the top of the screen (smaller = text sits higher)
        // On phones it starts below the fixed navbar so the heading isn't hidden.
        const topPad = isSide
          ? Math.max(56, vh * 0.08)
          : MOBILE_NAV_OFFSET + Math.max(8, vh * 0.015);
        const meetH = meetText.offsetHeight; // offsetHeight ignores transforms
        S.meetScale = isSide ? 0.55 : 0.62; // bigger number = bigger text
        const centeredTop = (vh - meetH) / 2;
        // negative = up (works because the transform origin is the top edge)
        S.meetShift = topPad - centeredTop;

        // Frame 2: panda below the (now smaller) "Meet Mojo"
        // On phones: leave room for the top badges and center the panda
        // in the remaining space so there's no empty gap at the bottom.
        const gapBelowHeading = isSide ? 16 : Math.max(48, vh * 0.07);
        const bottomPad = isSide ? 24 : Math.max(28, vh * 0.05);
        const top1 = topPad + meetH * S.meetScale + gapBelowHeading;
        const availH1 = Math.max(120, vh - top1 - bottomPad);
        const midH = Math.min(
          availH1,
          isSide ? vh * 0.55 : vh * 0.62,
          vw * 0.85 * ratio
        );
        S.mid = {
          x: vw / 2,
          y: isSide ? top1 + midH / 2 : top1 + availH1 / 2,
          scale: midH / baseH,
        };

        // Frame 3: where the panda parks next to / above the text
        let targetH;
        let cx;
        let cy;
        if (isSide) {
          const regionW = vw * 0.44;
          targetH = Math.min(vh * 0.68, regionW * ratio);
          cx = vw * 0.5 + vw * 0.04 + regionW / 2;
          cy = vh * 0.54;
        } else {
          // Real space the text block takes from the bottom of the screen:
          // its own height + its bottom margin + the wrapper's bottom padding.
          // (Using only offsetHeight under-counts this and causes overlap.)
          const textCS = getComputedStyle(sideText);
          const wrapCS = getComputedStyle(sideWrap);
          const textBlockH =
            sideText.offsetHeight +
            (parseFloat(textCS.marginBottom) || 0) +
            (parseFloat(wrapCS.paddingBottom) || 0);

          const padTop = Math.max(32, vh * 0.05);
          const gap = 20; // breathing room between panda and text
          // The panda must fit above the text. If the screen is very short it
          // shrinks (down to 70px) rather than overlapping.
          const availH = Math.max(70, vh - textBlockH - gap - padTop);
          targetH = Math.min(availH, vh * 0.42, vw * 0.7 * ratio);
          cx = vw / 2;
          cy = padTop + (availH - targetH) / 2 + targetH / 2;
        }
        S.end = { x: cx, y: cy, scale: targetH / baseH };
      };

      const build = (isSide) => {
        sideWrap.dataset.layout = isSide ? "side" : "stack";

        gsap.set(videoBg, { autoAlpha: 1 });
        gsap.set(heroText, { autoAlpha: 1, y: 0 });
        gsap.set(meetText, {
          autoAlpha: 0,
          y: 0,
          scale: 1,
          transformOrigin: "50% 0%",
        });
        gsap.set(sideText, { autoAlpha: 0, x: 0, y: 0 });
        gsap.set(badges, { autoAlpha: 1 });
        gsap.set(character, {
          left: 0,
          top: 0,
          xPercent: -50,
          yPercent: -50,
          autoAlpha: 0,
          transformOrigin: "50% 50%",
        });

        measure(isSide);
        gsap.set(character, {
          x: S.mid.x,
          y: S.mid.y,
          scale: S.mid.scale,
        });

        const pxPerUnit = isSide ? PX_PER_UNIT_SIDE : PX_PER_UNIT_STACK;

        let tl; // assigned below

        // Outer wrapper height = one viewport (the sticky section) + scroll distance
        const setOuterHeight = () => {
          if (!tl) return;
          outer.style.height = `${
            section.offsetHeight + tl.duration() * pxPerUnit
          }px`;
        };

        const onRefreshInit = () => {
          measure(isSide);
          gsap.set(character, {
            x: S.mid.x,
            y: S.mid.y,
            scale: S.mid.scale,
          });
          setOuterHeight();
        };
        ScrollTrigger.addEventListener("refreshInit", onRefreshInit);

        tl = gsap.timeline({
          scrollTrigger: {
            trigger: outer,
            start: "top top",
            end: () => "+=" + tl.duration() * pxPerUnit,
            scrub: isSide ? 1.5 : 0.8,
            // No pin: the section is held by CSS position: sticky,
            // so GSAP never reparents React's DOM nodes.
            invalidateOnRefresh: true,
          },
        });

        // Step 1: hero (centered) moves up and disappears
        tl.to(
          heroText,
          {
            autoAlpha: 0,
            y: () => -section.clientHeight * 0.35,
            duration: 1,
            ease: "power2.inOut",
          },
          0
        );

        // Video background fades out together with the hero text
        tl.to(videoBg, { autoAlpha: 0, duration: 1, ease: "power2.inOut" }, 0.2);

        // Step 2: "Meet Mojo" comes in at the center
        tl.fromTo(
          meetText,
          { autoAlpha: 0, y: 50 },
          { autoAlpha: 1, y: 0, duration: 1, ease: "power2.out" },
          0.7
        );

        // Hold "Meet Mojo" in the center so it can be read
        tl.to({}, { duration: 0.6 }, 1.7);

        // Step 3: "Meet Mojo" moves to the top AND shrinks,
        // panda (with badges) fades in below
        tl.addLabel("toTop", 2.3);
        tl.to(
          meetText,
          {
            y: () => S.meetShift,
            scale: () => S.meetScale,
            duration: 1,
            ease: "power2.inOut",
          },
          "toTop"
        );
        tl.fromTo(
          character,
          {
            autoAlpha: 0,
            x: () => S.mid.x,
            y: () => S.mid.y + 40,
            scale: () => S.mid.scale * 0.85,
          },
          {
            autoAlpha: 1,
            x: () => S.mid.x,
            y: () => S.mid.y,
            scale: () => S.mid.scale,
            duration: 1,
            ease: "power2.out",
          },
          "toTop+=0.4"
        );

        // Hold the panda frame
        tl.to({}, { duration: 0.6 }, 3.7);

        // Step 4: "Meet Mojo" leaves, badges fade out, panda moves,
        // final text comes in
        tl.addLabel("frame3", 4.3);
        tl.to(
          meetText,
          {
            autoAlpha: 0,
            y: () => S.meetShift - 60,
            duration: 0.8,
            ease: "power2.inOut",
          },
          "frame3"
        );
        // Trait badges are not shown in frame 3
        tl.to(
          badges,
          { autoAlpha: 0, duration: 0.5, ease: "power2.out" },
          "frame3"
        );
        tl.to(
          character,
          {
            x: () => S.end.x,
            y: () => S.end.y,
            scale: () => S.end.scale,
            duration: 1.5,
            ease: "power3.inOut",
          },
          "frame3"
        );
        tl.fromTo(
          sideText,
          { autoAlpha: 0, x: isSide ? -70 : 0, y: isSide ? 0 : 30 },
          { autoAlpha: 1, x: 0, y: 0, duration: 1, ease: "power2.out" },
          "frame3+=0.55"
        );

        // Short hold so the last frame can be read before the section scrolls away
        tl.to({}, { duration: 0.7 });

        // Now that the timeline length is known, size the scroll space
        setOuterHeight();
        const raf = requestAnimationFrame(() => ScrollTrigger.refresh());

        return () => {
          cancelAnimationFrame(raf);
          ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
          outer.style.height = "";
        };
      };

      const mm = gsap.matchMedia();
      mm.add(SIDE_QUERY, () => build(true));
      mm.add(STACK_QUERY, () => build(false));

      return () => {
        mm.revert();
      };
    },
    { scope: outerRef }
  );

  return (
    <main
      className={`${display.variable} ${body.variable} w-full overflow-x-clip bg-[#6b3fa0] font-[family-name:var(--font-body)] text-black antialiased`}
    >
      
      {/* Scroll-space wrapper (height is set from JS). Do NOT add overflow
          hidden/auto to this or any ancestor, or sticky will stop working. */}
      <div ref={outerRef} className="relative w-full">
        <section
          ref={animationSectionRef}
          className="sticky top-0 h-[100svh] min-h-[540px] w-full overflow-hidden bg-[#6b3fa0]"
        >
          {/* FRAME 1 BACKGROUND VIDEO */}
          <div
            ref={videoBgRef}
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#6b3fa0]"
          >
            <iframe
              src={YOUTUBE_SRC}
              title="Background video"
              allow="autoplay; encrypted-media"
              tabIndex={-1}
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 border-0"
              style={{
                width: "max(100vw, calc(100svh * 16 / 9))",
                height: "max(100svh, calc(100vw * 9 / 16))",
                transform: "translate(-50%, -50%) scale(1.15)",
              }}
            />
            {/* Purple overlay so the white text stays readable */}
            <div className="absolute inset-0 bg-[#6b3fa0]/90" />
          </div>

          {/* FRAME 1: HERO, vertically + horizontally centered (no panda) */}
          <div
            ref={heroTextRef}
            className="absolute inset-0 z-[99] flex items-center justify-center px-5 text-center sm:px-8"
          >
           
            <div className="mx-auto w-full max-w-[1180px] text-center">
              <h1
                className={`${DISPLAY} mx-auto max-w-7xl text-balance text-4xl font-extrabold leading-[1.18] tracking-[-0.035em] text-white md:text-6xl lg:text-7xl`}
              >
                What If{" "}
                <span className="group inline-block rotate-[-4deg] cursor-default mb-4 rounded-full border bg-[#d4ff3f] px-8 py-1 text-black">
                  <PopText text="Sunday Became" />
                </span>{" "}
                The Day You Looked Forward To All Week?
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-[1.05rem] font-medium leading-relaxed text-white/95 sm:text-lg md:text-xl">
                Discover the joy of movement, the fun of play, the warmth of new
                friendships, and a little time just for yourself.
              </p>

              <div className="mt-[clamp(1.1rem,3svh,1.75rem)] flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                <PurpleExperienceVideo />
              </div>
            </div>
          </div>

          {/* FRAME 2: MEET MOJO. The wrapper centers it; GSAP moves the inner
              div from the center up to the top (and shrinks it), then the
              panda appears below. */}
          <div className="pointer-events-none absolute inset-0 z-[98] flex items-center justify-center px-5 text-center sm:px-10">
          
            <div ref={meetTextRef} className="mx-auto w-full max-w-[1180px]">
              <h2
                className={`${DISPLAY} whitespace-nowrap text-[clamp(2.2rem,min(15vw,12svh),10rem)] font-extrabold leading-[0.88] tracking-[-0.045em] text-[#d4ff3f] sm:text-[clamp(4rem,min(13vw,28svh),15rem)] sm:leading-[0.95]`}
              >
                Meet Mojo
              </h2>
              <p
                className={`${DISPLAY} mt-4 text-[clamp(1.4rem,min(7vw,3.8svh),1.9rem)] font-bold leading-tight text-white`}
              >
                The spark that makes you feel alive.
              </p>
              <p className="mx-auto mt-2 max-w-xl text-[0.95rem] leading-relaxed text-white/85 sm:text-base">
                MOJO is nothing but the spirit that lives within all of us.
              </p>
            </div>
          </div>

          {/* FRAME 3: FINAL TEXT
              The wrapper only positions the text (no transforms), GSAP
              animates the inner div. */}
          <div
            ref={sideWrapRef}
            data-layout="stack"
            className="group pointer-events-none absolute inset-x-0 bottom-0 z-30 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-center sm:px-10
              data-[layout=side]:inset-y-0 data-[layout=side]:right-auto data-[layout=side]:flex data-[layout=side]:w-2/3 data-[layout=side]:items-center
              data-[layout=side]:px-0 data-[layout=side]:pb-0 data-[layout=side]:pl-[6%] data-[layout=side]:pr-[3%] data-[layout=side]:text-left"
          >
            <div
              ref={sideTextRef}
              className="mx-auto mb-6 w-full max-w-[920px] group-data-[layout=side]:mx-0 sm:mb-10"
            >
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/85 sm:text-sm">
                Your first Purple experience is on us.
              </p>
              <h2
                className={`${DISPLAY} mb-[2.9vh] text-balance text-[clamp(1.3rem,min(6.4vw,9.2svh),3.6rem)] font-extrabold leading-[0.98] tracking-[-0.015em] text-[#d4ff3f]`}
              >
                The World Celebrates Comfort.
                <br />
                We Celebrate Movement.
              </h2>
              <p className="text-[0.95rem] leading-snug text-white sm:text-lg sm:leading-[1.3]">
                Imagine a Sunday morning where you walk and run, skip and jump,
                laugh and play like you did as a child. A little time to quiet
                your mind, nourish your body and meet amazing people who share
                your love for life.
              </p>
              <p
                className={`${DISPLAY} mt-[2.6vh] text-base font-bold leading-tight text-[#ccff00] sm:text-2xl`}
              >
                A Little Less Routine. A Little More Life.
                <br />
                COME AS YOU ARE. COME ALIVE.
              </p>
              <a
                href={session ? "/dashboard" : "#membership"}
                className="pointer-events-auto mt-5 inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#d4ff3f] px-7 py-3 text-base font-bold text-black shadow-lg transition-colors hover:bg-[#b8e02a] active:scale-[0.98] sm:mt-6 sm:px-9 sm:py-3.5"
              >
                {session ? "See Your Purple World" : "Book your purple experience"}
              </a>
            </div>
          </div>

          {/* PANDA + trait badges. Hidden on frame 1.
              Size/position are set from JS (measure). The badges wrapper is a
              child of the panda, so it moves and scales with it, but it is
              faded out separately when frame 3 begins. */}
          <div
            ref={characterRef}
            className="pointer-events-none absolute left-0 top-0 z-20 w-[min(80vw,420px)] max-w-none will-change-transform"
          >
            <img
              ref={pandaImgRef}
              src={PANDA_SRC}
              alt=""
              draggable="false"
              decoding="async"
              loading="eager"
              onLoad={refreshOnce}
              onError={() => {
                gsap.set(characterRef.current, { autoAlpha: 0 });
              }}
              className="block h-auto w-full select-none"
            />

            {/* Trait badges: visible in frame 2 only */}
            <div ref={badgesRef} className="absolute inset-0">
              {TRAITS.map((t) => (
                <span
                  key={t.label}
                  aria-hidden="true"
                  className={`${DISPLAY} absolute ${t.pos} whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-extrabold shadow-lg sm:px-8 sm:py-3 sm:text-xl md:px-10 md:py-4 md:text-2xl ${t.style}`}
                  style={{ transform: `rotate(${t.rot}deg)` }}
                >
                  {t.label}
                </span>
              ))}
            </div>
            <span className="sr-only">Playful. Curious. Confident. Full of life.</span>
          </div>
        </section>
      </div>

      <section ref={logosRef} className="relative z-10 w-full bg-[#6b3fa0]">
        <ProofSection session={session} />
      </section>
      <CityLaunchSection session={session} />
    </main>
  );
}