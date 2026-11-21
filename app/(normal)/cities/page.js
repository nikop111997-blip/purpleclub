
import FaqSection from "@/component/FAQ";
import OneSundaySection from "@/component/Onesundaysection";
import PurpleClubSection from "@/component/PurpleClubSection";
import TunnelHero from "@/component/TunnelHero";
import WhyYou from "@/component/WhyShouldYou";

export default function Home() {
  return (
    <main>
      <PurpleClubSection />
      <hr className="text-[#d4ff3f]" />
      <WhyYou />
      <section id="work" style={{ minHeight: "100vh", padding: "12vh 6vw" }}>
        <h2 style={{ fontWeight: 500, fontSize: "2.5rem", margin: 0 }}>Selected work</h2>
      </section>
      <TunnelHero /> 
      <FaqSection />
    </main>
  );
}