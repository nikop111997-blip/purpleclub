import AboutSection from "@/component/city/About"
import EventsSection from "@/component/city/EventsSection"
import FoundingMembers from "@/component/city/FoundingMembers"
import GallerySection from "@/component/city/GallerySection"
import CityPage from "@/component/Mem"
import PopOutHero from "@/component/PopOutHero"
import PurpleClubSection from "@/component/PurpleClubSection"
import { auth } from "@/lib/auth"
import Image from "next/image"

export default async function Page({params}){
    const {name} =  await params
     const session =  await auth()
    return (
        <div className="bg-[#5c3f9e] font-sans">

   <PopOutHero name={name} />
          

<AboutSection name={name} session={session}/>
<CityPage city={name} session={session} />

        </div>
    )
}