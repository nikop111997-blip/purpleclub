"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { usePageTransition } from "@/component/PageTransitionProvider";

export default function Navbar({ session }) {
  const { navigate } = usePageTransition();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);

  const ctaHref = session ? "/dashboard" : "#membership";
  const ctaLabel = session
    ? "See Your Purple World"
    : "Book your free purple experience";

  // Desktop: compact the bar after scrolling a little
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile menu: close on Escape, outside tap, or when resized to desktop
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const onResize = () => window.innerWidth >= 640 && setOpen(false);
    const onPointerDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-[100] w-full px-3 pt-3 font-sans sm:px-4 sm:pt-4"
    >
      <nav
        className={`mx-auto w-full max-w-5xl rounded-[2rem] border border-black/5 bg-white/90 backdrop-blur-2xl
          shadow-[0_8px_30px_rgba(0,0,0,0.12)] transition-[max-width,box-shadow] duration-500 ease-out sm:rounded-full
          ${scrolled ? "sm:max-w-3xl sm:shadow-[0_10px_40px_rgba(107,63,160,0.35)]" : ""}`}
      >
        {/* Top row */}
        <div
          className={`flex items-center justify-between px-4 py-2 transition-all duration-500 sm:pl-8 sm:pr-2
            ${scrolled ? "sm:py-1" : "sm:py-1.5"}`}
        >
          {/* Logo */}
          <Link
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setOpen(false);
              navigate("/");
            }}
            aria-label="Purple Club Home"
            className="flex shrink-0 items-center"
          >
            <img
              src="/logod.png"
              alt="Purple Club"
              className={`h-12 w-36 object-contain transition-all duration-500
                ${scrolled ? "sm:h-10 sm:w-32" : "sm:h-14 sm:w-44"}`}
            />
          </Link>

          {/* Desktop CTA */}
          <a
            href={ctaHref}
            className={`group hidden items-center gap-2 rounded-full border border-black/10 bg-[#d4ff3f] font-semibold text-black
              shadow-sm transition-all duration-500 hover:bg-[#c2f021] sm:inline-flex
              ${scrolled ? "px-5 py-2.5 text-sm" : "px-7 py-3.5 text-[15px]"}`}
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </a>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav-panel"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#d4ff3f] text-black
              border border-black/10 transition-transform duration-300 active:scale-95 sm:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile expanding panel */}
        <div
          id="mobile-nav-panel"
          aria-hidden={!open}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out sm:hidden
            ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
        >
          <div className="overflow-hidden">
            <div className="px-4 pb-4 pt-1">
              <div className="mb-3 h-px w-full bg-black/10" />
              <a
                href={ctaHref}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-black/10 bg-[#d4ff3f]
                  px-5 py-3.5 text-[15px] font-semibold text-black shadow-sm transition-colors active:bg-[#c2f021]"
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}