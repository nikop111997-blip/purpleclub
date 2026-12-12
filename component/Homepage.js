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
ScrollTrigger.config({ ignoreMobileResize: true });

const PANDA_SRC = "/main.png";
const MOBILE_NAV_OFFSET = 104;

const YOUTUBE_ID = "V7EhNKvbjJo";
const YOUTUBE_SRC =
  `https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}` +
  `?autoplay=1&mute=1&controls=0&loop=1&playlist=${YOUTUBE_ID}` +
  `&playsinline=1&modestbranding=1&rel=0&disablekb=1&iv_load_policy=3`;

const PX_PER_UNIT_SIDE = 500;
const PX_PER_UNIT_STACK = 280;

const SIDE_QUERY = "(min-width: 900px) and (min-aspect-ratio: 5/4)";
const STACK_QUERY =
  "not all and (min-width: 900px) and (min-aspect-ratio: 5/4)";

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
  const outerRef = useRef(null);
  const animationSectionRef = useRef(null);
  const videoBgRef = useRef(null);
  const heroTextRef = useRef(null);
  const meetTextRef = useRef(null);
  const sideWrapRef = useRef(null);
  const sideTextRef = useRef(null);
  const characterRef = useRef(null);
  const pandaImgRef = useRef(null);
  const bubbleRef = useRef(null);
  const refreshedRef = useRef(false);

  const refreshOnce = () => {
    if (refreshedRef.current) return;

    refreshedRef.current = true;

    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  useEffect(() => {
    const img = pandaImgRef.current;

    if (img && img.complete && img.naturalWidth) {
      refreshOnce();
    }
  }, []);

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
      const bubble = bubbleRef.current;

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
        !bubble
      ) {
        return;
      }

      gsap.set(videoBg, { autoAlpha: 1 });
      gsap.set(heroText, { autoAlpha: 1, y: 0 });
      gsap.set(meetText, { autoAlpha: 0 });
      gsap.set(character, { autoAlpha: 0 });
      gsap.set(sideText, { autoAlpha: 0 });
      gsap.set(bubble, { autoAlpha: 0, scale: 0.3 });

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

        const baseW = isSide
          ? Math.min(vw * 0.42, 640)
          : Math.min(vw * 0.8, 440);

        const baseH = baseW * ratio;

        gsap.set(character, { width: baseW });

        const topPad = isSide
          ? Math.max(56, vh * 0.08)
          : MOBILE_NAV_OFFSET + Math.max(8, vh * 0.015);

        const meetH = meetText.offsetHeight;

        S.meetScale = isSide ? 0.55 : 0.62;

        const centeredTop = (vh - meetH) / 2;

        S.meetShift = topPad - centeredTop;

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

        let targetH;
        let cx;
        let cy;

        if (isSide) {
          const regionW = vw * 0.44;

          targetH = Math.min(vh * 0.68, regionW * ratio);

          cx = vw * 0.5 + vw * 0.04 + regionW / 2;
          cy = vh * 0.54;
        } else {
          const textCS = getComputedStyle(sideText);
          const wrapCS = getComputedStyle(sideWrap);

          const textBlockH =
            sideText.offsetHeight +
            (parseFloat(textCS.marginBottom) || 0) +
            (parseFloat(wrapCS.paddingBottom) || 0);

          const padTop = Math.max(32, vh * 0.05);
          const gap = 20;

          const availH = Math.max(
            70,
            vh - textBlockH - gap - padTop
          );

          targetH = Math.min(availH, vh * 0.42, vw * 0.7 * ratio);

          cx = vw / 2;
          cy = padTop + (availH - targetH) / 2 + targetH / 2;
        }

        S.end = {
          x: cx,
          y: cy,
          scale: targetH / baseH,
        };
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

        gsap.set(character, {
          left: 0,
          top: 0,
          xPercent: -50,
          yPercent: -50,
          autoAlpha: 0,
          transformOrigin: "50% 50%",
        });

        gsap.set(bubble, {
          autoAlpha: 0,
          scale: 0.3,
          y: 15,
          transformOrigin: "0% 100%",
        });

        measure(isSide);

        gsap.set(character, {
          x: S.mid.x,
          y: S.mid.y,
          scale: S.mid.scale,
        });

        const pxPerUnit = isSide
          ? PX_PER_UNIT_SIDE
          : PX_PER_UNIT_STACK;

        let tl;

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

        ScrollTrigger.addEventListener(
          "refreshInit",
          onRefreshInit
        );

        tl = gsap.timeline({
          scrollTrigger: {
            trigger: outer,
            start: "top top",
            end: () => "+=" + tl.duration() * pxPerUnit,
            scrub: isSide ? 1.5 : 0.8,
            invalidateOnRefresh: true,
          },
        });

        // FRAME 1: Hero disappears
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

        tl.to(
          videoBg,
          {
            autoAlpha: 0,
            duration: 1,
            ease: "power2.inOut",
          },
          0.2
        );

        // FRAME 2: Meet Mojo appears
        tl.fromTo(
          meetText,
          { autoAlpha: 0, y: 50 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            ease: "power2.out",
          },
          0.7
        );

        tl.to({}, { duration: 0.6 }, 1.7);

        // Heading moves to top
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

        // Panda appears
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

        // Speech bubble appears above panda
        tl.fromTo(
          bubble,
          {
            autoAlpha: 0,
            scale: 0.3,
            y: 15,
          },
          {
            autoAlpha: 1,
            scale: 1,
            y: 0,
            duration: 0.6,
            ease: "back.out(1.7)",
            immediateRender: false,
          },
          "toTop+=1.1"
        );

        // Hold panda and bubble together
        tl.to({}, { duration: 2.2 }, 3.7);

        // FRAME 3
        tl.addLabel("frame3", 5.1);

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

        // Bubble disappears
        tl.to(
          bubble,
          {
            autoAlpha: 0,
            scale: 0.7,
            y: 10,
            duration: 0.4,
            ease: "power2.out",
          },
          "frame3"
        );

        // Panda moves to final position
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

        // Final text appears
        tl.fromTo(
          sideText,
          {
            autoAlpha: 0,
            x: isSide ? -70 : 0,
            y: isSide ? 0 : 30,
          },
          {
            autoAlpha: 1,
            x: 0,
            y: 0,
            duration: 1,
            ease: "power2.out",
          },
          "frame3+=0.55"
        );

        tl.to({}, { duration: 0.7 });

        setOuterHeight();

        const raf = requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });

        return () => {
          cancelAnimationFrame(raf);

          ScrollTrigger.removeEventListener(
            "refreshInit",
            onRefreshInit
          );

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

            <div className="absolute inset-0 bg-[#6b3fa0]/90" />
          </div>

          {/* FRAME 1 HERO */}
          <div
            ref={heroTextRef}
            className="absolute inset-0 z-[99] flex items-center justify-center px-5 text-center sm:px-8"
          >
            <div className="mx-auto w-full max-w-[1180px] text-center">
              <h1
                className={`${DISPLAY} mx-auto max-w-7xl text-balance text-4xl font-extrabold leading-[1.18] tracking-[-0.035em] text-white md:text-6xl lg:text-7xl`}
              >
                What If{" "}
                <span className="group mb-4 inline-block rotate-[-4deg] cursor-default rounded-full border bg-[#d4ff3f] px-8 py-1 text-black">
                  <PopText text="Sunday Became" />
                </span>{" "}
                The Day You Looked Forward To All Week?
              </h1>

              <p className="mx-auto mt-5 max-w-4xl text-[1.05rem] font-semibold leading-8 text-white/95 sm:text-lg md:text-3xl md:leading-12">
                Discover the joy of movement, the fun of play, the warmth of new
                friendships, and a little time just for yourself.
              </p>

              <div className="mt-[clamp(1.1rem,3svh,1.75rem)] flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                <PurpleExperienceVideo />
              </div>
            </div>
          </div>

          {/* FRAME 2 MEET MOJO */}
          <div className="pointer-events-none absolute inset-0 z-[98] flex items-center justify-center px-5 text-center sm:px-10">
            <div
              ref={meetTextRef}
              className="mx-auto w-full max-w-[1180px]"
            >
              <h2
                className={`${DISPLAY} whitespace-nowrap text-[clamp(2.2rem,min(15vw,12svh),10rem)] font-extrabold leading-[0.88] tracking-[-0.045em] text-[#d4ff3f] sm:text-[clamp(4rem,min(13vw,28svh),12rem)] sm:leading-[0.95]`}
              >
                Meet Mojo
              </h2>

              <p
                className={`${DISPLAY} mt-4 text-3xl font-bold leading-tight text-white sm:text-5xl`}
              >
                The spark that makes you feel alive.
              </p>

              <p className="mx-auto mt-2 text-3xl font-bold leading-relaxed text-white sm:text-4xl">
                The spirit that lives within all of us.
              </p>
            </div>
          </div>

          {/* FRAME 3 FINAL TEXT (left-aligned in both layouts) */}
          <div
            ref={sideWrapRef}
            data-layout="stack"
            className="group pointer-events-none absolute inset-x-0 bottom-0 z-30 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-left sm:px-10
              data-[layout=side]:inset-y-0 data-[layout=side]:right-auto data-[layout=side]:flex data-[layout=side]:w-2/3 data-[layout=side]:items-center
              data-[layout=side]:px-0 data-[layout=side]:pb-0 data-[layout=side]:pl-[6%] data-[layout=side]:pr-[3%]"
          >
            <div
              ref={sideTextRef}
              className="mb-6 w-full max-w-[920px] sm:mb-10"
            >
              <p className="mb-2 text-md font-semibold uppercase tracking-wide text-white/85 sm:text-lg">
                Your first Purple experience is on us.
              </p>

              <h2
                className={`${DISPLAY} mb-[2.9vh] text-balance text-[clamp(1.3rem,min(6.4vw,9.2svh),3.6rem)] font-extrabold leading-[0.98] tracking-[-0.015em] text-[#d4ff3f]`}
              >
                The World Celebrates Comfort.
                <br />
                We Celebrate Movement.
              </h2>

              <p className="text-lg font-semibold leading-snug text-white sm:text-lg sm:leading-[1.3]">
                Imagine a Sunday morning where you walk and run, skip and jump,
                laugh and play like you did as a child. A little time to quiet
                your mind, nourish your body and meet amazing people who share
                your love for life.
              </p>

              <p
                className={`${DISPLAY} mt-[2.6vh] text-xl font-bold leading-tight text-[#ccff00] sm:text-2xl`}
              >
                A Little Less Routine. A Little More Life.
                <br />
                COME AS YOU ARE. COME ALIVE.
              </p>

              <a
                href={session ? "/dashboard" : "#membership"}
                className="pointer-events-auto mt-5 inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#d4ff3f] px-7 py-3 text-base font-bold text-black shadow-lg transition-colors hover:bg-[#b8e02a] active:scale-[0.98] sm:mt-6 sm:px-9 sm:py-3.5"
              >
                {session
                  ? "See Your Purple World"
                  : "Book your purple experience"}
              </a>
            </div>
          </div>

          {/* PANDA + SPEECH BUBBLE */}
          <div
            ref={characterRef}
            className="pointer-events-none absolute left-0 top-0 z-40 w-[min(80vw,420px)] max-w-none will-change-transform"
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

            {/* COMIC STYLE SPEECH BUBBLE */}
            <div
              ref={bubbleRef}
              className={`
                absolute
                -right-10 top-[-25%]
                sm:right-[80%] sm:top-[-5%]
                z-50
                w-[clamp(220px,30vw,350px)]
                pointer-events-none
              `}
              style={{
                transformOrigin: "50% 80%",
                filter: "drop-shadow(5px 7px 0px rgba(0,0,0,0.9))",
              }}
            >
              <svg
                viewBox="0 0 340 245"
                className="h-auto w-full"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="
                    M 70 30
                    C 82 10, 115 5, 140 20
                    C 165 -2, 210 2, 226 25
                    C 260 12, 295 32, 296 65
                    C 330 78, 330 122, 305 140
                    C 310 170, 285 193, 260 187
                    C 250 215, 220 225, 190 210
                    C 165 232, 125 223, 110 205
                    C 75 220, 43 195, 48 165
                    C 15 150, 15 110, 40 92
                    C 27 65, 43 38, 70 30
                    Z
                  "
                  fill="white"
                  stroke="black"
                  strokeWidth="5"
                  strokeLinejoin="round"
                />

                {/* Speech tail */}
                <path
                  d="M 230 190 Q 250 225 245 242 Q 270 218 270 183"
                  fill="white"
                  stroke="black"
                  strokeWidth="5"
                  strokeLinejoin="round"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center px-[13%] pb-[9%] text-center">
                <span className="text-[clamp(18px,2vw,25px)] font-black leading-tight text-black">
                  Hi! Welcome to
                </span>

                <span className="mt-1 text-[clamp(25px,2.8vw,36px)] font-black leading-[1.05] tracking-tight text-[#6b3fa0]">
                  Purple Club!
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="relative z-10 w-full bg-[#6b3fa0]">
        <ProofSection session={session} />
      </section>

      <CityLaunchSection session={session} />
    </main>
  );
}