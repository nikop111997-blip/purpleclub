import React, { useState } from 'react';
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { Volume2, VolumeX } from 'lucide-react';

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const body = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
const DISPLAY = "font-[family-name:var(--font-display)]";

// YouTube Short ID: the part after "/shorts/" in the URL
// e.g. https://www.youtube.com/shorts/abc123XYZ  ->  'abc123XYZ'
const YT_ID = '29mkIv-Rjzw';

const CARDS = [
  {
    label: 'Find your pace',
    title: 'MOVE',
    image: '/runn.png',
    text: 'Guided movement and playful games, with an option for every level. Nobody keeps score, except during our Speed Thrills challenges.',
    card: 'bg-[#d4ff3f] border-black text-black rotate-12',
    panel: 'bg-[#6b3fa0]',
    pill: 'bg-[#6b3fa0] text-[#d4ff3f]',
    tilt: -6,
  },
  {
    label: 'Make room to pause.',
    title: 'MEDITATE',
    image: '/medi.png',
    text: 'A few quiet minutes to breathe, slow down and reconnect with yourself.',
    card: 'bg-[#F8F9FA] border-[#0e0e0d] text-black -rotate-6',
    panel: 'bg-[#6b3fa0]',
    pill: 'bg-black text-[#d4ff3f]',
    tilt: 6,
  },
  {
    label: 'Nourish and Rejuvenate',
    title: 'FUEL',
    image: '/dancees.png',
    text: 'Every session ends with a purple fuel experience. Nourish not just your body but your soul with delicious and nutritionally dense shakes.',
    card: 'bg-[#6b3fa0] border-white text-white rotate-[8deg] shadow-2xl',
    panel: 'bg-black/30',
    pill: 'bg-[#d4ff3f] text-black',
    tilt: -4,
  },
  {
    label: 'Inspire and Get Inspired',
    title: 'CONNECT',
    image: '/talking.png',
    text: 'A friendly hello, a shared laugh and a group photo you will actually want to post. Share your story, listen to others and build friendships that last beyond Sunday.',
    card: 'bg-[#da0d7e] border-white text-white -rotate-[8deg] shadow-2xl',
    panel: 'bg-black/30',
    pill: 'bg-[#d4ff3f] text-black',
    tilt: 5,
  },
];

// White outline around the character so it looks like a sticker
const STICKER =
  'drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff) drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff)';

