
"use client";

import Image from "next/image";

const galleryImages = [
  {
    id: 1,
    src: "/kotafrontsss.png",
    alt: "Purple community experience",
    title: "Move Together",
  },
  {
    id: 2,
    src: "/heyfrontss.png",
    alt: "Community wellness session",
    title: "Feel Alive",
  },
  {
    id: 3,
    src: "/delfront.png",
    alt: "Friends enjoying fitness",
    title: "Grow Together",
  },
];

export default function GallerySection() {
  return (
    <section className="py-24 bg-[#ccff00]">
      <div className="">

        {/* Three Images */}
        <div className="grid grid-cols-1 gap-24 sm:grid-cols-2 lg:grid-cols-3">
          {galleryImages.map((image) => (
            <div
              key={image.id}
              className="group relative h-[420px] overflow-hidden  sm:h-[380px] lg:h-[420px]"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
              />

       
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
