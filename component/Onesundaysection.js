"use client";

import React, { useState, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Crown,
  Heart,
  Zap,
  RotateCw,
  MapPin,
  CalendarDays,
} from "lucide-react";
import Image from "next/image";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import MembershipButton from "./MembershipButton";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap" });
const display = bricolage.className;

const CITY_LAUNCHES = [
  { id: "kota", city: "Kota", date: "Soon", shortDate: "soon" },
  { id: "hyderabad", city: "Hyderabad", date: "Soon", shortDate: "soon" },
  { id: "delhi", city: "Delhi", date: "Soon", shortDate: "soon" },
  { id: "varanasi", city: "Varanasi", date: "Soon", shortDate: "soon" },
  { id: "mumbai", city: "Mumbai", date: "Soon", shortDate: "soon" },
  { id: "pryagraj", city: "Prayagraj", date: "Soon", shortDate: "soon" },
];

const plans = [
  {
    id: "charter-membership",
    number: "01",
    title: "Charter Membership",
    subtitle: "Be part of the beginning.",
    price: "₹14,999",
    period: "/yearly",
    priceNote: "Charter membership",
    label: "FOUNDING CREW",
    character: Crown,
    image: "/main.png",
    benefits: [
      "Everything included in regular Membership",
      "Motivation and accountability to keep showing up",
      "Access to Monthly Charter Members Meeting",
      "Special recognition across Purple Clubs anywhere in India",
    ],
    footer: "Make your Purple journey count.",
    available: true,
    bg: "#d90d7d",
    fg: "#ffffff",
    muted: "rgba(255,255,255,0.88)",
    sticker: "#ccff00",
    btnBg: "#ccff00",
    btnText: "#14051f",
    divider: "rgba(255,255,255,0.3)",
    tilt: "md:-rotate-[1.5deg]",
  },
  {
    id: "charter-coach",
    number: "02",
    title: "Charter Coach",
    subtitle: "Lead the movement.",
    price: "₹14,999",
    period: "/yearly",
    priceNote: "Only for Kayapalat Active Coaches",
    label: "COACH SQUAD",
    character: Zap,
    image: "/medi.png",
    benefits: [
      "Everything included in regular Membership",
      "Motivation and accountability to keep showing up",
      "Access to 4 exclusive Charter Member meetings",
      "Special recognition across Purple Clubs anywhere in India",
      "Exclusive eligibility for Kayapalat Active Coaches",
    ],
    footer: "Move people. Build community.",
    available: true,
    bg: "#ccff00",
    fg: "#14051f",
    muted: "rgba(20,5,31,0.8)",
    sticker: "#ffffff",
    btnBg: "#6b3fa0",
    btnText: "#ffffff",
    divider: "rgba(20,5,31,0.2)",
    tilt: "md:rotate-[1.5deg]",
  },
  {
    id: "purple-membership",
    number: "03",
    title: "Purple Membership",
    subtitle: "Your Sundays, upgraded.",
    price: "₹1,499",
    period: "/monthly",
    priceNote: "Your regular Purple journey",
    label: "YOUR NEXT CHAPTER",
    character: Heart,
    image: "/runn.png",
    benefits: [
      "Purple kit, T-shirt, shaker, and handband",
      "4 guided Sunday experiences",
      "Body composition assessment & consultation",
      "Access to the Purple community",
      "Gift purple experience to your loved ones for free",
      "Inspirer to Icon journey recognition",
    ],
    footer: "Small steps. Big energy.",
    available: true,
    bg: "#14051f",
    fg: "#ffffff",
    muted: "rgba(255,255,255,0.78)",
    sticker: "#ccff00",
    btnBg: "#ccff00",
    btnText: "#14051f",
    divider: "rgba(255,255,255,0.2)",
    tilt: "md:-rotate-[1deg]",
  },
];

const faceBase =
  "absolute inset-0 flex h-full flex-col rounded-[28px] border-[3px] border-black p-5 shadow-[8px_8px_0_0_#000]";

const ctaClass =
  "inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full border-[3px] border-black px-4 py-2.5 text-sm font-extrabold shadow-[3px_3px_0_0_#000] transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black/40";

