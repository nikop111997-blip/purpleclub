import Link from "next/link";
import MembershipButton from "../MembershipButton";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { Clock1, MapIcon, MapPin } from "lucide-react";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
});

// 13 Sundays in order: the launch, then three blocks of four.
const KOTA_DATES = [
  "3 Jan",
  "10 Jan", "17 Jan", "24 Jan", "31 Jan",
  "7 Feb", "14 Feb", "21 Feb", "28 Feb",
  "7 Mar", "14 Mar", "21 Mar", "28 Mar",
];

const launch = {
  title: "Movement Magic",
  tag: "Launch",
  sub: "A Signature Masterclass with Ajay Sethi",
  text: "What If Your Body Could Surprise You? Discover movement possibilities you never imagined, reconnect with your body and rediscover the joy of being alive.",
};

const party = {
  title: "Party Pace",
  tag: "Every 4th Sunday",
  sub: "Purple Party",
  text: "Run to the rhythm. Relive the joy of play. Make new friends and celebrate life together.",
};

const x = (title, text) => ({ title, text });

const months = [
  {
    id: "jan",
    label: "January",
    tab: "group-has-[#pc-jan:checked]/tabs:bg-[#5c3f9e] group-has-[#pc-jan:checked]/tabs:text-[#d4ff3f] group-has-[#pc-jan:focus-visible]/tabs:outline-3",
    panel: "group-has-[#pc-jan:checked]/tabs:block",
    items: [
      launch,
      x("Unpause", "Haven't moved in years? Break free from stiffness and rediscover the joy of movement."),
      x("Alive", "Reconnect with your body. Quiet your mind. Let movement become your meditation."),
      x("Align", "Get centred. Move with greater balance, control and confidence."),
      party,
    ],
  },
  {
    id: "feb",
    label: "February",
    tab: "group-has-[#pc-feb:checked]/tabs:bg-[#5c3f9e] group-has-[#pc-feb:checked]/tabs:text-[#d4ff3f] group-has-[#pc-feb:focus-visible]/tabs:outline-3",
    panel: "group-has-[#pc-feb:checked]/tabs:block",
    items: [
      x("Smart Strength", "You don’t need a body that impresses others. Build one that lets you live life on your terms."),
      x("Rise", "Imagine taking the stairs because you want to, not because the lift is out of order."),
      x("Speed Thrills", "Remember the thrill of running as a child? Who says those days are behind you?"),
      party,
    ],
  },
  {
    id: "mar",
    label: "March",
    tab: "group-has-[#pc-mar:checked]/tabs:bg-[#5c3f9e] group-has-[#pc-mar:checked]/tabs:text-[#d4ff3f] group-has-[#pc-mar:focus-visible]/tabs:outline-3",
    panel: "group-has-[#pc-mar:checked]/tabs:block",
    items: [
      x("Bounce", "Who decided that jumping, laughing and playing were only for children?"),
      x("Momentum", "What if you were born to run, but simply never discovered an enjoyable way to do it?"),
      x("Movement Mastery", "What if your body is capable of far more than you have ever explored?"),
      party,
    ],
  },
];

