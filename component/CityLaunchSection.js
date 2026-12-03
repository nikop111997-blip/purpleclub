"use client";

import { useCallback, useState } from "react";
import { motion } from "framer-motion";

import {
  ArrowRight,
  HeartHandshake,
  Users,
  UserPlus,
  MoveUpRight,
  BellRing,
  Crown,
  Zap,
  X,
  Check,
  MapPin,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";

const cities = [
  "Kota",
  "Hyderabad",
  "Delhi NCR",
  "Varanasi",
  "Prayagraj",
  "Mumbai",
];
import NotifyCityModal from "./NotifyCityModal";
import MembershipButton from "@/component/MembershipButton";
import GallerySection from "./GallerySection";
import AuthModal from "./AuthModal";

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
    background: "#fff",
    accent: "#6b3fa0",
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
    background: "#fff",
    accent: "#6b3fa0",
  },
];

const CITY_LAUNCHES = [
  { id: "kota", city: "Kota", date: "03 Jan 2027", shortDate: "03 Jan" },
  { id: "hyderabad", city: "Hyderabad", date: "07 Jan 2027", shortDate: "07 Jan" },
  { id: "delhi", city: "Delhi", date: "10 Jan 2027", shortDate: "10 Jan" },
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
];

export default function CityLaunchSection({ session }) {
  const [authOpen, setAuthOpen] = useState(false);
  const [showNotifyForm, setShowNotifyForm] = useState(false);
  const [showPlanSelector, setShowPlanSelector] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState(
    "charter-membership"
  );

  const closeNotifyForm = useCallback(() => {
    setShowNotifyForm(false);
  }, []);

  const openPlanSelector = (planId = "charter-membership") => {
    setSelectedPlanId(planId);
    setShowPlanSelector(true);
  };

  const selectedPlan = PLANS.find(
    (plan) => plan.id === selectedPlanId
  );

  return (
    <>
      <section className="relative isolate flex min-h-screen items-center overflow-hidden border-y border-dashed bg-[#ccff00] px-4 py-20 font-sans text-white ">
        <div className="relative mx-auto w-340">
          {/* Header */}
          <header className="mb-8 max-w-4xl sm:mb-10 lg:mb-7">
            <div className="mb-4 w-fit border-b py-1 text-[24px] font-semibold uppercase tracking-[0.02em] sm:text-5xl text-[#6b3fa0]">
              Historic Opportunity
            </div>

            <h2 className=" text-4xl leading-[0.94] sm:text-4xl text-black">
             Join a movement that elevates your life and {" "}
              <span className=" ">
                the lives of those around you.
               
              </span>
            </h2>

            <p className="mt-5 max-w-2xl text-xl text-black/80 sm:text-lg lg:mt-4">
             Join India’s multi-city active lifestyle movement as a <strong>'Founding Member'</strong>, or as the <strong>'Founding Coach'</strong> who brings it to your city.






            </p>
          </header>
{/* <GallerySection /> */}
          {/* Opportunity cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-7">
            {opportunities.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.id}
                  className="group relative bg-white/60 backdrop-blur-2xl flex min-h-[300px] flex-col overflow-hidden rounded-[28px] b p-5 text-[#24152e] transition duration-300 hover:-translate-y-1 sm:min-h-[320px] sm:p-7 lg:min-h-[280px] lg:p-6 xl:min-h-[300px]"
                >
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[0.13em]">
                      PURPLE CLUB
                    </span>

                    <span className="rounded-full border border-[#24152e]/25 px-3 py-1.5 text-[9px] font-bold tracking-[0.1em] sm:text-[10px]">
                      {item.label}
                    </span>
                  </div>

                  <div className="relative z-10 mt-7 sm:mt-9 lg:mt-7">
                    <span
                      className="inline-flex rounded-lg px-2.5 py-1 text-[10px] font-bold text-white"
                      style={{ backgroundColor: item.accent }}
                    >
                      THE NEXT CHAPTER · {item.number}
                    </span>

                    <h2 className="mt-3 max-w-[75%] text-3xl font-bold leading-[0.96] tracking-[-0.02em]">
                      {item.title}
                      {item.id === "coach" && (
                        <span
                          className="ml-1 inline-block align-top text-xl"
                          style={{ color: item.accent }}
                        >
                          *
                        </span>
                      )}
                    </h2>

                    <p className="mt-3 max-w-[80%] text-xs leading-relaxed text-[#24152e]/75 sm:text-base lg:max-w-[75%] lg:text-sm">
                      {item.description}
                    </p>
                  </div>

                  <div className="relative z-10 mt-auto pt-6">
                    <button
                      type="button"
                      onClick={() =>
                        openPlanSelector(
                          item.id === "coach"
                            ? "charter-coach"
                            : "charter-membership"
                        )
                      }
                      className="inline-flex min-h-12 w-full items-center justify-between gap-3 rounded-full border-2 border-[#6b3fa0] bg-[#6b3fa0] px-4 py-3 text-sm font-extrabold text-white transition duration-200 hover:bg-transparent hover:text-[#24152e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24152e] focus-visible:ring-offset-2"
                    >
                      {item.button}
                      <MoveUpRight
                        size={19}
                        className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </button>
                  </div>

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-24 right-7 text-5xl font-bold opacity-10"
                  >
                    {item.number}
                  </span>
                </article>
              );
            })}
          </div>
  <section className=" text-black pt-24 pb-12 px-6 md:px-12 lg:px-4">
      <div className="max-w-[1400px] mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-4 mb-12">
          <div>
            <p className="text-xs tracking-[0.35em] uppercase mb-5 font-semibold">
              <span className="inline-block w-8 h-px bg-black mr-3 align-middle" />
              Our Expansion
            </p>

            <h3 className="text-4xl md:text-6xl lg:text-6xl font-bold tracking-tight leading-[1.05]">
              Up Coming 
              <span className="font-light italic">Cities.</span>
            </h3>
          </div>

          <p className="text-sm md:text-base text-black/60 max-w-sm leading-relaxed">
            We're growing our presence and getting closer to you.
            New cities, new opportunities, and the same commitment
            to excellence.
          </p>
        </div>

        {/* Cities */}
        <div className="border-t border-black">
          {cities.map((city, index) => (
            <motion.a
              key={city}
              href={`/cities/${city.toLowerCase().replace(/\s+/g, "-")}`}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className="group border-b border-black/20 py-7 md:py-9 flex items-center justify-between gap-4 cursor-default"
            >
              <div className="flex items-center gap-6 md:gap-12">
                <span className="text-xs text-black/40 font-medium">
                  0{index + 1}
                </span>

                <h3 className="text-2xl md:text-4xl lg:text-5xl font-semibold tracking-tight transition-transform duration-300 group-hover:translate-x-3">
                  {city}
                </h3>
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden sm:block text-[10px] tracking-[0.2em] uppercase text-black/40">
                  Upcoming
                </span>

                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-black/20 flex items-center justify-center transition-all duration-300 group-hover:bg-black group-hover:text-white">
                  <ArrowUpRight size={20} />
                </div>
              </div>
            </motion.a>
          ))}
        </div>


      </div>
    </section>
          {/* Notification CTA */}
          <div className="mt-0 flex flex-col items-center justify-between gap-5 border-t border-white/20 pt-7 text-center sm:flex-row sm:text-left lg:mt-8 lg:pt-6">
            <div>
              <p className="text-lg font-bold tracking-tight sm:text-xl text-black">
               Cant find your city no problem - Lead the movement in your city, 
              </p>
              <p className="mt-1 text-sm text-[#6b3fa0]">
                Be part of founding charter of your city.
              </p>
            </div>

            <button
  type="button"
  onClick={() => (session?.user ? setAuthOpen(true) : setAuthOpen(true))}
  className="group inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-3 rounded-full bg-[#6b3fa0] px-6 py-3 text-sm font-bold text-[#fff] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:w-auto"   // your classes unchanged
>
  <BellRing size={18} />
  Notify Me When Purple Arrives
  <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
</button>
          </div>
        </div>
      </section>

      {/* City notification modal */}
      <NotifyCityModal
        isOpen={showNotifyForm}
        onClose={closeNotifyForm}
      />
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
          className="fixed inset-0 z-[999] flex items-end justify-center bg-[#24112f]/60 font-sans backdrop-blur-sm sm:items-center sm:p-5"
          onClick={() => setShowPlanSelector(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Choose your Purple membership"
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[100dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[24px] bg-white text-[#24112f] shadow-2xl sm:max-h-[92vh] sm:rounded-[28px]"
          >
            <button
              type="button"
              onClick={() => setShowPlanSelector(false)}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#ECE6F3] bg-white text-[#6a3f9e] transition hover:bg-[#F7F3FB] sm:right-4 sm:top-4 sm:h-9 sm:w-9"
            >
              <X size={18} />
            </button>

            {/* Scrollable content (fits one screen on mobile) */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-7">
              <div className="pr-10">
                <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#6a3f9e] sm:text-[11px]">
                  YOUR PURPLE JOURNEY STARTS HERE
                </span>

                <h2 className="mt-1 text-xl font-bold tracking-tight sm:mt-2 sm:text-3xl">
                  Choose your membership
                </h2>

                <p className="mt-2 hidden text-sm leading-relaxed text-[#756b7d] sm:block">
                  Choose how you want to be part of the Purple founding
                  community.
                </p>
              </div>

        

              {/* Plans */}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:mt-5 sm:gap-4">
                {PLANS.map((plan) => {
                  const Icon = plan.character;
                  const isSelected = selectedPlanId === plan.id;

                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlanId(plan.id)}
                      aria-pressed={isSelected}
                      className={`relative rounded-xl border-2 p-3 text-left transition sm:rounded-2xl sm:p-5 ${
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


                      <h3 className="pr-5 text-sm font-bold leading-tight sm:mt-3 sm:pr-0 sm:text-lg">
                        {plan.title}
                      </h3>

                      <p className="mt-1 hidden text-xs text-[#756b7d] sm:block">
                        {plan.subtitle}
                      </p>

                      <p className="mt-1 text-lg font-extrabold sm:mt-4 sm:text-2xl">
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
                    <div>
                      <p className="text-[10px] text-[#756b7d] sm:text-[11px]">
                        Selected membership
                      </p>
                      <p className="text-sm font-bold">
                        {selectedPlan.title}
                      </p>
                    </div>

                    <p className="text-lg font-extrabold">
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
                You will be asked to log in or register before continuing
                to secure payment.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}