
"use client";

import Image from "next/image";
import { ArrowUpRight, MapPin, CalendarDays } from "lucide-react";
import { CITIES, FORM_URL } from "@/app/data/cities";
import { useCallback, useState } from "react";
import NotifyCityModal from "./NotifyCityModal";

export default function PurpleClubSection() {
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
    <section className="overflow-hidden bg-[#6b3fa0] px-5 py-24 text-white md:px-8 md:py-32">
      <div className="mx-auto max-w-[1400px]">

        {/* Header */}
        <div className="mx-auto mb-10 max-w-[760px] text-center md:mb-14">

          <span className="mb-6 inline-flex items-center gap-2 bg-white/20 font-sans rounded-full border border-white/30 px-4 py-2 text-[11px]">
            <span className="h-2 w-2 rounded-full bg-[#d8c1ff]" />
            PURPLE CLUB IN YOUR CITY
          </span>

          <h2 className="mb-4 text-4xl sm:text-5xl font-medium leading-[1.02] tracking-[-0.035em]">
            Your City. Your People.
            <br />
            <span className="text-[#d4ff3f]">
              Your Purple Moment.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-[600px] font-sans text-md leading-7 text-white/95 md:mt-6  md:leading-6">
            Something exciting is coming your way! The Purple Club is
            arriving in three amazing cities this January. Be part of
            something special and join the movement.
          </p>

          <button
           onClick={() => setShowNotifyForm(true)}
            className="mt-7 inline-flex items-center gap-3 font-sans rounded-full bg-[#d4ff3f] px-7 py-4 text-sm font-bold text-[#1a1321] transition-all duration-300 hover:-translate-y-1 hover:bg-[#e8d9ff]"
          >
            Join The Movement
            <ArrowUpRight size={19} />
          </button>
        </div>

        {/* City Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">

          {CITIES.map((city, index) => (
            <a 
            href={`/cities/${city.slug}`}
              key={city.slug}
              className=" text-[#21152e]  transition-all duration-300 hover:-translate-y-2 "
            >

              {/* Image */}
              <div className="relative h-[640px]   ">

                <Image
                  src={city.image}
                  alt={`${city.name} Purple Club launch`}
                  fill
                  priority={index === 0}
                  sizes=""
                  className="object-cover transition-transform duration-700"
                />


              
              </div>

              
            </a>
          ))}

        </div>

        {/* Bottom Text */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-3 text-center text-[9px] font-sans font-bold tracking-[01px] text-white/75 md:mt-14 md:gap-5 md:text-[10px]">

          <span>MANY CITIES</span>

          <span className="h-px w-5 bg-white/40 md:w-[35px]" />

          <span>ONE COMMUNITY</span>

          <span className="h-px w-5 bg-white/40 md:w-[35px]" />

          <span>ONE PURPLE MOVEMENT</span>

        </div>

      </div>
      
    </section>
    <NotifyCityModal isOpen={showNotifyForm}
        onClose={closeNotifyForm} />
    </>
  );
}
