"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ProofSection from "@/component/ProofSection";
import CityLaunchSection from "./CityLaunchSection";
import PurpleExperienceVideo from "./PurpleExperienceVideo";

gsap.registerPlugin(ScrollTrigger);
// Stops the mobile URL-bar show/hide from re-measuring and jittering
ScrollTrigger.config({ ignoreMobileResize: true });

const PANDA_SRC = "/main.png";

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

      if (
        !outer ||
        !section ||
        !videoBg ||
        !heroText ||
        !meetText ||
        !sideWrap ||
        !sideText ||
        !character ||
        !pandaImg
      ) {
        return;
      }

      // Frame 1: video + centered hero text visible. Panda + other text hidden.
      gsap.set(videoBg, { autoAlpha: 1 });
      gsap.set(heroText, { autoAlpha: 1, y: 0 });
      gsap.set(meetText, { autoAlpha: 0 });
      gsap.set(character, { autoAlpha: 0 });
      gsap.set(sideText, { autoAlpha: 0 });

      // mid       = panda pose in frame 2 (below "Meet Mojo" once it is at top)
      // end       = panda pose in frame 3
      // meetShift = how far "Meet Mojo" travels from center up to the top
      const S = {
        mid: { x: 0, y: 0, scale: 1 },
        end: { x: 0, y: 0, scale: 1 },
        meetShift: 0,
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

        // ---- "Meet Mojo": centered by CSS, then moves up to topPad
        const topPad = Math.max(72, vh * 0.1);
        const meetH = meetText.offsetHeight;
        const centeredTop = (vh - meetH) / 2;
        S.meetShift = topPad - centeredTop; // negative = up

        // ---- Frame 2: panda centred right below "Meet Mojo" (at the top)
        const top1 = topPad + meetH + 16;
        const availH1 = Math.max(120, vh - top1 - 24);
        const midH = Math.min(availH1, vh * 0.55, vw * 0.85 * ratio);
        S.mid = {
          x: vw / 2,
          y: top1 + midH / 2,
          scale: midH / baseH,
        };

        // ---- Frame 3: where the panda parks next to / above the text
        let targetH;
        let cx;
        let cy;
        if (isSide) {
          const regionW = vw * 0.44;
          targetH = Math.min(vh * 0.68, regionW * ratio);
          cx = vw * 0.5 + vw * 0.04 + regionW / 2;
          cy = vh * 0.54;
        } else {
          const sideH = sideText.offsetHeight;
          const padTop = Math.max(64, vh * 0.09);
          const availH = Math.max(110, vh - sideH - 16 - padTop);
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
        gsap.set(meetText, { autoAlpha: 0, y: 0 });
        gsap.set(sideText, { autoAlpha: 0, x: 0, y: 0 });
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
            trigger: outer, // the React-owned wrapper (was: section)
            start: "top top",
            end: () => "+=" + tl.duration() * pxPerUnit,
            scrub: isSide ? 1.5 : 0.8,
            // No pin: the section is held by CSS position: sticky,
            // so GSAP never reparents React's DOM nodes.
            invalidateOnRefresh: true,
          },
        });

        // ---- Step 1: hero (centered) moves up and disappears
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

        // ---- Step 2: "Meet Mojo" comes in at the center
        tl.fromTo(
          meetText,
          { autoAlpha: 0, y: 50 },
          { autoAlpha: 1, y: 0, duration: 1, ease: "power2.out" },
          0.7
        );

        // Hold "Meet Mojo" in the center so it can be read
        tl.to({}, { duration: 0.6 }, 1.7);

        // ---- Step 3: "Meet Mojo" moves to the top, panda fades in below
        tl.addLabel("toTop", 2.3);
        tl.to(
          meetText,
          { y: () => S.meetShift, duration: 1, ease: "power2.inOut" },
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

        // ---- Step 4: "Meet Mojo" leaves, panda moves, final text comes in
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
    <main className="w-full overflow-x-clip bg-[#6b3fa0] text-black">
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
            className="absolute inset-0 z-[99] flex items-center justify-center px-4 text-center font-sans sm:px-6"
          >
            <div className="mx-auto w-full max-w-[1000px] text-center">
              <h1 className="mx-auto max-w-4xl text-3xl font-bold leading-[0.98] tracking-[-0.04em] text-[#ffffff] md:text-3xl lg:text-5xl">
                What if <span className="text-[#d4ff3f]">Sunday became</span>{" "}
                the day you looked forward to all week?
              </h1>

              <p className="mx-auto mt-4 max-w-2xl text-[18px] font-medium leading-relaxed text-white sm:text-base md:text-md">
                Discover the joy of movement, the fun of play, the warmth of new
                friendships, and a little time just for yourself.
              </p>

              <div className="mt-[clamp(0.9rem,2.8svh,1.75rem)] flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                <PurpleExperienceVideo />
              </div>
            </div>
          </div>

          {/* FRAME 2: MEET MOJO. The wrapper centers it; GSAP moves the inner
              div from the center up to the top, then the panda appears below. */}
          <div className="pointer-events-none absolute inset-0 z-[98] flex items-center justify-center px-5 text-center font-sans sm:px-10">
            <div ref={meetTextRef} className="mx-auto w-full max-w-[760px]">
              <h2 className="text-[clamp(2rem,min(9vw,7svh),4rem)] font-bold leading-[0.98] tracking-[-0.03em] text-[#d4ff3f]">
                Meet Mojo
              </h2>
              <p className="mt-2 text-[clamp(1.1rem,min(5vw,3.6svh),1.75rem)] font-bold leading-tight text-white">
                The spark that makes you feel alive.
              </p>
              <p className="mt-3 text-base font-semibold leading-snug text-white/90 sm:text-lg">
                Playful. Curious. Confident. Full of life.
              </p>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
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
              data-[layout=side]:inset-y-0 data-[layout=side]:right-auto data-[layout=side]:flex data-[layout=side]:w-1/2 data-[layout=side]:items-center
              data-[layout=side]:px-0 data-[layout=side]:pb-0 data-[layout=side]:pl-[6%] data-[layout=side]:pr-[3%] data-[layout=side]:text-left"
          >
            <div
              ref={sideTextRef}
              className="mx-auto mb-10 w-full max-w-[720px] font-sans group-data-[layout=side]:mx-0"
            >
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-white/80 sm:text-sm">
                Your first Purple experience is on us.
              </p>
              <h2 className="mb-[1.6vh] text-[clamp(1.3rem,min(6vw,4.4svh),2.5rem)] font-bold uppercase leading-[0.98] tracking-[-0.01em] text-[#d4ff3f]">
                THE WORLD CELEBRATES COMFORT.
                <br />
                WE CELEBRATE MOVEMENT.
              </h2>
              <h2 className="text-lg leading-[1.15] tracking-[0.02em] text-white">
                Imagine a Sunday morning where you walk and run, skip and jump,
                laugh and play like you did as a child. A little time to quiet
                your mind, nourish your body and meet amazing people who share
                your love for life.
              </h2>
              <p className="mt-[1.9vh] text-lg font-bold leading-tight text-[#ccff00]">
                A little less routine. A little more life.
                <br />
                COME AS YOU ARE. COME ALIVE.
              </p>
              <a
                href={session ? "/dashboard" : "#membership"}
                className="pointer-events-auto mt-6 inline-flex items-center justify-center rounded-full border border-gray-600 bg-[#d4ff3f] px-5 py-2.5 text-sm font-semibold text-black shadow-sm transition-colors hover:bg-[#b8e02a] sm:px-8 sm:py-3.5 sm:text-[15px]"
              >
                {session ? "See Your Purple World" : "Book your purple experience"}
              </a>
            </div>
          </div>

          {/* PANDA: hidden on frame 1. Size/position are set from JS (measure). */}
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