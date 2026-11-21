import AboutSection from "@/component/city/About"
import EventsSection from "@/component/city/EventsSection"
import FoundingMembers from "@/component/city/FoundingMembers"
import GallerySection from "@/component/city/GallerySection"
import PurpleClubSection from "@/component/PurpleClubSection"
import Image from "next/image"

export default async function Page({params}){
    const {name} =  await params
    return (
        <div className="bg-[#5c3f9e] font-sans">
            <div className="relative mt-16 sm:mt-0    w-full overflow-hidden">
  <img
    src="/kota.png"
    fill
    alt={name}
    className="object-cover"
  />
</div>
          

<AboutSection name={name}/>
<EventsSection />
<FoundingMembers name={name}/>
<GallerySection />

        </div>
    )
}