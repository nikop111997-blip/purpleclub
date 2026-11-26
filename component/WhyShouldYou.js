
"use client";

import Image from "next/image";
import { ArrowUpRight, MapPin, CalendarDays, Dot } from "lucide-react";
import { CITIES, FORM_URL } from "@/app/data/cities";
import { useCallback, useState } from "react";
import NotifyCityModal from "./NotifyCityModal";
import HeritageCards from "./HeritageCards";

export default function WhyYou() {
     const [showNotifyForm, setShowNotifyForm] = useState(false);

  const closeNotifyForm = useCallback(() => {
    setShowNotifyForm(false);
  }, []);
  const handleJoin = () => {
    window.open(
      FORM_URL.replace("?embedded=true", ""),
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <>
    <section className="overflow-hidden bg-[#6b3fa0] px-5 py-24 text-white md:px-8 md:py-20">
      <div className="mx-auto max-w-[1400px]">

        {/* Header */}
        <div className="mx-auto mb-10  md:mb-14">

          <span className="inline-flex items-center gap-2 mb-12 rounded-xl border border-[#d4ff3f]/20 bg-[#d4ff3f]/30 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#d4ff3f]">
            <Dot size={16} />
            Bring Purple Club in Your City?
          </span>

          <h2 className="text-4xl sm:text-5xl font-medium leading-[1.02] tracking-[-0.035em] text-white">
            Why Should You Bring
            <br />
            <span className="text-[#d4ff3f]">
             Purple Club to Your City?
            </span>
          </h2>

          <p className="mt-4 max-w-[600px] font-sans text-md leading-7 text-white/85  md:leading-6">
            Something exciting is coming your way! The Purple Club is
            arriving in three amazing cities this January. Be part of
            something special and join the movement.
          </p>

          <button
           onClick={() => setShowNotifyForm(true)}
            className="mt-7 inline-flex items-center gap-3 font-sans rounded-full bg-[#d4ff3f] px-7 py-4 text-sm font-bold text-[#181818] transition-all duration-300 hover:-translate-y-1 hover:bg-[#b7a2d5]"
          >
            Join The Movement
            <ArrowUpRight size={19} />
          </button>
        </div>

        {/* City Cards */}
        <div className="">

        <HeritageCards />

        </div>


      </div>
      
    </section>
    <NotifyCityModal isOpen={showNotifyForm}
        onClose={closeNotifyForm} />
    </>
  );
}
