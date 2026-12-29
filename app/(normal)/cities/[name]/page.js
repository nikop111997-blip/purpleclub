import NotFound from "@/app/not-found"
import AboutSection from "@/component/city/About"
import EventsSection from "@/component/city/EventsSection"
import ExperiencesSection from "@/component/city/ExperiencesSection"
import FoundingMembers from "@/component/city/FoundingMembers"
import GallerySection from "@/component/city/GallerySection"
import CityPage from "@/component/Mem"
import PopOutHero from "@/component/PopOutHero"
import PurpleClubSection from "@/component/PurpleClubSection"
import { auth } from "@/lib/auth"
import Image from "next/image"
const ALLOWED_CITIES = [
  "kota",
  "delhi-ncr",
  "mumbai",
  "hyderabad",
  "prayagraj",
  "varanasi",
];
export default async function Page({params}){
    const {name} =  await params 

     const session =  await auth()

      const city = decodeURIComponent(name).toLowerCase();

  if (!ALLOWED_CITIES.includes(city)) {
    return <NotFound />
  }
    return (
        <div className="bg-[#5c3f9e] font-sans">

   <PopOutHero name={name} />
          

<CityPage city={name} session={session} />
 <ExperiencesSection name={name} session={session} />

        </div>
    )
}