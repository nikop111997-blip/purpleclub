"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  Clock3,
  MapPin,
  UserPlus,
  ArrowRight,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from "lucide-react";

/* =========================================================
   THEME TOKENS
   page   #6a3f9e  (purple background)
   lime   #B9D63B  (primary action)
   ink    #120d1a  (image fade)
========================================================= */

// Liquid glass on the purple background
const GLASS =
  "border border-white/25 bg-gradient-to-br from-white/25 via-white/[0.07] to-white/[0.04] backdrop-blur-xl backdrop-saturate-200 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),inset_0_0_12px_rgba(255,255,255,0.08),0_8px_24px_rgba(40,15,70,0.25)]";

// Large glass panel
const GLASS_PANEL =
  "border border-white/25 bg-gradient-to-br from-white/[0.18] via-white/[0.07] to-white/[0.04] backdrop-blur-2xl backdrop-saturate-200 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5),inset_0_0_30px_rgba(255,255,255,0.05),0_30px_80px_rgba(40,15,70,0.45)]";

// Lime button
const LIME_BTN =
  "group/btn relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full border border-white/50 bg-gradient-to-b from-[#CBE75A] to-[#B9D63B] px-5 py-4 text-sm font-semibold text-[#1E2A00] shadow-[inset_0_1px_1px_rgba(255,255,255,0.8),inset_0_-2px_4px_rgba(88,112,0,0.25),0_8px_24px_rgba(185,214,59,0.4)] transition duration-300 ease-out hover:brightness-105 hover:shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),inset_0_-2px_4px_rgba(88,112,0,0.25),0_12px_32px_rgba(185,214,59,0.55)] active:scale-[0.98]";

const SHINE =
  "pointer-events-none absolute inset-x-4 top-px h-1/2 rounded-t-full bg-gradient-to-b from-white/60 to-transparent opacity-70";

/* Shared page shell: purple background with soft light */
function Shell({ children, center = true }) {
  return (
    <main
      className={`relative isolate min-h-screen overflow-hidden bg-[#6a3f9e] px-4 py-8 font-sans sm:px-6 sm:py-12 ${
        center ? "flex items-center justify-center" : ""
      }`}
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_15%_10%,rgba(255,255,255,0.22),transparent_38%),radial-gradient(circle_at_85%_90%,rgba(185,214,59,0.22),transparent_38%),linear-gradient(160deg,#7a4cb0_0%,#6a3f9e_45%,#5a2f8c_100%)]" />
      <div className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-[#B9D63B]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 -z-10 h-80 w-80 rounded-full bg-white/10 blur-3xl" />

      {children}
    </main>
  );
}


function getEventLocationDetails(location, city = "") {
  if (!location) return null;

  // Support both the string URL used by EventsClient and object-shaped
  // location values returned by older event records.
  const locationUrl =
    typeof location === "string"
      ? location
      : location.url ||
        location.mapsUrl ||
        location.googleMapsUrl ||
        location.locationUrl ||
        "";

  const fallbackName =
    typeof location === "object" && location.name ? location.name : "";

  if (!locationUrl || typeof locationUrl !== "string") {
    const name = fallbackName || city || "";
    return name
      ? {
          name,
          destination: `${name}${city && name !== city ? `, ${city}` : ""}`,
          embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(
            `${name}${city && name !== city ? `, ${city}` : ""}`
          )}&output=embed`,
          directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
            `${name}${city && name !== city ? `, ${city}` : ""}`
          )}`,
          originalUrl: "",
        }
      : null;
  }

  try {
    const rawUrl = locationUrl.trim();
    const decodedUrl = decodeURIComponent(rawUrl);
    const url = new URL(rawUrl);

    // Same venue extraction used in EventsClient.
    const placeMatch = url.pathname.match(/\/place\/([^/]+)/i);
    let placeName = placeMatch?.[1]
      ? decodeURIComponent(placeMatch[1].replace(/\+/g, "%20"))
          .replace(/_/g, " ")
          .trim()
      : "";

    // Also support Google Maps search URLs such as ?q=Venue+Name.
    if (!placeName) {
      placeName =
        url.searchParams.get("q") ||
        url.searchParams.get("query") ||
        url.searchParams.get("destination") ||
        "";
    }

    const coordinateMatch = decodedUrl.match(
      /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/
    );
    const alternativeCoordinateMatch = decodedUrl.match(
      /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/
    );

    const latitude = coordinateMatch?.[1] || alternativeCoordinateMatch?.[1];
    const longitude = coordinateMatch?.[2] || alternativeCoordinateMatch?.[2];

    const cleanPlaceName = (placeName || fallbackName)
      .replace(/\+/g, " ")
      .replace(/\s+/g, " ")
      .replace(/,$/, "")
      .trim();

    const displayName = cleanPlaceName
      ? `${cleanPlaceName}${city ? `, ${city}` : ""}`
      : city
        ? `Event Location, ${city}`
        : "View Event Location";

    // Use exact coordinates where available, matching EventsClient.
    const destination = latitude && longitude
      ? `${latitude},${longitude}`
      : `${cleanPlaceName || "Event Location"}${city ? `, ${city}` : ""}`;

    return {
      name: displayName,
      destination,
      embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(
        destination
      )}&output=embed`,
      directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        destination
      )}`,
      originalUrl: rawUrl,
    };
  } catch (error) {
    console.error("EVENT LOCATION URL ERROR:", error);
    const destination = `${locationUrl}${city ? `, ${city}` : ""}`;
    return {
      name: fallbackName || (city ? `Event Location, ${city}` : "View Event Location"),
      destination,
      embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(
        destination
      )}&output=embed`,
      directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        destination
      )}`,
      originalUrl: locationUrl,
    };
  }
}

