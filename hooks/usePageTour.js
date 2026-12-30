"use client";

import { useEffect, useRef } from "react";
import "@sjmc11/tourguidejs/dist/css/tour.min.css";

/**
 * steps: define outside the component. storageKey: unique per page.
 * ready: true once the page content is on screen.
 * Returns a function that replays the tour.
 */
export default function usePageTour(steps, storageKey, ready) {
  const tourRef = useRef(null);

  async function startTour() {
    try {
      // Loaded here because the library needs the browser.
      const { TourGuideClient } = await import("@sjmc11/tourguidejs/dist/tour.js");

      if (!tourRef.current) {
        const tour = new TourGuideClient({
          completeOnFinish: false, // "seen" is stored below instead
          activeStepInteraction: false,
          targetPadding: 12,
          debug: false,
        });
        tour.onAfterExit(() => {
          try {
            localStorage.setItem(storageKey, "1");
          } catch {}
        });
        tourRef.current = tour;
      }

      const tour = tourRef.current;
      if (tour.isVisible) return;

      // Skip steps whose element isn't on the page. Copy each step,
      // because the library replaces its selector with the element.
      tour.options.steps = steps
        .filter((step) => document.querySelector(step.target))
        .map((step) => ({ ...step }));
      await tour.start();
    } catch (error) {
      console.error("Tour error:", error);
    }
  }

  // Start automatically on the first visit.
  useEffect(() => {
    if (!ready) return;

    let seen = false;
    try {
      seen = localStorage.getItem(storageKey) === "1";
    } catch {}
    if (seen) return;

    const timer = setTimeout(startTour, 500);
    return () => clearTimeout(timer);
  }, [ready]);

  // Remove the tour's elements when leaving the page.
  useEffect(
    () => () => {
      const tour = tourRef.current;
      if (!tour) return;
      if (tour.isVisible) tour.exit().catch(() => {});
      tour.dialog?.remove();
      tour.backdrop?.remove();
      document.body.classList.remove("tg-no-interaction");
      tourRef.current = null;
    },
    []
  );

  return startTour;
}