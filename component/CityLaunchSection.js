"use client";

import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";

import {
  HeartHandshake,
  Users,
  MoveUpRight,
  BellRing,
  Crown,
  Zap,
  X,
  Check,
  ArrowUpRight,
} from "lucide-react";

import NotifyCityModal from "./NotifyCityModal";
import MembershipButton from "@/component/MembershipButton";
import AuthModal from "./AuthModal";

// Fonts (must be called at module scope)
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
});

const display = bricolage.className;

const cities = [
  "Kota",
  "Hyderabad",
  "Delhi NCR",
  "Varanasi",
  "Prayagraj",
  "Mumbai",
];

const opportunities = [
  {
    id: "member",
    icon: HeartHandshake,
    title: "Charter Member",
    description:
      "Be among the founding members helping bring Purple Club to your city.",
    button: "Become a Founding Member",
    label: "FOUNDING COMMUNITY",
    number: "01",
    bg: "#d90d7d",
    fg: "#fff",
    muted: "#fff",
    sticker: "#ccff00",
    chip: "#ccff00",
    chipText: "#000",
    btnBg: "#ccff00",
    btnText: "#000",
    stroke: "#6b3fa0",
    tilt: "md:-rotate-[1.5deg]",
  },
  {
    id: "coach",
    icon: Users,
    title: "Charter Coach",
    description:
      "Help create, lead and grow Purple Club experiences in your city.",
    button: "Become a Charter Coach",
    label: "LEAD THE MOVEMENT",
    number: "02",
    bg: "#6b3fa0",
    fg: "#ffffff",
    muted: "rgba(255,255,255,0.8)",
    sticker: "#ccff00",
    chip: "#ccff00",
    chipText: "#14051f",
    btnBg: "#ccff00",
    btnText: "#14051f",
    stroke: "#ccff00",
    tilt: "md:rotate-[1.5deg]",
  },
];

const PLANS = [
  {
    id: "charter-membership",
    title: "Charter Membership",
    subtitle: "Volunteer and Contribute to a cause.",
    price: "₹14,999",
    priceNote: "Charter membership",
    label: "FOUNDING CREW",
    character: Crown,
    benefits: [
      "Everything included in regular Membership with yearly access",
      "Motivation and accountability to keep showing up",
      "Access to Charter Members monthly lunch meetings",
      "Special recognition across Purple Clubs anywhere in India",
    ],
  },
  {
    id: "charter-coach",
    title: "Charter Coach",
    subtitle: "Lead the movement.",
    price: "₹14,999",
    priceNote: "Only For Kayapalat certified Coaches",
    label: "COACH SQUAD",
    character: Zap,
    benefits: [
      "Everything included in regular Membership with yearly access",
      "Motivation and accountability to keep showing up",
      "Access to 4 exclusive Charter Member meetings",
      "Special recognition across Purple Clubs anywhere in India",
      "Exclusive eligibility for Kayapalat Active Coaches",
    ],
  },
  {
    id: "purple-membership",
    title: "Purple Membership",
    subtitle: "Become a Regular Purple Member",
    price: "₹1,499",
    priceNote: "Purple membership",
    label: "FOUNDING CREW",
    character: Crown,
    benefits: [
      "Purple kit, T-shirt, shaker, and handband",
      "4 guided Sunday experiences",
      "Body composition assessment & consultation",
      "Access to the Purple community",
      "Gift purple experience to your loved ones for free",
      "Inspirer to Icon journey recognition",
    ],
  },
];

