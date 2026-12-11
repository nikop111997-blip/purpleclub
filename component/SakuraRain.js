"use client";

import { useEffect } from "react";
import YZhanWeather from "yzhanweather";

export default function SakuraRain() {
  useEffect(() => {
    const sakura = new YZhanWeather();

    sakura.run("sakura", {
      maxDuration: 10,
    });

    return () => {
      sakura.clear();
    };
  }, []);

  return null;
}