export default function GuestInviteClient({ token }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [invite, setInvite] = useState(null);
  const [event, setEvent] = useState(null);
  const [inviter, setInviter] = useState(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);


  useEffect(() => {
    loadInvitation();
  }, [token]);

  async function loadInvitation() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`/api/invite/${token}`, {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data?.message || "This invitation is not available.");
      }

      setInvite(data.invite);
      setEvent(data.event);
      setInviter(data.inviter);
    } catch (err) {
      console.error("LOAD INVITATION ERROR:", err);

      setError(err?.message || "Unable to load invitation.");
    } finally {
      setLoading(false);
    }
  }

  function formatDate(date) {
    if (!date) return "";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "";
    }

    return parsed.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  /* ---------------- LOADING ---------------- */

  if (loading) {
    return (
      <Shell>
        <div className="text-center">
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl text-[#E4F58C] ${GLASS}`}
          >
            <Loader2 size={24} className="animate-spin" />
          </div>

          <p className="mt-4 text-sm text-white/75">
            Loading your invitation...
          </p>
        </div>
      </Shell>
    );
  }

  /* ---------------- ERROR ---------------- */

  if (error) {
    return (
      <Shell>
        <div className={`w-full max-w-md rounded-[2rem] p-8 text-center ${GLASS_PANEL}`}>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-300/40 bg-red-500/20 text-red-100">
            <AlertCircle size={26} />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-white">
            Invitation unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/70">{error}</p>
        </div>
      </Shell>
    );
  }

  if (!event || !invite) {
    return null;
  }

  /* ---------------- ALREADY ACCEPTED ---------------- */

  if (invite.status === "REGISTERED" || invite.status === "ATTENDED") {
    return (
      <Shell>
        <div className={`w-full max-w-md rounded-[2rem] p-8 text-center ${GLASS_PANEL}`}>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-b from-[#CBE75A] to-[#B9D63B] text-[#1E2A00] shadow-[0_8px_24px_rgba(185,214,59,0.45)]">
            <CheckCircle2 size={26} />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-white">
            Invitation already accepted
          </h1>

          <p className="mt-3 text-sm leading-6 text-white/70">
            This invitation has already been registered. Please log in to your
            Purple account to view your experience.
          </p>

          <a href="/auth?mode=login" className={`mt-6 ${LIME_BTN}`}>
            <span className={SHINE} />
            <span className="relative">Login to Purple</span>
            <ArrowRight
              size={17}
              className="relative transition-transform duration-300 group-hover/btn:translate-x-0.5"
            />
          </a>
        </div>
      </Shell>
    );
  }

  /* ---------------- INVITATION ---------------- */

  const d = event.date ? new Date(event.date) : null;
  const validDate = d && !Number.isNaN(d.getTime());

  const month = validDate
    ? d.toLocaleString("en-US", { month: "short" }).toUpperCase()
    : "";
  const day = validDate ? d.getDate() : "";
  const weekday = validDate
    ? d.toLocaleString("en-US", { weekday: "short" })
    : "";

  const inviterName = inviter?.name || "A Purple member";
  const inviterInitial = inviterName.trim().charAt(0).toUpperCase();
  const locationDetails = getEventLocationDetails(event.location, event.city);
  const mapEmbedUrl = locationDetails?.embedUrl || "";


  return (
    <Shell>
      <div className="w-full min-w-0 max-w-5xl">
        {/* Brand */}
     

        {/* Card */}
        <div className={`grid min-w-0 gap-3 rounded-[2.25rem] p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] ${GLASS_PANEL}`}>
          {/* ---------- Poster ---------- */}
          <div className="relative min-h-[320px] overflow-hidden rounded-[1.75rem]  md:min-h-[520px]">
            <img
              src={"/join.png"}
              alt={event.name}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent from-35% via-[#6a3f9e]/70 via-70% to-[#6a3f9e]" />

            {/* Date badge */}
            {validDate && (
              <div
                className={`absolute left-4 top-4 w-14 overflow-hidden rounded-2xl text-center ${GLASS}`}
              >
                <div className="bg-[#B9D63B] py-1 text-[10px] font-bold tracking-wider text-[#1E2A00]">
                  {month}
                </div>
                <div className="pt-1 text-lg font-bold leading-none text-white">
                  {day}
                </div>
                <div className="pb-1.5 text-[10px] font-medium text-white/70">
                  {weekday}
                </div>
              </div>
            )}

            {/* Title */}
            <div className="absolute inset-x-0 bottom-0 p-6">
              <span
                className={`relative mb-3 inline-flex items-center gap-1.5 overflow-hidden rounded-full px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white ${GLASS}`}
              >
                <Sparkles size={12} className="text-[#B9D63B]" />
                Purple Experience
              </span>

              <h2 className="text-3xl font-bold leading-[1.05] tracking-tight text-white sm:text-4xl">
                {event.name}
              </h2>
            </div>
          </div>

          {/* ---------- Content ---------- */}
          <div className="flex min-w-0 flex-col p-4 sm:p-6 lg:p-8">
            {/* Inviter */}
            <div className={`flex items-center gap-3 rounded-2xl p-3 ${GLASS}`}>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#CBE75A] to-[#B9D63B] text-base font-bold text-[#1E2A00] shadow-[0_6px_16px_rgba(185,214,59,0.4)]">
                {inviterInitial}
              </div>

              <div className="min-w-0">
                <p className="text-xs text-white/65">You've been invited by</p>

                <p className="truncate text-base font-bold text-white">
                  {inviterName}
                </p>
              </div>
            </div>

            <h1 className="mt-7 text-3xl font-bold leading-[1.05] tracking-tight text-white sm:text-4xl">
              You're invited to experience Purple.
            </h1>

            <p className="mt-3 text-sm leading-6 text-white/70">
              Register to reserve your place and get your personal event QR.
            </p>

            {/* Details */}
            <div className="mt-6 space-y-2.5">
              <EventDetail icon={CalendarDays} text={formatDate(event.date)} />

              {event.startTime && (
                <EventDetail
                  icon={Clock3}
                  text={`${event.startTime}${
                    event.endTime ? ` - ${event.endTime}` : ""
                  }`}
                />
              )}

              {locationDetails && (
                <EventDetail
                  icon={MapPin}
                  text={locationDetails.name}
                  onClick={locationDetails.originalUrl || locationDetails.destination ? () => setMapOpen(true) : undefined}
                />
              )}
            </div>

            {/* CTA */}
            <div className="mt-auto pt-8">
              <a href={`/invite/${token}/register`} className={LIME_BTN}>
                <span className={SHINE} />
                <span className="relative">Accept invitation</span>
                <ArrowRight
                  size={18}
                  className="relative transition-transform duration-300 group-hover/btn:translate-x-0.5"
                />
              </a>

              <p className="mt-3 text-center text-[11px] leading-5 text-white/60">
                You'll create a Purple account using your mobile number.
              </p>
            </div>
          </div>
        </div>
      </div>

      {mounted &&
        mapOpen &&
        (locationDetails.originalUrl || locationDetails.destination) &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Event location"
            className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 p-4 font-sans backdrop-blur-md"
            onClick={() => setMapOpen(false)}
          >
            <div
              className="relative w-full max-w-3xl overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#120d1a] text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 p-4 sm:p-5">
                <div className="flex min-w-0 items-center gap-2">
                  <MapPin className="shrink-0 text-[#B9D63B]" size={19} />
                  <h2 className="truncate text-lg font-bold">
                    {locationDetails.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMapOpen(false)}
                  aria-label="Close map"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-xl text-white/80 transition hover:bg-white/20"
                >
                  ×
                </button>
              </div>

              <div className="aspect-[4/3] w-full bg-white/5 sm:aspect-[16/9]">
                <iframe
                  title={`Map showing ${locationDetails.name}`}
                  src={mapEmbedUrl}
                  className="h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>

              <div className="p-4 sm:p-5">
                <a
                  href={locationDetails.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${LIME_BTN} !py-3`}
                >
                  <span className={SHINE} />
                  <span className="relative">Get directions in Google Maps</span>
                  <ArrowRight size={17} className="relative" />
                </a>
              </div>
            </div>
          </div>,
          document.body
        )}
    </Shell>
  );
}

/* =========================================================
   EVENT DETAIL ROW
========================================================= */

function EventDetail({ icon: Icon, text, onClick }) {
  if (!text) return null;

  const className =
    "flex min-w-0 w-full max-w-full items-center gap-3 overflow-hidden rounded-2xl border border-white/15 bg-white/[0.08] px-3.5 py-2.5 text-left shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] backdrop-blur-md";

  const content = (
    <>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-[#CBE75A] to-[#B9D63B] text-[#1E2A00]">
        <Icon size={16} />
      </div>
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-white/90">
        {text}
      </span>
      {onClick && (
        <span className="shrink-0 text-xs font-semibold text-[#DDF27A]">
          View map
        </span>
      )}
    </>
  );

  return onClick ? (
    <button type="button" onClick={onClick} className={`${className} transition hover:bg-white/[0.14]`}>
      {content}
    </button>
  ) : (
    <div className={className}>{content}</div>
  );
}