export default function CityLaunchSection({ session }) {
  const [authOpen, setAuthOpen] = useState(false);
  const [showNotifyForm, setShowNotifyForm] = useState(false);
  const [showPlanSelector, setShowPlanSelector] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState("charter-membership");

  const closeNotifyForm = useCallback(() => {
    setShowNotifyForm(false);
  }, []);

  const openPlanSelector = (planId = "charter-membership") => {
    setSelectedPlanId(planId);
    setShowPlanSelector(true);
  };

  const selectedPlan = PLANS.find((plan) => plan.id === selectedPlanId);

  return (
    <>
      <section
        className={`${dmSans.className} relative isolate flex min-h-screen items-center overflow-x-clip border-y border-dashed bg-[#ccff00] px-4 py-20 text-white`}
      >
        <div className="relative mx-auto w-full min-w-0 max-w-340">
          {/* Header */}
          <header className="mb-16 max-w-7xl sm:mb-10 lg:mb-7">
            <div
              className={`${display} mb-8 w-fit max-w-full py-1 text-[clamp(2.5rem,13vw,4rem)] font-bold leading-[0.95] tracking-[-0.03em] text-[#6b3fa0] sm:text-8xl sm:leading-12`}
            >
              Historic Opportunity
            </div>

            <h4
              className={`${display} mt-4 mb-4 text-2xl leading-[1.1] tracking-[-0.02em] text-black sm:mb-8 sm:text-4xl sm:font-semibold sm:leading-[0.94]`}
            >
              Join a movement that elevates your life and{" "}
              <span>the lives of those around you.</span>
            </h4>

            <p className="mt-4 max-w-4xl text-lg text-black/80 sm:text-2xl lg:mt-4">
              Join India’s multi-city active lifestyle movement as a{" "}
              <strong>‘Founding Member’</strong>, or as the{" "}
              <strong>‘Founding Coach’</strong> who brings it to your city.
            </p>
          </header>

          {/* Opportunity cards */}
          <div className="mt-16 grid grid-cols-1 gap-8 px-0 sm:px-4 md:grid-cols-2 lg:gap-10">
            {opportunities.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.id}
                  className={`group relative flex min-h-[340px] min-w-0 flex-col overflow-hidden rounded-[32px] border-[3px] border-black p-5 shadow-[8px_8px_0_0_#000] transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:rotate-0 hover:shadow-[14px_14px_0_0_#000] motion-reduce:transition-none sm:p-8 ${item.tilt}`}
                  style={{ backgroundColor: item.bg, color: item.fg }}
                >
                  {/* Top row */}
                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <div
                      className="flex h-14 w-14 shrink-0 -rotate-6 items-center justify-center rounded-2xl border-[3px] border-black shadow-[3px_3px_0_0_#000] transition-transform duration-200 group-hover:rotate-6 motion-reduce:transition-none"
                      style={{ backgroundColor: item.sticker, color: "#14051f" }}
                    >
                      <Icon size={26} strokeWidth={2.4} />
                    </div>

                    <span
                      className="rotate-3 rounded-full border-[3px] border-black px-3 py-1.5 text-[10px] font-extrabold tracking-[0.08em] shadow-[3px_3px_0_0_#000] sm:text-[11px]"
                      style={{ backgroundColor: item.sticker, color: "#14051f" }}
                    >
                      {item.label}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="relative z-10 mt-8">
                    <span
                      className="inline-flex rounded-lg border-2 border-black px-2.5 py-1 text-[10px] font-extrabold"
                      style={{ backgroundColor: item.chip, color: item.chipText }}
                    >
                      Purple Club · {item.number}
                    </span>

                    <h2
                      className={`${display} mt-4 max-w-[85%] text-4xl font-extrabold leading-[0.92] tracking-[-0.035em] sm:text-5xl`}
                    >
                      {item.title}
                      {item.id === "coach" && (
                        <span
                          className="ml-1 inline-block align-top text-2xl"
                          style={{ color: item.chip }}
                        >
                          *
                        </span>
                      )}
                    </h2>

                    <p
                      className="mt-4 text-sm leading-relaxed sm:max-w-[80%] sm:text-xl"
                      style={{ color: item.muted }}
                    >
                      {item.description}
                    </p>
                  </div>

                  {/* CTA */}
                  <div className="relative z-10 mt-auto pt-8">
                    <button
                      type="button"
                      onClick={() =>
                        openPlanSelector(
                          item.id === "coach"
                            ? "charter-coach"
                            : "charter-membership"
                        )
                      }
                      className="inline-flex min-h-14 w-full items-center justify-between gap-3 rounded-full border px-4 py-3 text-left text-sm font-extrabold transition-all duration-150 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#000] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-black/40 active:translate-x-1 active:translate-y-1 active:shadow-none sm:px-5 sm:text-base"
                      style={{ backgroundColor: item.btnBg, color: item.btnText }}
                    >
                      {item.button}
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-black bg-white text-black transition-transform duration-200 group-hover:rotate-45">
                        <MoveUpRight size={16} strokeWidth={2.6} />
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Upcoming cities */}
          <section className="px-0 pb-12 pt-36 text-black sm:px-6 md:px-12 lg:px-4">
            <div className="mx-auto max-w-[1400px]">
              <div className="mb-12 flex flex-col justify-between gap-8 md:flex-row md:items-end">
                <div>
                  <p className="mb-5 text-xs font-semibold uppercase tracking-[0.35em]">
                    <span className="mr-3 inline-block h-px w-8 bg-black align-middle" />
                    Our Expansion
                  </p>

                  <h3
                    className={`${display} text-[clamp(2.25rem,12vw,3rem)] font-bold leading-[1.05] tracking-tight md:text-6xl lg:text-7xl`}
                  >
                    Upcoming Cities
                  </h3>
                </div>

                <p className="max-w-lg text-base font-semibold text-black/80 md:text-xl">
                  We’re growing our presence and getting closer to you. New
                  cities, new opportunities, and the same commitment to
                  excellence.
                </p>
              </div>

              <div className="border-t border-black">
                {cities.map((city, index) => (
                  <motion.a
                    key={city}
                    href={`/cities/${city.toLowerCase().replace(/\s+/g, "-")}`}
                    initial={{ opacity: 0, y: 25 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.08 }}
                    className="group flex cursor-pointer items-center justify-between gap-4 border-b border-black/20 py-7 md:py-9"
                  >
                    <div className="flex min-w-0 items-center gap-4 sm:gap-6 md:gap-12">
                      <span className="text-xs font-medium text-black/40">
                        0{index + 1}
                      </span>

                      <h3
                        className={`${display} text-2xl font-bold tracking-tight transition-transform duration-300 group-hover:translate-x-3 md:text-4xl lg:text-5xl`}
                      >
                        {city}
                      </h3>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden text-[14px] font-bold uppercase tracking-[0.2em] text-black/80 sm:block">
                        {city==='Kota' ? '03 Jan 2027' : 'Upcoming'}
                      </span>

                      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-black/20 transition-all duration-300 group-hover:bg-black group-hover:text-white md:h-12 md:w-12">
                        <ArrowUpRight size={20} />
                      </div>
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>
          </section>

          {/* Notification CTA */}
          <div className="mt-0 flex flex-col items-start sm:items-center justify-between gap-5 border-t border-white/20 pt-7 text-center sm:flex-row sm:text-left lg:mt-8 lg:pt-6">
            <div className="w-full min-w-0">
              <p
                className={`${display} text-3xl font-bold tracking-tight text-black sm:text-5xl`}
              >
                Can’t find your city? No problem, lead the movement in your
                city.
              </p>
              <p className="mb-8 mt-8 text-sm font-semibold text-[#242324] sm:text-3xl">
                Be part of the founding charter of your city.
              </p>

              <button
                type="button"
                onClick={() => {
                  if (!session?.user) {
                    setAuthOpen(true);
                  } else {
                    setShowNotifyForm(true);
                  }
                }}
                className="group inline-flex min-h-16 w-full shrink-0 items-center justify-center gap-3 rounded-full border border-gray-950 bg-[#6b3fa0] px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto sm:px-6"
              >
                <BellRing size={18} className="shrink-0" />
                Notify Me When Purple Arrives
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* City notification modal */}
      <NotifyCityModal isOpen={showNotifyForm} onClose={closeNotifyForm} />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        session={session}
        resumeKey="notify-purple"
        subtitle="Login to get notified when Purple arrives."
        welcomeText="Taking you back to your notification..."
        onResume={() => setShowNotifyForm(true)}
      />

      {/* Membership plan selector */}
      {showPlanSelector && (
        <div
          className={`${dmSans.className} fixed inset-0 z-[999] flex items-end justify-center bg-[#24112f]/60 backdrop-blur-sm sm:items-center sm:p-5`}
          onClick={() => setShowPlanSelector(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Choose your Purple membership"
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[100dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-[24px] bg-white text-[#24112f] shadow-2xl sm:max-h-[92vh] sm:rounded-[28px]"
          >
            <button
              type="button"
              onClick={() => setShowPlanSelector(false)}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#ECE6F3] bg-white text-[#6a3f9e] transition hover:bg-[#F7F3FB] sm:right-4 sm:top-4 sm:h-9 sm:w-9"
            >
              <X size={18} />
            </button>

            {/* Scrollable content */}
            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-7">
              <div className="pr-10">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6a3f9e] sm:text-[11px]">
                  YOUR PURPLE JOURNEY STARTS HERE
                </span>

                <h2
                  className={`${display} mt-1 text-xl font-bold tracking-tight sm:mt-2 sm:text-3xl`}
                >
                  Choose your membership
                </h2>

                <p className="mt-2 hidden text-sm leading-relaxed text-[#756b7d] sm:block">
                  Choose how you want to be part of the Purple founding
                  community.
                </p>
              </div>

              {/* Plans */}
              <div className="mt-4 grid grid-cols-1 gap-2 min-[400px]:grid-cols-3 sm:mt-5 sm:gap-4">
                {PLANS.map((plan) => {
                  const isSelected = selectedPlanId === plan.id;

                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlanId(plan.id)}
                      aria-pressed={isSelected}
                      className={`relative min-w-0 rounded-xl border-2 p-3 text-left transition sm:rounded-2xl sm:p-5 ${
                        isSelected
                          ? "border-[#6b3fa0] bg-[#F7F3FB]"
                          : "border-[#ECE6F3] bg-white hover:border-[#c9b5df]"
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#6b3fa0] text-white sm:right-3 sm:top-3 sm:h-6 sm:w-6">
                          <Check size={12} />
                        </span>
                      )}

                      <h3
                        className={`${display} pr-5 text-sm font-bold leading-tight sm:mt-3 sm:pr-0 sm:text-lg`}
                      >
                        {plan.title}
                      </h3>

                      <p className="mt-1 hidden text-xs text-[#756b7d] sm:block">
                        {plan.subtitle}
                      </p>

                      <p
                        className={`${display} mt-1 text-lg font-extrabold sm:mt-4 sm:text-2xl`}
                      >
                        {plan.price}
                      </p>

                      <p className="mt-0.5 text-[10px] leading-tight text-[#756b7d] sm:mt-1">
                        {plan.priceNote}
                      </p>

                      {/* Benefits inside card: desktop only */}
                      <div className="hidden sm:block">
                        <div className="my-4 border-t border-[#E7DEEF]" />

                        <div className="space-y-2.5">
                          {plan.benefits.map((benefit, index) => (
                            <div
                              key={index}
                              className="flex items-start gap-2 text-xs leading-relaxed text-[#554b5e]"
                            >
                              <Check
                                size={14}
                                className="mt-0.5 shrink-0 text-[#6b3fa0]"
                              />
                              <span>{benefit}</span>
                            </div>
                          ))}
                        </div>

                        <div
                          className={`mt-5 rounded-full py-2 text-center text-xs font-bold ${
                            isSelected
                              ? "bg-[#6b3fa0] text-white"
                              : "bg-[#F1ECF6] text-[#6b3fa0]"
                          }`}
                        >
                          {isSelected ? "Selected" : "Select this plan"}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Benefits of selected plan: mobile only */}
              {selectedPlan && (
                <div className="mt-3 rounded-xl bg-[#F7F3FB] p-3 sm:hidden">
                  <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#6a3f9e]">
                    What you get
                  </p>
                  <div className="space-y-1.5">
                    {selectedPlan.benefits.map((benefit, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-2 text-[11px] leading-snug text-[#554b5e]"
                      >
                        <Check
                          size={12}
                          className="mt-0.5 shrink-0 text-[#6b3fa0]"
                        />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky buy bar */}
            <div className="shrink-0 border-t border-[#ECE6F3] bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_20px_rgba(36,17,47,0.06)] sm:px-7 sm:py-5 sm:shadow-none">
              {selectedPlan && (
                <>
                  <div className="mb-2 flex items-center justify-between gap-3 sm:mb-4">
                    <div className="min-w-0">
                      <p className="text-[10px] text-[#756b7d] sm:text-[11px]">
                        Selected membership
                      </p>
                      <p className={`${display} text-sm font-bold`}>
                        {selectedPlan.title}
                      </p>
                    </div>

                    <p className={`${display} shrink-0 text-lg font-extrabold`}>
                      {selectedPlan.price}
                    </p>
                  </div>

                  <MembershipButton
                    session={session}
                    planId={selectedPlan.id}
                    planName={selectedPlan.title}
                    price={Number(
                      String(selectedPlan.price).replace(/[^0-9]/g, "")
                    )}
                    priceLabel={selectedPlan.price}
                    priceNote={selectedPlan.priceNote}
                    buttonText="Continue to membership"
                    className="w-full"
                  />
                </>
              )}

              <p className="mt-2 text-center text-[10px] leading-snug text-[#8b8192] sm:mt-3">
                You will be asked to log in or register before continuing to
                secure payment.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}