"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

export default function ReferralTracker() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const code = searchParams.get("ref");

    if (!code) return;

    fetch(`/api/referral/track?ref=${encodeURIComponent(code)}`)
      .catch(console.error);

  }, [searchParams]);

  return null;
}