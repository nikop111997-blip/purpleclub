"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  MapPin,
  Search,
  CheckCircle2,
  LoaderCircle,
  Mail,
  Phone,
  ArrowRight,
  PartyPopper,
  Send,
} from "lucide-react";

const initialForm = {
  name: "",
  email: "",
  mobile: "",
  cityId: "",
  city: "",
  state: "",
};

export default function NotifyCityModal({ isOpen, onClose }) {
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [cityQuery, setCityQuery] = useState("");
  const [cities, setCities] = useState([]);
  const [cityLoading, setCityLoading] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const cityWrapperRef = useRef(null);
  const nameInputRef = useRef(null);
  const letterRef = useRef(null);
  const cityFieldRef = useRef(null);
  const [dropTop, setDropTop] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset form whenever modal opens
  useEffect(() => {
    if (!isOpen) return;

    setForm(initialForm);
    setCityQuery("");
    setCities([]);
    setError("");
    setSuccess(false);
    setDropdownOpen(false);
  }, [isOpen]);

  // City autocomplete API
  useEffect(() => {
    if (
      !isOpen ||
      form.cityId ||
      cityQuery.trim().length < 2
    ) {
      setCities([]);
      setCityLoading(false);
      setDropdownOpen(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setCityLoading(true);

        const response = await fetch(
          `/api/cities?q=${encodeURIComponent(cityQuery.trim())}`
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Could not load cities.");
        }

        if (!cancelled) {
          setCities(data.cities || []);
          setDropdownOpen(true);
        }
      } catch {
        if (!cancelled) {
          setCities([]);
          setDropdownOpen(false);
        }
      } finally {
        if (!cancelled) {
          setCityLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [cityQuery, isOpen, form.cityId]);

  // Place the suggestion list directly under the inline city blank
  useEffect(() => {
    const el = cityFieldRef.current;
    if (!dropdownOpen || !el) return;
    setDropTop(el.offsetTop + el.offsetHeight + 4);
  }, [dropdownOpen, cities, cityLoading, cityQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        cityWrapperRef.current &&
        !cityWrapperRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Body scroll lock and Escape key
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = setTimeout(() => {
      nameInputRef.current?.focus();
    }, 150);

    function handleKeyDown(event) {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, submitting, onClose]);

  function updateField(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  function selectCity(city) {
    setForm((previous) => ({
      ...previous,
      cityId: city.id,
      city: city.city,
      state: city.state || "",
    }));

    setCityQuery(
      city.state
        ? `${city.city}, ${city.state}`
        : city.city
    );

    setDropdownOpen(false);
    setCities([]);
    setCityLoading(false);
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.cityId || !form.city) {
      setError("Please select a city from the suggestions.");
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      setError("Please enter a valid email address.");
      return;
    }

    const digits = form.mobile.replace(/\D/g, "");

    if (digits.length < 10 || digits.length > 15) {
      setError("Please enter a valid mobile number.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch("/api/city-notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          mobile: form.mobile.trim(),
          cityId: form.cityId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Something went wrong. Please try again."
        );
      }

      setSuccess(true);

      setTimeout(() => {
        onClose();
      }, 1800);

    } catch (err) {
      setError(
        err.message || "Unable to submit. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!mounted || !isOpen) return null;

  const blank =
    "mx-1 inline-block min-w-0 rounded-md border-0 border-b-2 border-dashed border-[#6b3fa0] bg-[#d4ff3f]/35 px-2 py-0.5 text-center align-baseline font-serif text-base font-bold italic text-[#6b3fa0] outline-none transition placeholder:font-normal placeholder:text-[#24152e]/35 focus:border-solid focus:bg-[#d4ff3f]/70";

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center overflow-y-auto bg-[#180e20]/75 p-3 backdrop-blur-md sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notify-title"
        className="relative my-auto w-full max-w-xl -rotate-[0.6deg] rounded-[6px] border-2 border-[#24152e] bg-[#fffaf0] text-[#24152e] shadow-[8px_8px_0_#d4ff3f] max-sm:rotate-0"
      >
        {/* tape */}
        <span className="pointer-events-none absolute -top-3 left-1/2 h-6 w-28 -translate-x-1/2 rotate-2 bg-[#d4ff3f]/80 shadow-sm" />

        <button
          type="button"
          onClick={() => !submitting && onClose()}
          disabled={submitting}
          aria-label="Close"
          className="absolute right-3 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#24152e] bg-white text-black transition hover:rotate-90 disabled:opacity-50"
        >
          <X size={18} />
        </button>

        {success ? (
          <div className="flex min-h-[380px] flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-20 w-20 -rotate-6 items-center justify-center rounded-[25px] border-2 border-[#24152e] bg-[#d4ff3f] shadow-[4px_4px_0_#24152e]">
              <PartyPopper size={39} strokeWidth={1.7} />
            </div>
            <h3 className="mt-7 font-serif text-3xl font-bold italic tracking-tight">Letter delivered!</h3>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-[#24152e]/65">
              We can&apos;t wait to bring Purple Club to <strong>{form.city}</strong>. Keep an eye on your inbox!
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#e6f4a6] px-4 py-2 text-xs font-bold">
              <CheckCircle2 size={16} />
              You&apos;re part of what&apos;s next
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-5 pb-6 pt-7 sm:px-9 sm:pb-8">
            <p className="m-0 mb-1 inline-block -rotate-2 rounded-full bg-[#6b3fa0] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white">
              Bring Purple Experience to your city
            </p>
            <h2 id="notify-title" className="sr-only">
              Bring Purple Club to your city
            </h2>

            {/* the letter: ruled paper, inline blanks */}
            <div
              ref={letterRef}
              className="relative mt-4 font-serif text-base text-[#24152e]"
              style={{
                lineHeight: "2.75rem",
                backgroundImage:
                  "linear-gradient(transparent calc(2.75rem - 1px), rgba(107,63,160,0.18) calc(2.75rem - 1px))",
                backgroundSize: "100% 2.75rem",
              }}
            >
              <p className="m-0 text-xl font-bold italic text-[#6b3fa0]">Hello Purple Club Team,</p>

              <p className="m-0">
                My name is
                <input
                  ref={nameInputRef}
                  name="name"
                  type="text"
                  autoComplete="name"
                  aria-label="Your name"
                  value={form.name}
                  onChange={updateField}
                  placeholder="your name"
                  maxLength={100}
                  required
                  style={{ width: "10.5rem", maxWidth: "100%" }}
                  className={blank}
                />
                . I would love to see Purple Club open in
                <span ref={cityFieldRef} className="inline-block align-baseline">
                  <input
                    type="text"
                    autoComplete="off"
                    aria-label="Your city"
                    value={cityQuery}
                    onChange={(event) => {
                      setCityQuery(event.target.value);
                      setForm((previous) => ({ ...previous, cityId: "", city: "", state: "" }));
                      setDropdownOpen(true);
                      setError("");
                    }}
                    onFocus={() => {
                      if (cityQuery.length >= 2) setDropdownOpen(true);
                    }}
                    placeholder="search your city"
                    required
                    style={{ width: "11.5rem", maxWidth: "100%" }}
                    className={`${blank} ${form.cityId ? "!border-solid !border-[#47752c] !bg-[#e6f4a6] !text-[#2f5a18]" : ""}`}
                  />
                  {cityLoading && <LoaderCircle size={15} className="mr-1 inline animate-spin text-[#6b3fa0]" />}
                  {form.cityId && <CheckCircle2 size={16} className="mr-1 inline text-[#47752c]" />}
                </span>
                city, because I am really interested in being part of it. Here are my contact details: my mobile number is
                <input
                  name="mobile"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  aria-label="Your mobile number"
                  value={form.mobile}
                  onChange={updateField}
                  placeholder="mobile number"
                  maxLength={20}
                  required
                  style={{ width: "10.5rem", maxWidth: "100%" }}
                  className={blank}
                />
                and my email is
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  aria-label="Your email address"
                  value={form.email}
                  onChange={updateField}
                  placeholder="you@example.com"
                  maxLength={254}
                  required
                  style={{ width: "14rem", maxWidth: "100%" }}
                  className={blank}
                />
                . Please let me know the moment it&apos;s happening!
              </p>

              <p className="m-0 mt-1">Warm regards,</p>
              <p className="m-0 min-h-[2.75rem] text-xl font-bold italic text-[#6b3fa0]">
                {form.name.trim() || "your future member"}
              </p>

              {/* city suggestions, anchored under the blank */}
              {dropdownOpen && cityQuery.trim().length >= 2 && (
                <div
                  ref={cityWrapperRef}
                  style={{ top: dropTop, lineHeight: 1.3 }}
                  className="absolute left-0 right-0 z-30 max-h-48 overflow-y-auto rounded-xl border-2 border-[#24152e] bg-white p-1.5 font-sans shadow-[4px_4px_0_#d4ff3f] sm:right-auto sm:w-80"
                >
                  {cityLoading ? (
                    <div className="flex items-center gap-2 px-3 py-4 text-sm text-[#24152e]/60">
                      <LoaderCircle size={17} className="animate-spin" />
                      Finding your city...
                    </div>
                  ) : cities.length > 0 ? (
                    cities.map((city) => (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => selectCity(city)}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition hover:bg-[#f6a8d9]/35 focus-visible:bg-[#f6a8d9]/35 focus-visible:outline-none"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#6b3fa0]/10 text-[#6b3fa0]">
                          <MapPin size={17} />
                        </span>
                        <span>
                          <span className="block text-sm font-bold">{city.city}</span>
                          {city.state && <span className="mt-0.5 block text-xs text-[#24152e]/55">{city.state}</span>}
                        </span>
                        <ArrowRight size={15} className="ml-auto" />
                      </button>
                    ))
                  ) : (
                    <p className="m-0 px-3 py-4 text-sm text-[#24152e]/60">No cities found. Try another spelling.</p>
                  )}
                </div>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-red-300 bg-red-50 px-3 py-2.5 font-sans text-sm font-medium text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !form.cityId}
              className="group mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-[#24152e] bg-[#d4ff3f] px-4 py-3.5 font-sans text-sm font-bold text-[#24152e] shadow-[3px_3px_0_#24152e] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#24152e] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Sending your letter...
                </>
              ) : (
                <>
                  Send my letter
                  <Send size={17} className="transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>

            <p className="m-0 mt-3 text-center font-sans text-[11px] leading-relaxed text-[#24152e]/50">
              No spam. Just a little excitement when Purple Club gets closer to your city.
            </p>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}