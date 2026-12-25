
"use client";

import Link from "next/link";
import { Home } from "lucide-react";

export default function FloatingHomeButton() {
  return (
    <Link
      href="/"
      aria-label="Go to home"
      title="Go to Home"
      className="fixed bottom-7 right-5 z-[9999] flex h-12 w-12 borde-2 border-[#d4ff3f] items-center justify-center rounded-full bg-purple-700 text-white shadow-xl transition-all duration-300 hover:scale-110 hover:bg-purple-800 active:scale-95"
    >
      <Home size={25} strokeWidth={2.3} />
    </Link>
  );
}