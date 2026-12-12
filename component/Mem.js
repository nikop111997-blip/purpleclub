"use client";

import { useEffect, useState } from "react";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import ProfileCard from "./CharterCard";
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap" });

export default function CityPage({ city, session }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`/api/city/${city}/member`)
      .then((r) => r.json())
      .then((d) => (d.success ? setData(d) : setError(d.message)))
      .catch(() => setError("Could not load members. Try again."));
  }, [city]);

  if (error) return <p className={`${dmSans.className} p-6 text-white`}>{error}</p>;
  if (!data) return <p className={`${dmSans.className} p-6 text-white/70`}>Loading…</p>;

  return (
    <main className={`${dmSans.className} mx-auto max-w-[1400px] px-6 py-12`}>
      <div className="grid grid-cols-1 items-end gap-8 border-t border-white/30 py-10 md:grid-cols-[1.4fr_260px] lg:py-14">
     

        <div>
          <h2
            className={`${bricolage.className} text-4xl font-extrabold leading-[0.95] tracking-[-0.05em] text-white sm:text-6xl`}
          >
            Meet the Founding <br/>Charter Coaches of {" "}
            <span className="text-[#c6f432]">{data.city}.</span>
          </h2>

          <p className="mt-5 max-w-4xl text-base font-semibold leading-7 text-white/70 sm:text-2xl">
         Discover the people
            bringing energy, movement and wellness to {data.city}.
          </p>
        </div>

        <div className="flex flex-col gap-2 md:items-end bg-[#c6f432] p-4 rounded-2xl">
          <p className={`${bricolage.className} text-6xl font-extrabold tracking-tight text-[#000]`}>
            {data.count}
          </p>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-black/60">
            Charter {data.count === 1 ? "Coach" : "Coaches"}
          </p>
        </div>
      </div>

      <div className="mx-auto mt-12 grid max-w-[1400px] grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {data.members.map((m) => (
          // Same data MemberCard receives: name, city, photo, plan
          <ProfileCard key={m.id} {...m} city={m.city || data.city} session={session} />
        ))}

        {/* always the last card */}
        <ProfileCard next city={data.city} session={session} />
      </div>
    </main>
  );
}