export default function ExperiencesSection({ name = "Kota", session, dates = KOTA_DATES }) {
  const isKota = name.trim().toLowerCase() === "kota";
  let n = 0; // position in the dates list

  return (
    <section className={`${dmSans.className} bg-linear-to-b from-[#d4ff3f] from-45% to-[#f1f0ee] to-92% px-5 py-16 text-[#000] sm:px-8 lg:py-24`}>
      <div className="mx-auto max-w-[1400px] px-0">
        <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className={`${bricolage.className} max-w-4xl text-4xl font-extrabold leading-none tracking-[-0.045em] sm:text-6xl`}>
            It&apos;s Never Too Late to Come Alive.
          </h2>
          <p className="shrink-0 text-2xl font-bold tracking-[-0.03em] sm:text-3xl">
            {isKota ? `${dates[0]} – ${dates[dates.length - 1]}` : "Dates TBA"}
          </p>
        </header>
        <p className="mt-6 max-w-3xl font-semibold text-xl leading-7 text-justify">
          Nine curated experiences to help you move more freely, feel stronger and
          reconnect with yourself. At your own pace. One joyful Sunday at a time.
        </p>
        <div className="flex flex-col sm:flex-row gap-0 sm:gap-8">
 <p className="mt-6 max-w-2xl font-semibold text-xl leading-7 flex  gap-2 ">
     <MapPin />  Location <Link href={"https://www.google.com/maps/place/Umed+Club/@25.1897579,75.8535559,983m/data=!3m2!1e3!4b1!4m6!3m5!1s0x396f9ae0008ddf55:0x1d2174951dcb1fb2!8m2!3d25.1897579!4d75.8535559!16s%2Fg%2F1hdz479y1?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D"} target="_blank" className="underline text-[#5c3f9e]"  >Shree Ummed Club</Link>
        </p>

         <p className="mt-6 max-w-2xl font-semibold text-xl leading-7 flex gap-2 ">
     <Clock1 />  Time -  07:00 AM - 09:30 AM
        </p>
        </div>
        <div className="group/tabs mt-12">
          {months.map((m, i) => (
            <input key={m.id} type="radio" name="pc-month" id={`pc-${m.id}`} defaultChecked={i === 0} className="sr-only" />
          ))}

          <div className="grid grid-cols-3 border border-[#5c3f9e]">
            {months.map((m, i) => (
              <label key={m.id} htmlFor={`pc-${m.id}`} className={`cursor-pointer px-3 py-4 text-sm font-bold outline-offset-3 outline-[#5c3f9e] sm:px-6 sm:text-lg ${m.tab}`}>
                {isKota ? m.label : `Month ${i + 1}`}
              </label>
            ))}
          </div>

          {months.map((m) => (
            <div key={m.id} className={`hidden ${m.panel}`}>
              {m.items.map((item) => {
                const index = n++;
                return (
                  <details key={`${m.id}-${item.title}`} name={`pc-row-${m.id}`} open={index === 0} className="group border-b border-[#5c3f9e]/50 [interpolate-size:allow-keywords] details-content:h-0 details-content:overflow-clip details-content:opacity-0 details-content:transition-[height,opacity,content-visibility] details-content:transition-discrete details-content:duration-400 open:details-content:h-auto open:details-content:opacity-100 motion-reduce:details-content:transition-none">
                    <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] gap-x-4 gap-y-3 px-1 py-7 sm:grid-cols-[1fr_1fr_auto] sm:px-5 [&::-webkit-details-marker]:hidden">
                      <span className="col-span-2 flex flex-wrap font-bold items-center gap-3 text-md sm:col-span-1 sm:flex-col sm:items-start">
                        Sunday, {isKota ? dates[index] : "TBA"}
                        {item.tag && (
                          <span className="border border-current px-3 py-1 text-[12px] font-bold uppercase tracking-wider">
                            {item.tag}
                          </span>
                        )}
                      </span>
                      <span>
                        <span className="block text-2xl font-bold leading-tight tracking-[-0.02em] sm:text-3xl">{item.title}</span>
                        {item.sub && <span className="mt-2 block text-lg font-bold uppercase">{item.sub}</span>}
                      </span>
                      <span aria-hidden="true" className="text-3xl leading-none">
                        <span className="group-open:hidden">+</span>
                        <span className="hidden group-open:inline">−</span>
                      </span>
                    </summary>
                    <div className="grid px-1 sm:grid-cols-[1fr_1fr_auto] sm:gap-x-4 sm:px-5">
                      <p className="max-w-md pb-8 text-md font-semibold leading-6 sm:col-start-2">{item.text}</p>
                      <span aria-hidden="true" className="invisible hidden text-3xl sm:block">+</span>
                    </div>
                  </details>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-20">
          <p className="text-sm font-bold">Move More. Move Differently. Move Mindfully.</p>
          <p className="mb-6 mt-2 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
  Come alive in {name?.charAt(0).toUpperCase() + name?.slice(1)}.
</p>
          <MembershipButton session={session} className="sm:px-8 sm:py-3.5 sm:text-[15px] bg-[#5c3f9e] text-white hover:text-white" />
        </div>
      </div>
    </section>
  );
}