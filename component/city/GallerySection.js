
"use client";

import { useMemo, useState } from "react";
import { Search, ArrowUpRight, X } from "lucide-react";

const galleryItems = [
  {
    id: 1,
    title: "Community Moments",
    category: "Community",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=900",
    size: "small",
  },
  {
    id: 2,
    title: "Fitness Together",
    category: "Fitness",
    image:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=1200",
    size: "wide",
  },
  {
    id: 3,
    title: "Wellness & Mindfulness",
    category: "Wellness",
    image:
      "https://images.unsplash.com/photo-1545389336-cf090694435e?w=900",
    size: "tall",
  },
  {
    id: 4,
    title: "Purple Experiences",
    category: "Events",
    image:
      "https://images.unsplash.com/photo-1506157786151-b8491531f063?w=1200",
    size: "wide",
  },
  {
    id: 5,
    title: "Movement & Energy",
    category: "Fitness",
    image:
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=900",
    size: "small",
  },
  {
    id: 6,
    title: "People & Connections",
    category: "Community",
    image:
      "https://images.unsplash.com/photo-1528605248644-14dd04022da1?w=900",
    size: "small",
  },
  {
    id: 7,
    title: "Weekend Celebrations",
    category: "Events",
    image:
      "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200",
    size: "tall",
  },
  {
    id: 8,
    title: "Healthy Living",
    category: "Wellness",
    image:
      "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=900",
    size: "small",
  },
  {
    id: 9,
    title: "Active Lifestyle",
    category: "Fitness",
    image:
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=1200",
    size: "wide",
  },
  {
    id: 10,
    title: "New Friendships",
    category: "Community",
    image:
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=900",
    size: "small",
  },
  {
    id: 11,
    title: "Purple Gatherings",
    category: "Events",
    image:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=900",
    size: "small",
  },
  {
    id: 12,
    title: "Mindful Moments",
    category: "Wellness",
    image:
      "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=900",
    size: "wide",
  },
];

const categories = [
  "All",
  "Fitness",
  "Wellness",
  "Events",
  "Community",
];

export default function GallerySection({ name = "Your City" }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);

  const filteredItems = useMemo(() => {
    return galleryItems.filter((item) => {
      const matchesCategory =
        activeCategory === "All" ||
        item.category === activeCategory;

      const matchesSearch =
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const getSizeClass = (size) => {
    const sizes = {
      small: "col-span-1 row-span-2",
      wide: "col-span-2 row-span-2",
      tall: "col-span-1 row-span-4",
    };

    return sizes[size] || sizes.small;
  };

  return (
    <section className="overflow-hidden bg-[#d4ff3f] px-4 py-16 sm:px-8 lg:px-12 lg:py-24">

      <div className="mx-auto max-w-[1400px]">

        {/* Header */}
        <div className="mb-9 flex flex-col justify-between gap-6 border-t border-black/10 pt-8 lg:flex-row lg:items-end">

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#5c3f9e]">
              PURPLE CLUB / GALLERY
            </p>

            <h2 className="text-4xl font-bold leading-[1.05] tracking-tight text-black sm:text-5xl">
              Life at Purple Club.
              <br />
              <span className="text-[#5c3f9e]">
                Moments from {name}.
              </span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-black/85 sm:text-base">
              A glimpse into the people, experiences and memories
              that make our community special. Explore the moments
              that bring Purple Club to life.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm font-semibold text-[#5c3f9e]">
            <span className="h-2 w-2 rounded-full bg-[#d4ff3f]" />
            OUR COMMUNITY IN PICTURES
          </div>

        </div>

        {/* Filters and Search */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">

          {/* Category Buttons */}
          <div className="flex flex-wrap items-center gap-2 border-b border-gray-300 pb-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={` px-5 py-2.5 text-xs font-semibold transition-all duration-300 ${
                  activeCategory === category
                    ? " text-black border-b"
                    : " text-black hover:bg-[#d4ff3f]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full lg:max-w-[300px]">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search gallery..."
              className="w-full rounded-full border border-black/10 bg-[#f8f8f8] py-3 pl-11 pr-5 text-sm text-black outline-none transition focus:border-[#5c3f9e]"
            />
          </div>

        </div>

        {/* Gallery Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid auto-rows-[100px] grid-cols-2 gap-3 sm:auto-rows-[120px] sm:grid-cols-3 lg:auto-rows-[120px] lg:grid-cols-4 lg:gap-4">

            {filteredItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedImage(item)}
                className={`group relative isolate overflow-hidden rounded-xl bg-[#5c3f9e]/10 text-left ${getSizeClass(item.size)}`}
              >

                {/* Image */}
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

                {/* Category */}
                <div className="absolute left-3 top-3">
                  <span className="rounded-full bg-[#d4ff3f] px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-black">
                    {item.category}
                  </span>
                </div>

                {/* Hover Details */}
                <div className="absolute inset-x-0 bottom-0 flex translate-y-3 items-end justify-between gap-2 p-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">

                  <div>
                    <h3 className="text-base font-bold text-white sm:text-lg">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-white/70">
                      Purple Club · {name}
                    </p>
                  </div>

                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#d4ff3f] text-black">
                    <ArrowUpRight size={18} />
                  </span>

                </div>

              </button>
            ))}

          </div>
        ) : (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl bg-[#f6f4f8] text-center">
            <Search size={35} className="mb-4 text-[#5c3f9e]/40" />
            <h3 className="text-xl font-bold text-black">
              No moments found
            </h3>
            <p className="mt-2 text-sm text-black/50">
              Try another category or search term.
            </p>
            <button
              onClick={() => {
                setActiveCategory("All");
                setSearch("");
              }}
              className="mt-5 rounded-full bg-[#5c3f9e] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Clear filters
            </button>
          </div>
        )}

        {/* Bottom */}
        <div className="mt-8 flex items-center justify-between border-t border-black/10 pt-6">
          <p className="text-xs text-black/50">
            Showing {filteredItems.length} of {galleryItems.length} moments
          </p>

          <p className="text-xs font-bold uppercase tracking-widest text-[#5c3f9e]">
            MOVE · CONNECT · EXPERIENCE
          </p>
        </div>

      </div>

      {/* Image Lightbox */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-5 backdrop-blur-sm"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#d4ff3f] text-black"
            aria-label="Close image"
          >
            <X size={22} />
          </button>

          <div
            className="relative max-h-[85vh] max-w-5xl overflow-hidden rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage.image}
              alt={selectedImage.title}
              className="max-h-[80vh] max-w-full object-contain"
            />

            <div className="bg-[#5c3f9e] px-5 py-4 text-white">
              <p className="text-lg font-bold">
                {selectedImage.title}
              </p>
              <p className="mt-1 text-xs text-white/70">
                {selectedImage.category} · Purple Club {name}
              </p>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