export default function ProofSection({ session }) {
  // Starts muted because browsers only autoplay muted video
  const [isMuted, setIsMuted] = useState(true);

  const toggleMute = () => {
    const iframe = document.getElementById("purple-club-video");
    iframe?.contentWindow?.postMessage(
      JSON.stringify({
        event: "command",
        func: isMuted ? "unMute" : "mute",
        args: [],
      }),
      "*"
    );
    setIsMuted(!isMuted);
  };

  return (
    <div className={`${display.variable} ${body.variable} ${DISPLAY} w-full overflow-hidden`}>
      {/* Top Purple Section */}
      <section className="w-full bg-[#6b3fa0] pt-24 pb-48 z-0">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-8 relative z-10">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
            <div>
              <p className="text-white text-xl py-1 mb-3 w-fit border-b">What can you expect?</p>
              <h2 className="text-[#d4ff3f] text-5xl md:text-[4.5rem] font-bold leading-[1.05] tracking-tight max-w-5xl">
                Four ways to come alive
              </h2>
              <p className="max-w-2xl mt-3 text-lg text-white font-medium sm:text-xl">
                Purple Club brings people together for welcoming, coach-led Sunday mornings built around movement,
                meditation, fuel and connection.
              </p>
            </div>
            <div className="text-left md:text-right">
              <a
                href="#membership"
                className="inline-block bg-[#d4ff3f] text-black border border-gray-800 font-semibold px-8 py-4 rounded-full hover:bg-[#bce628] transition-colors text-sm"
              >
                Book your free purple experience
              </a>
            </div>
          </div>

          {/* Cards Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-16 mt-24 md:mt-32">
            {CARDS.map((c) => (
              <div
                key={c.title}
                className={`${c.card} rounded-[2rem] border p-3 flex flex-col min-h-[420px] hover:rotate-0 transform transition-all duration-400`}
              >
                {/* Top panel with the character popping out of it */}
                <div className={`${c.panel} relative h-[150px] rounded-[1.5rem]`}>
                  <img
                    src={c.image}
                    alt={c.title}
                    draggable="false"
                    className="absolute left-1/2 bottom-0 h-[195px] w-auto max-w-none select-none pointer-events-none object-contain"
                    style={{ transform: `translateX(-50%) rotate(${c.tilt}deg)`, filter: STICKER }}
                  />
                </div>

                {/* Text area */}
                <div className="flex flex-1 flex-col justify-between px-4 pt-5 pb-3">
                  <div className="flex flex-col items-start">
                    <span className="text-3xl md:text-4xl font-bold tracking-tighter">{c.title}</span>
                    <p className="font-medium text-[14px] leading-snug mt-3 opacity-90">{c.text}</p>
                  </div>

                  <span
                    className={`${c.pill} mt-6 inline-flex w-fit items-center rounded-full px-5 py-2 text-sm font-bold tracking-tighter`}
                  >
                    {c.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Overlapping Card Section */}
      <section className="relative w-full -mt-0 md:-mt-0 pb-0 z-[99]">
        <div className="bg-[#d4ff3f] max-w-6xl rounded-r-[2.5rem] md:rounded-br-[3rem] overflow-hidden flex flex-col md:flex-row border border-gray-100 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
          {/* Left Text Content */}
          <div className="p-10 md:p-16 lg:p-20 flex-1 flex flex-col justify-center">
            <p className="text-black font-bold text-sm mb-2">What drives Purple Club is simple</p>
            <h3 className="text-4xl md:text-[2.75rem] font-bold text-black leading-[1.1] mb-6 tracking-tight">
              Let Your Lifestyle <br className="hidden md:block" />
              Inspire World.
            </h3>
            <p className="text-gray-950 text-[16px] font-semibold leading-8 mb-8 max-w-[450px] sm:text-2xl">
              Movement should feel fun, simple and magical, not punishment. Because the best habits aren't forced.
              They're the ones you fall in love with.
            </p>

            <div className="mb-12">
              <a
                href={session ? '/dashboard' : '#membership'}
                className="inline-block bg-[#d4ff3f] text-black font-bold border border-gray-500 px-6 py-4 rounded-full hover:bg-[#bce628] transition-colors text-sm"
              >
                Book your free purple experience
              </a>
            </div>

            {/* Signature Area */}
            <div className="mt-auto pt-6">
              <div className="mb-2">
                <img
                  src="/sign.webp"
                  alt="Ajay Singh Sethi Signature"
                  className="h-14 w-auto max-w-[180px] object-contain object-left"
                />
              </div>
              <p className="text-gray-800 text-[12px] leading-snug mt-0.5">
                Founder and CEO of
                <br />
                The Purple Club
              </p>
            </div>
          </div>

          {/* Right Short Content */}
          <div className="flex w-full md:w-[42%] items-center justify-center">
            <div className="relative w-full max-w-[340px] aspect-[9/16] overflow-hidden rounded-[2rem] border-4 border-black bg-black">
              <iframe
                id="purple-club-video"
                src={`https://www.youtube-nocookie.com/embed/${YT_ID}?autoplay=1&mute=1&loop=1&playlist=${YT_ID}&controls=0&playsinline=1&rel=0&enablejsapi=1`}
                title="Purple Club Short"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />

              {/* Mute / Unmute Button */}
              <button
                type="button"
                onClick={toggleMute}
                className="absolute bottom-5 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md border border-white/20 hover:bg-black/80 transition"
                aria-label={isMuted ? "Unmute video" : "Mute video"}
              >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}