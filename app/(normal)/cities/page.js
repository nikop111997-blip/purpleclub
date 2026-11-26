
import FaqSection from "@/component/FAQ";
import LaunchingSoonSection from "@/component/LaunchingSoonSection";
import OneSundaySection from "@/component/Onesundaysection";
import PurpleClubSection from "@/component/PurpleClubSection";
import TransformationSection from "@/component/TransformationSection";
import TunnelHero from "@/component/TunnelHero";
import WhyYou from "@/component/WhyShouldYou";

export default function Home() {
  return (
    <main>
      <PurpleClubSection />
      <LaunchingSoonSection />
      <hr className="text-[#d4ff3f]" />
      <WhyYou />
      <hr className="text-[#d4ff3f] border-dashed" />
      <TransformationSection />
      <FaqSection />
    </main>
  );
}