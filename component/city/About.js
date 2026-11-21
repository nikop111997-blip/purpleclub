import { ArrowLeft, ArrowRight, Dumbbell, Heart, Users } from "lucide-react";

const features = [
  {
    number: "01",
    title: "Fitness &\nMovement",
    description:
      "Discover exciting ways to stay active, build healthy habits and make fitness a fun part of everyday life in your city.",
    tags: ["FITNESS", "GROUP ACTIVITIES", "MOVEMENT"],
    icon: <Dumbbell />,
    color: "#d4ff3f",
  },
  {
    number: "02",
    title: "Wellness &\nLifestyle",
    description:
      "Find your balance through wellness experiences, mindful activities and opportunities to focus on a healthier, happier you.",
    tags: ["WELLNESS", "MINDFULNESS", "LIFESTYLE"],
    icon: <Heart />,
    color: "#f6a8d9",
  },
  {
    number: "03",
    title: "Community &\nExperiences",
    description:
      "Meet like-minded people, build meaningful friendships and create unforgettable memories through experiences in your city.",
    tags: ["COMMUNITY", "MEETUPS", "EVENTS"],
    icon: <Users />,
    color: "#a8baff",
  },
];

export default function AboutSection({ name }) {
  return (
    <section className="bg-[#5c3f9e] px-5 py-16 text-white sm:px-8 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-[1400px]">

        {/* Header */}
        <div className="grid grid-cols-1 items-end gap-8 border-t border-white/30 py-10 md:grid-cols-[150px_1fr_250px] lg:py-14">

          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">
            PURPLE CLUB / 01
          </p>

          <h2 className="text-4xl font-bold leading-[0.98] tracking-[-0.055em] sm:text-6xl">
            Welcome to the Purple Club 
            <br className="hidden sm:block" />
            <span className="text-[#d4ff3f]">
             {" "} of {name} city.
            </span>
          </h2>

          <p className="max-w-xs text-sm leading-6 text-white/75">
            Bringing people together in {name} through movement,
            wellness, friendships and experiences worth remembering.
          </p>
        </div>

        {/* Three Feature Columns */}
        <div className="grid grid-cols-1 border-y border-white/30 md:grid-cols-3">

          {features.map((item) => (
            <article
              key={item.number}
              className="group flex sm:min-h-[390px] flex-col justify-between border-b border-white/30 px-0 py-7 md:border-b-0 md:border-r md:px-6 lg:min-h-[400px] lg:px-8 first:md:pl-0 last:md:border-r-0 last:md:pr-0"
            >

              {/* Number and Icon */}
              <div className="flex items-start justify-between">

                <span className="text-[10px] font-semibold tracking-wider text-white/50">
                  {item.number}
                </span>

                <div
                  style={{ backgroundColor: item.color }}
                  className="flex h-13 w-13 items-center justify-center rounded-full text-2xl font-semibold text-[#24152e] transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
                >
                  {item.icon}
                </div>

              </div>

              {/* Content */}
              <div className="mt-16">

                <h3 className="sm:whitespace-pre-line text-xl font-bold leading-[0.98] tracking-[-0.045em] sm:text-4xl lg:text-5xl">
                  {item.title}
                </h3>

                <p className="mt-5 max-w-sm text-sm leading-6 text-white/70">
                  {item.description}
                </p>

                {/* Tags */}
                <div className="mt-6 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/35 px-3 py-1.5 text-[9px] font-semibold tracking-[0.08em] text-white/90 transition-colors group-hover:border-[#d4ff3f]/70"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

              </div>

            </article>
          ))}

        </div>

        {/* Bottom Statement */}
        <div className="flex flex-col justify-between gap-4 pt-7 sm:flex-row sm:items-center">

          <p className="max-w-xl text-sm leading-6 text-white/65">
            Your city. Your people. Your experiences.
            Discover everything Purple Club has to offer in {name}.
          </p>

          <button
            className="inline-flex gap-1 items-center justify-center rounded-full border border-gray-600 bg-[#d4ff3f] px-5 py-2.5 text-sm font-semibold text-black shadow-sm transition-colors hover:bg-[#b8e02a] sm:px-8 sm:py-3.5 sm:text-[15px]"
          >
            Join the {name} Purple Club <ArrowRight size={14}/>
          </button>

        </div>

      </div>
    </section>
  );
}
