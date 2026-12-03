"use client";

import { use, useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import MemberCard from "./MemberCard";

const SCALE = 0.3; // preview size; export is always full 1080x1920
const JOIN_URL = "https://www.purpleclub.in";

function CardItem({ m, next = false, fileName, session }) {
  const ref = useRef(null);



  return (
    <div style={{ width: 1180 * SCALE }}>
      <div style={{ width: 1180 * SCALE, height: 2120 * SCALE, overflow: "hidden", borderRadius: 12 }}>
        <div style={{ transform: `scale(${SCALE})`, transformOrigin: "top left" }}>
          <MemberCard {...m} next={next} cardRef={ref} session={session} />
        </div>
      </div>

      
    </div>
  );
}

export default function CityPage({ city, session }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`/api/city/${city}/member`)
      .then((r) => r.json())
      .then((d) => (d.success ? setData(d) : setError(d.message)))
      .catch(() => setError("Could not load members. Try again."));
  }, [city]);

  if (error) return <p style={{ padding: 24 }}>{error}</p>;
  if (!data) return <p style={{ padding: 24 }}>Loading…</p>;

  return (
    <main className="py-12 px-6 max-w-[1400px] mx-auto">
   
<div className="grid grid-cols-1 items-end gap-8 border-t border-white/30 py-10 md:grid-cols-[150px_1.6fr_250px] lg:py-14">

  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
    PURPLE CLUB / 01
  </p>

  <div>
    <h2 className="text-4xl font-bold leading-[0.98] tracking-[-0.055em] text-white sm:text-5xl">
      Meet the Founding Charter Coaches and <br/>
        Members of Purple Club {data.city}.
      <br className="hidden sm:block" />
     
    </h2>

    <p className="mt-5 max-w-2xl text-base leading-7 text-white/70 sm:text-lg">
      Every member is part of something bigger. Discover the people
      bringing energy, movement and wellness to {data.city}.
      Together, we're building a community around healthier
      lifestyles, meaningful connections and experiences.
    </p>
  </div>

  <div className="flex flex-col gap-2 md:items-end">
    <p className="text-3xl font-bold tracking-tight text-[#d4ff3f]">
      {data.count}
    </p>
    <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/60">
      Charter {data.count === 1 ? "Member" : "Members"}
    </p>
  </div>

</div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-6 max-w-7xl mx-auto mt-12">
        {data.members.map((m) => (
          <CardItem key={m.id} m={m} fileName={m.name.replace(/\s+/g, "-").toLowerCase()} />
        ))}

        {/* always the last card */}
        <CardItem m={{ city: data.city }} next fileName={`next-${data.city.replace(/\s+/g, "-").toLowerCase()}`} session={session} />
      </div>
    </main>
  );
}