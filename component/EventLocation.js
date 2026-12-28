
"use client";

import { useState } from "react";
import { MapPin, Navigation, X, ExternalLink } from "lucide-react";

function getLocationDetails(mapsUrl, city = "") {
  if (!mapsUrl) return null;

  try {
    const decodedUrl = decodeURIComponent(mapsUrl);

    // Extract venue name from Google Maps /place/ URL.
    const placeMatch = decodedUrl.match(/\/place\/([^/@?]+)/i);

    let venueName = placeMatch?.[1]
      ? placeMatch[1].replace(/\+/g, " ").replace(/_/g, " ")
      : "";

    // Extract coordinates from Google Maps URL.
    const coordinateMatch = decodedUrl.match(
      /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/
    );

    // Alternative coordinate format: !3dLAT!4dLNG
    const alternativeCoordinates = decodedUrl.match(
      /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/
    );

    const latitude =
      coordinateMatch?.[1] || alternativeCoordinates?.[1];

    const longitude =
      coordinateMatch?.[2] || alternativeCoordinates?.[2];

    // Fallback: use coordinates or URL as search query.
    const destination =
      latitude && longitude
        ? `${latitude},${longitude}`
        : venueName
          ? `${venueName}${city ? `, ${city}` : ""}`
          : mapsUrl;

    if (!venueName) {
      venueName = city
        ? `Event Location, ${city}`
        : "View Event Location";
    } else if (city) {
      venueName = `${venueName}, ${city}`;
    }

    return {
      name: venueName,
      embedUrl: `https://www.google.com/maps?q=${encodeURIComponent(
        destination
      )}&output=embed`,
      directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
        destination
      )}`,
      originalUrl: mapsUrl,
    };
  } catch (error) {
    console.error("Location parsing error:", error);
    return null;
  }
}

export default function EventLocation({ location, city }) {
  const [isOpen, setIsOpen] = useState(false);

  const locationDetails = getLocationDetails(location, city);

  if (!locationDetails) return null;

  return (
    <>
      {/* Event Location Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 text-left text-sm font-medium text-purple-700 transition hover:text-purple-900 hover:underline"
      >
        <MapPin className="h-4 w-4 shrink-0" />

        <span>{locationDetails.name}</span>
      </button>

      {/* Location Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-3 sm:p-5"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-gray-200 p-4 sm:p-5">
              <div className="flex min-w-0 items-start gap-3">
                <div className="rounded-xl bg-purple-100 p-2.5 text-purple-700">
                  <MapPin className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <h2 className="font-bold text-gray-900">
                    Event Location
                  </h2>

                  <p className="mt-1 break-words text-sm text-gray-500">
                    {locationDetails.name}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close location"
                className="shrink-0 rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Map */}
            <div className="p-3 sm:p-5">
              <iframe
                title={`Map showing ${locationDetails.name}`}
                src={locationDetails.embedUrl}
                width="100%"
                height="350"
                className="rounded-xl border-0 bg-gray-100"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />

              {/* Actions */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={locationDetails.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-purple-800"
                >
                  <Navigation className="h-4 w-4" />
                  Get Directions
                </a>

                <a
                  href={locationDetails.originalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open in Google Maps
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
