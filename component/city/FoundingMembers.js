
import Image from "next/image";
import { ArrowUpRight, MapPin, Sparkles } from "lucide-react";

const members = [
  {
    id: 1,
    name: "Aarav Sharma",
    city: "Kota",
    since: "October 2026",
    image: "https://images.pexels.com/photos/9034726/pexels-photo-9034726.jpeg",
    role: "Community Founder",
  },
  {
    id: 2,
    name: "Ananya Singh",
    city: "Kota",
    since: "October 2026",
    image: "https://images.pexels.com/photos/4342352/pexels-photo-4342352.jpeg",
    role: "Community Founder",
  },
  {
    id: 3,
    name: "Rohan Mehta",
    city: "Kota",
    since: "October 2026",
    image: "https://images.pexels.com/photos/5439443/pexels-photo-5439443.jpeg",
    role: "Community Founder",
  },
];

export default function FoundingMembers({ name }) {
  return (
    <section className="bg-[#5c3f9e] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">

      <div className="mx-auto max-w-[1400px]">

        {/* Section Heading */}
        <div className="mb-10 flex flex-col justify-between gap-5 border-t border-white/20 pt-8 sm:flex-row sm:items-end">

          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#d4ff3f]">
              <Sparkles size={15} />
              PURPLE CLUB / FOUNDING COMMUNITY
            </p>

            <h2 className="max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight text-white sm:text-5xl">
              Meet the Founding Members
              <br />
              <span className="text-[#d4ff3f]">
                of {name} City.
              </span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-7 text-white/75">
            Meet the people bringing Purple Club to life in {name}.
            The faces behind a growing community built on connections,
            experiences and a shared passion for living better.
          </p>

        </div>

        {/* Members Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {members.map((member) => (
            <article
              key={member.id}
              className="group relative isolate mx-auto aspect-[3/4] w-full max-w-[430px] overflow-hidden rounded-[28px] bg-[#24152e]"
            >

              {/* Member Image */}
              <Image
                src={member.image}
                alt={member.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />

              {/* Image Overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/80" />

              {/* Lime Glow */}
              <div className="pointer-events-none absolute -bottom-20 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-[#d4ff3f]/15 blur-[70px]" />

              {/* Top Content */}
              <div className="absolute left-0 right-0 top-0 z-10 p-5 text-center sm:p-6">

                <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/20 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#d4ff3f] backdrop-blur-md">
                  <Sparkles size={12} />
                  Founding Member
                </span>

                <h3 className="mt-4 text-2xl font-bold leading-tight text-white sm:text-3xl">
                  {member.name}
                </h3>

                <p className="mt-1 text-xs font-medium text-white/80">
                  {name} Purple Club
                </p>

              </div>

              {/* Bottom Content */}
              <div className="absolute bottom-0 left-0 right-0 z-10 p-5 sm:p-6">

                <div className="mb-5 flex items-center gap-3">

                  {/* Member Initial */}
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#d4ff3f] bg-[#5c3f9e] text-sm font-bold text-[#d4ff3f]">
                    {member.name
                      .split(" ")
                      .map((word) => word[0])
                      .join("")
                      .slice(0, 2)}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {member.role}
                    </p>

                    <p className="mt-1 text-xs text-white/70">
                      Member since {member.since}
                    </p>
                  </div>

                </div>

                {/* Button */}
            

              </div>

            </article>
          ))}

        </div>

        {/* Bottom Text */}
        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/20 pt-6 sm:flex-row sm:items-center">

          <p className="text-sm text-white/70">
            Every great community starts with people who believe in it.
          </p>

          <p className="text-xs font-bold uppercase tracking-widest text-[#d4ff3f]">
            THE FOUNDING COMMUNITY · {name.toUpperCase()}
          </p>

        </div>

      </div>
    </section>
  );
}
