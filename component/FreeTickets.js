
"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";

export default function FreeTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchTickets() {
      try {
        setLoading(true);
        setError("");

        const res = await fetch("/api/auth/user/free-ticket", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Unable to load tickets.");
        }

        if (active) {
          setTickets(data.tickets || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchTickets();

    return () => {
      active = false;
    };
  }, []);

  // Only show tickets that have not been attended.
  const availableTickets = tickets.filter(
    (ticket) => ticket.status === "REGISTERED"
  );

  if (loading) {
    return (
      <section className="flex min-h-[280px] items-center justify-center rounded-[1.5rem] border border-white/70 bg-white/50 shadow-lg backdrop-blur-xl">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-purple-100 border-t-[#6a3f9e]" />
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-[1.5rem] border border-red-200 bg-white/70 p-6 text-center text-sm text-red-600 shadow-sm backdrop-blur-xl">
        {error}
      </section>
    );
  }

  // Hide the complete section if there are no available tickets.
  if (!availableTickets.length) {
    return null;
  }

  return (
    <section className="relative h-fit overflow-hidden rounded-[1.5rem] border border-white/70 bg-gradient-to-br from-white/80 via-white/55 to-purple-50/70 p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.95),0_12px_32px_-8px_rgba(106,63,158,0.18)] backdrop-blur-xl sm:p-5">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#B9D63B]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-12 h-40 w-40 rounded-full bg-[#6a3f9e]/15 blur-3xl" />

      {/* Heading */}
      <div className="relative mb-4 text-center">
        <h2 className="text-lg font-extrabold tracking-tight text-[#35104D]">
          Your Free Ticket Is Available!
        </h2>

        <p className="mt-1 text-xs font-medium text-[#6f6577]">
          Show your QR code at the event entrance.
        </p>
      </div>

      {/* Available QR tickets */}
      <div className="relative space-y-4">
        {availableTickets.map((ticket) => (
          <div
            key={ticket.registrationId}
            className="relative overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-[#35164f] via-[#6a3f9e] to-[#48216e] p-4 shadow-[0_14px_35px_-12px_rgba(74,33,110,0.55)] sm:p-5"
          >
            {/* Decorative circles */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full border border-white/10" />

            <div className="pointer-events-none absolute -right-5 -top-5 h-24 w-24 rounded-full border border-white/10" />

            <div className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-[#B9D63B]/10 blur-2xl" />

            {/* QR Code */}
            <div className="relative flex items-center justify-center rounded-2xl bg-white p-3 shadow-[0_8px_25px_rgba(0,0,0,0.18)] sm:p-4">
              {ticket.qrCode ? (
                <QRCodeSVG
                  value={ticket.qrCode}
                  size={280}
                  level="H"
                  includeMargin
                  bgColor="#ffffff"
                  fgColor="#160c20"
                  className="h-auto w-full max-w-[280px]"
                />
              ) : (
                <div className="flex min-h-[240px] items-center justify-center text-sm text-red-600">
                  QR unavailable
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
