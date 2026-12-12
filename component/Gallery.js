import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import File from "./File";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
});

export default function Home() {
  return (
    <main className={`${dmSans.className} bg-[#d4ff3f]`}>
      <section className="mx-auto flex max-w-3xl flex-col gap-6 px-6 pb-8 pt-24 text-center">
        <h2
          className={`${bricolage.className} text-5xl font-extrabold leading-[0.95] tracking-[-0.045em] text-black md:text-6xl`}
        >
          Good things grow when we{" "}
          <span className="text-[#6b3fa0]"> share them.</span>
        </h2>

        <p className="mx-auto max-w-5xl text-lg font-semibold leading-8 text-gray-900 md:text-2xl">
          Come for the experience. Stay for the friendships. Bring someone
          along and watch the joy multiply. Because the best part of coming
          alive is helping others come alive too.
        </p>

        <p
          className={`${bricolage.className} text-xl font-bold tracking-tight text-black md:text-2xl`}
        >
          Share yours with{" "}
          <span className="font-extrabold text-[#6b3fa0]">#PurpleSunday</span>{" "}
          and <span className="font-extrabold text-[#6b3fa0]">#LivePurple</span>.
        </p>
      </section>

      <File
        cardWidth={320}
        cardGap={24}
        perspective={2200}
        scrollSpeed={1}
        scrollLerp={0.1}
        maxRotation={80}
      />
    </main>
  );
}