function PlanCTA({ plan, session }) {
  if (!plan.available) {
    return (
      <button
        type="button"
        disabled
        className={`${ctaClass} cursor-not-allowed opacity-90 hover:translate-y-0`}
        style={{ backgroundColor: plan.btnBg, color: plan.btnText }}
      >
        Opening Soon
        <ArrowRight size={16} strokeWidth={2.6} />
      </button>
    );
  }

  return (
    <MembershipButton
      planId={plan.id}
      planName={plan.title}
      price={Number(String(plan.price).replace(/[^0-9]/g, ""))}
      session={session}
      priceLabel={plan.price}
      priceNote={plan.priceNote}
      buttonText="Get Membership"
      className={ctaClass}
      style={{ backgroundColor: plan.btnBg, color: plan.btnText }}
    />
  );
}

function FlipButton({ plan, onClick, label }) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      aria-label={label}
      className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-[3px] border-black bg-white text-black shadow-[3px_3px_0_0_#000] transition-transform hover:rotate-45 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black/40"
    >
      <RotateCw size={18} strokeWidth={2.6} />
    </button>
  );
}

function PlanCard({ plan, session, reduceMotion }) {
  const [flipped, setFlipped] = useState(false);
  const [hoverCapable, setHoverCapable] = useState(false);
  const Icon = plan.character;

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setHoverCapable(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  return (
    <div className={`mx-auto w-full max-w-[340px] ${plan.tilt}`}>
      <motion.article
        className="relative cursor-pointer"
        style={{ perspective: 1200 }}
        onHoverStart={() => hoverCapable && setFlipped(true)}
        onHoverEnd={() => hoverCapable && setFlipped(false)}
        onClick={(event) => {
          if (event.target.closest("a, button")) return;
          if (!hoverCapable) setFlipped((v) => !v);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") setFlipped(false);
        }}
        aria-label={`${plan.title}. ${flipped ? "Details visible" : "Tap to see details"}`}
      >
        <motion.div
          className="relative h-[420px] w-full"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={
            reduceMotion ? { duration: 0 } : { duration: 0.7, ease: [0.22, 1, 0.36, 1] }
          }
          style={{ transformStyle: "preserve-3d", WebkitTransformStyle: "preserve-3d" }}
        >
          {/* FRONT */}
          <div
            className={faceBase}
            style={{
              backgroundColor: plan.bg,
              color: plan.fg,
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              pointerEvents: flipped ? "none" : "auto",
            }}
            aria-hidden={flipped}
          >
            {/* Pop-out image: breaks out of the top-right of the card */}
            <div className="pointer-events-none absolute -right-4 -top-16 z-20 h-[200px] w-[180px]">
              <Image
                src={plan.image}
                alt={`${plan.title} membership`}
                fill
                sizes="180px"
                className="object-contain object-bottom drop-shadow-[6px_6px_0_rgba(255,255,255,0.85)]"
              />
            </div>

            <div
              className="relative z-10 flex h-12 w-12 -rotate-6 items-center justify-center rounded-2xl border-[3px] border-black shadow-[3px_3px_0_0_#000]"
              style={{ backgroundColor: plan.sticker, color: "#14051f" }}
            >
              <Icon size={22} strokeWidth={2.4} />
            </div>

            <div className="relative z-10 mt-auto">
              <span
                className="inline-flex -rotate-2 rounded-full border-[3px] border-black px-3 py-1 text-[10px] font-extrabold tracking-[0.08em] shadow-[3px_3px_0_0_#000]"
                style={{ backgroundColor: plan.sticker, color: "#14051f" }}
              >
                {plan.label}
              </span>

              <h3
                className={`${display} mt-4 max-w-[85%] text-[32px] font-extrabold leading-[0.95] tracking-[-0.035em]`}
              >
                {plan.title}
              </h3>

              <p className="mt-2 text-sm" style={{ color: plan.muted }}>
                {plan.subtitle}
              </p>

              <div className="mt-3 flex items-end gap-1">
                <span className={`${display} text-3xl font-extrabold tracking-tight`}>
                  {plan.price}
                </span>
                <span className="mb-1 text-xs font-semibold" style={{ color: plan.muted }}>
                  {plan.period}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <PlanCTA plan={plan} session={session} />
                <FlipButton
                  plan={plan}
                  label="Show membership details"
                  onClick={() => setFlipped(true)}
                />
              </div>
            </div>
          </div>

          {/* BACK */}
          <div
            className={faceBase}
            style={{
              backgroundColor: plan.bg,
              color: plan.fg,
              transform: "rotateY(180deg)",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              pointerEvents: flipped ? "auto" : "none",
            }}
            aria-hidden={!flipped}
          >
            <div className="flex shrink-0 items-start justify-between gap-3">
              <div className="min-w-0">
                <span
                  className="inline-flex rounded-lg border-2 border-black px-2.5 py-1 text-[10px] font-extrabold"
                  style={{ backgroundColor: plan.sticker, color: "#14051f" }}
                >
                  Purple Club · {plan.number}
                </span>
                <h3
                  className={`${display} mt-3 text-2xl font-extrabold leading-[1] tracking-[-0.03em]`}
                >
                  {plan.title}
                </h3>
                <p className="mt-1 text-xs" style={{ color: plan.muted }}>
                  {plan.priceNote}
                </p>
              </div>
            </div>

            <ul
              className="mt-4 min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain border-t-2 border-dashed pr-1 pt-4 [scrollbar-width:thin]"
              style={{ borderColor: plan.divider }}
            >
              {plan.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2.5">
                  <span
                    className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-black"
                    style={{ backgroundColor: plan.sticker, color: "#14051f" }}
                  >
                    <Check size={11} strokeWidth={3.2} />
                  </span>
                  <span className="text-sm leading-snug" style={{ color: plan.muted }}>
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>

            <p className={`${display} mt-3 shrink-0 text-sm font-semibold`} style={{ color: plan.muted }}>
              {plan.footer}
            </p>

            <div className="mt-3 flex shrink-0 items-center gap-2">
              <PlanCTA plan={plan} session={session} />
              <FlipButton
                plan={plan}
                label="Return to card front"
                onClick={() => setFlipped(false)}
              />
            </div>
          </div>
        </motion.div>
      </motion.article>
    </div>
  );
}

export default function OneSundaySection({ session }) {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="membership"
      className={`${dmSans.className} relative w-full overflow-hidden bg-[#6b3fa0] px-4 py-16 text-white sm:px-6 sm:py-20 lg:pb-48`}
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* Section heading */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mt-4 inline-flex items-center gap-2 border-b border-white/30 px-4 py-2 text-lg uppercase tracking-[0.08em] text-[#fdfff8]">
            Find your Purple
          </div>

          <h2
            className={`${display} mt-4 text-[40px] font-extrabold leading-[0.92] tracking-[-0.05em] sm:text-6xl lg:text-7xl`}
          >
            One Sunday can be
            <span className="block text-[#d4ff3f]">the beginning.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-3xl font-semibold text-base leading-8 text-white/80 sm:text-2xl">
            More than a Sunday. Find your people, build your motivation, and
            become part of a movement that keeps you coming back.
          </p>
        </motion.div>

        {/* City launches */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="mx-auto mt-8 max-w-4xl sm:mt-10"
        >
          <p className="mb-3 text-center text-[10px] font-bold uppercase tracking-[0.14em] text-[#d4ff3f] sm:text-xs">
           Upcoming Cities </p>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 sm:gap-3">
            {CITY_LAUNCHES.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-center gap-2.5 rounded-xl border border-white/20 bg-white/10 px-2 py-2.5 text-center backdrop-blur-sm sm:px-4 sm:py-3 sm:text-left"
              >
                <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#d4ff3f] text-[#291044] sm:flex">
                  <MapPin size={18} />
                </span>
                <div className="min-w-0">
                  <h3 className={`${display} truncate text-sm font-bold tracking-tight text-white sm:text-base`}>
                    {item.city}
                  </h3>
                  <p className="mt-0.5 flex items-center justify-center gap-1 text-[10px] text-white/75 sm:justify-start sm:text-xs">
                    <CalendarDays size={12} className="hidden shrink-0 text-[#d4ff3f] sm:block" />
                    <span className="sm:hidden">{item.shortDate}</span>
                    <span className="hidden sm:inline">{item.date}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Membership cards — extra top space + row gap so pop-out images have room */}
        <div className="mt-20 grid grid-cols-1 items-start gap-x-0 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              className="w-full min-w-0"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.55, delay: index * 0.12, ease: "easeOut" }}
            >
              <PlanCard plan={plan} session={session} reduceMotion={reduceMotion} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}