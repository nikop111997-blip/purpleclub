"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Search,
  MapPin,
  X,
  Loader2,
  Heart,
} from "lucide-react";

import { CITIES } from "@/app/data/cities";
import NotifyCityModal from "./NotifyCityModal";

// Your YouTube video ID (must be Public/Unlisted with "Allow embedding" ON)
const YOUTUBE_VIDEO_ID = "RaeGnFAYQBs";

const normalize = (value = "") =>
  value.toLowerCase().trim().replace(/[^a-z0-9]/g, "");

/* ------------------------------------------------------------------ */
/* YouTube background player (uses the IFrame API to force autoplay)   */
/* ------------------------------------------------------------------ */
function YouTubeBackground({ videoId }) {
  const hostRef = useRef(null);

  useEffect(() => {
    let player;
    let cancelled = false;

    const init = () => {
      if (cancelled || !hostRef.current) return;

      // YT replaces its target node, so give it a fresh child (keeps React happy)
      const target = document.createElement("div");
      hostRef.current.appendChild(target);

      player = new window.YT.Player(target, {
        videoId,
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          autoplay: 1,
          mute: 1,
          loop: 1,
          playlist: videoId, // required for loop
          controls: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          iv_load_policy: 3,
          disablekb: 1,
          fs: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            e.target.mute();
            e.target.playVideo();
          },
          // 100 = private/deleted, 101/150/153 = embedding disabled
          onError: (e) => console.error("YouTube error code:", e.data),
        },
      });
    };

    if (window.YT?.Player) {
      init();
    } else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        init();
      };
      if (!document.getElementById("yt-iframe-api")) {
        const s = document.createElement("script");
        s.id = "yt-iframe-api";
        s.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(s);
      }
    }

    return () => {
      cancelled = true;
      player?.destroy?.();
    };
  }, [videoId]);

  return (
    <div
      ref={hostRef}
      className="pointer-events-none absolute inset-0 -z-20 overflow-hidden
        [&_iframe]:absolute [&_iframe]:left-1/2 [&_iframe]:top-1/2
        [&_iframe]:h-[56.25vw] [&_iframe]:min-h-full
        [&_iframe]:w-[177.78vh] [&_iframe]:min-w-full
        [&_iframe]:-translate-x-1/2 [&_iframe]:-translate-y-1/2
        [&_iframe]:scale-[1.08]"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Main section                                                        */
/* ------------------------------------------------------------------ */
export default function PurpleClubSection() {
  const [query, setQuery] = useState("");
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [showNotifyForm, setShowNotifyForm] = useState(false);
  const [wishlistCity, setWishlistCity] = useState("");

  // Portal state
  const searchRef = useRef(null);
  const dropdownRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });

  const isOpen = query.trim().length >= 2;

  const closeNotifyForm = useCallback(() => {
    setShowNotifyForm(false);
  }, []);

  const clearSearch = useCallback(() => {
    setQuery("");
    setCities([]);
    setSearched(false);
  }, []);

  // Portal needs `document`, so wait until the client has mounted (SSR safe)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Position the dropdown right under the search bar
  const updateDropdownPos = useCallback(() => {
    if (!searchRef.current) return;
    const rect = searchRef.current.getBoundingClientRect();
    setDropdownPos({
      top: rect.bottom + 12, // same as mt-3
      left: rect.left,
      width: rect.width,
    });
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;

    updateDropdownPos();
    window.addEventListener("resize", updateDropdownPos);
    window.addEventListener("scroll", updateDropdownPos, true); // capture: catches nested scrolls

    return () => {
      window.removeEventListener("resize", updateDropdownPos);
      window.removeEventListener("scroll", updateDropdownPos, true);
    };
  }, [isOpen, updateDropdownPos]);

  // Close on outside click (dropdown lives outside the search wrapper now)
  useEffect(() => {
    if (!isOpen) return;

    const onMouseDown = (e) => {
      if (
        !searchRef.current?.contains(e.target) &&
        !dropdownRef.current?.contains(e.target)
      ) {
        clearSearch();
      }
    };

    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [isOpen, clearSearch]);

  // Find matching launch cities from your existing CITIES array
  const matchedCities = useMemo(() => {
    return cities
      .map((result) => {
        const match = CITIES.find(
          (item) =>
            normalize(item.name || item.city) === normalize(result.city)
        );
        return match || null;
      })
      .filter(Boolean)
      .filter(
        (city, index, self) =>
          self.findIndex((item) => item.slug === city.slug) === index
      );
  }, [cities]);

  // Search cities API with debounce
  useEffect(() => {
    if (query.trim().length < 2) {
      setCities([]);
      setSearched(false);
      setLoading(false);
      return;
    }

    let active = true;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setSearched(false);

        const response = await fetch(
          `/api/cities?q=${encodeURIComponent(query.trim())}`
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "City search failed");
        }

        if (active) {
          setCities(data.cities || []);
          setSearched(true);
        }
      } catch (error) {
        console.error("City search error:", error);
        if (active) {
          setCities([]);
          setSearched(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleWishlist = (cityName = query) => {
    setWishlistCity(cityName.trim());
    setShowNotifyForm(true);
  };

  return (
    <>
      <section className="relative isolate flex min-h-[715px] w-full items-end font-sans justify-center overflow-hidden bg-[#d4ff3f] px-5 py-24 md:min-h-[860px]">
        {/* YouTube Background */}
        <YouTubeBackground videoId={YOUTUBE_VIDEO_ID} />

        {/* Dark Purple Overlay */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#210b32]/45 via-[#350a50]/55 to-[#30083f]/65" />

        {/* Main Content */}
        <div className="relative z-10 mx-auto w-full max-w-[1050px] text-center">
          <h1 className="font-sans text-lg font-normal uppercase leading-[1.15] tracking-[-0.025em] text-white sm:text-4xl md:text-[26px]">
            Walk In Whoever You Are.
          </h1>

          <h2 className="mt-1 font-sans text-2xl font-extrabold uppercase leading-[1.12] tracking-[-0.035em] text-[#d4ff3f] sm:text-4xl md:text-[56px]">
            Walk Out Unstoppable.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-white/85 md:text-lg">
            Strong isn&apos;t a size, a score, or a starting line. It&apos;s
            showing up, and finding the people who show up with you.
          </p>

          {/* Search */}
          <div
            ref={searchRef}
            className="relative mx-auto mt-12 w-full max-w-[450px]"
          >
            <div className="flex items-center rounded-full border border-white/30 bg-white/20 backdrop-blur-2xl p-[5px] shadow-2xl">
              <div className="flex min-w-0 flex-1 items-center pl-3 md:pl-4">
                <MapPin size={17} className="mr-2 shrink-0 text-[#f0dff8]" />

                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") clearSearch();
                  }}
                  placeholder="Drop your city, ZIP..."
                  className="w-full min-w-0 bg-transparent py-2.5 text-[12px] text-[#fffeff] outline-none placeholder:text-gray-100 sm:text-sm"
                />

                {query && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="mr-2 shrink-0 text-gray-400 hover:text-gray-700"
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (query.trim().length >= 2 && !loading) {
                    if (matchedCities.length === 0 && searched) {
                      handleWishlist();
                    }
                  }
                }}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#d4ff3f] border px-4 py-3 text-xs text-black shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-1px_0_rgba(255,255,255,0.12)] transition hover:bg-[#d4ff3f] cursor-pointer sm:px-6 sm:text-sm"
              >
                {loading ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Search size={18} />
                )}
                Find My Club
              </button>
            </div>

            {/* Search Results (rendered in a portal so it sits above everything) */}
            {isOpen &&
              mounted &&
              createPortal(
                <div
                  ref={dropdownRef}
                  style={{
                    position: "fixed",
                    top: dropdownPos.top,
                    left: dropdownPos.left,
                    width: dropdownPos.width,
                  }}
                  className="z-[9999] overflow-hidden rounded-2xl border border-white/20 bg-white text-left shadow-2xl"
                >
                  {loading && (
                    <div className="flex items-center justify-center gap-3 p-5 text-sm text-gray-500">
                      <Loader2 size={18} className="animate-spin" />
                      Scouting your Purple Club...
                    </div>
                  )}

                  {!loading && searched && matchedCities.length > 0 && (
                    <div className="p-3">
                      <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                        Clubs waiting for you
                      </p>

                      {matchedCities.map((city) => (
                        <Link
                          key={city.slug}
                          href={`/cities/${city.slug}`}
                          onClick={clearSearch}
                          className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-purple-50"
                        >
                          <div className="relative h-[65px] w-[65px] shrink-0 overflow-hidden rounded-lg bg-purple-100">
                            {city.image && (
                              <Image
                                src={city.image}
                                alt={city.name || city.city}
                                fill
                                sizes="65px"
                                className="object-cover transition duration-500 group-hover:scale-110"
                              />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3 className="font-bold text-[#281334]">
                              {city.name || city.city}
                            </h3>
                            <p className="mt-1 text-xs text-gray-500">
                              Your people are already here
                            </p>
                          </div>

                          <ArrowUpRight
                            size={19}
                            className="mr-2 text-[#5b1476]"
                          />
                        </Link>
                      ))}
                    </div>
                  )}

                  {!loading && searched && matchedCities.length === 0 && (
                    <div className="px-5 py-7 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-purple-50 text-[#641580]">
                        <MapPin size={23} />
                      </div>

                      <h3 className="text-lg font-bold text-[#281334]">
                        Your city&apos;s next on our radar 💜
                      </h3>

                      <p className="mx-auto mt-2 max-w-[300px] text-sm leading-6 text-gray-500">
                        Purple Club hasn&apos;t landed in {query.trim()} yet,
                        but every wishlist moves you up the list. Raise your
                        hand and we&apos;ll tell you the second doors open.
                      </p>

                      <button
                        type="button"
                        onClick={() => handleWishlist()}
                        className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-[#4b096c] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#65118a]"
                      >
                        <Heart size={17} />
                        Bring Purple Club to {query.trim()}
                        <ArrowUpRight size={16} />
                      </button>
                    </div>
                  )}
                </div>,
                document.body
              )}
          </div>
        </div>
      </section>

      {/* Existing Wishlist Modal */}
      <NotifyCityModal
        isOpen={showNotifyForm}
        onClose={closeNotifyForm}
        cityName={wishlistCity}
      />
    </>
  );
}