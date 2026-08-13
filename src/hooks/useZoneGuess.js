import { useEffect, useState } from "react";
import { guessZoneFromIp } from "@/lib/zoneGuess.js";

export function useZoneGuess(enabled) {
  const [guess, setGuess] = useState(null);
  const [status, setStatus] = useState(enabled ? "loading" : "idle");

  useEffect(() => {
    if (!enabled) return undefined;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);

    guessZoneFromIp({ signal: controller.signal })
      .then((result) => {
        setGuess(result);
        setStatus(result ? "ready" : "none");
      })
      .catch(() => {
        setGuess(null);
        setStatus("none");
      })
      .finally(() => {
        window.clearTimeout(timer);
      });

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [enabled]);

  return { guess, status };
}
