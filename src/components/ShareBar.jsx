import { useState } from "react";
import {
  buildShareText,
  buildVacationIcs,
  downloadIcs,
} from "@/lib/vacations.js";

export default function ShareBar({
  vacation,
  vacations,
  progress,
  timeLeft,
  zone,
  schoolYear,
}) {
  const [copied, setCopied] = useState(false);
  const text = buildShareText({ vacation, progress, timeLeft, zone });

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "VacancesKing",
          text,
          url: window.location.href,
        });
        return;
      } catch (error) {
        if (error?.name === "AbortError") return;
      }
    }
    await copy();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch (error) {
      console.error("Clipboard failed", error);
    }
  };

  const calendar = () => {
    downloadIcs(
      buildVacationIcs(vacations, zone, schoolYear),
      `vacances-zone-${zone}-${schoolYear}.ics`
    );
  };

  return (
    <div className="mono flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-[var(--vk-muted)]">
      <button type="button" className="linkish" onClick={share}>
        partager
      </button>
      <button type="button" className="linkish" onClick={copy}>
        {copied ? "copié" : "copier"}
      </button>
      <button type="button" className="linkish" onClick={calendar}>
        calendrier
      </button>
      <a
        href="https://github.com/Lamnxzp/VacancesKing"
        target="_blank"
        rel="noreferrer"
        className="linkish"
      >
        github
      </a>
    </div>
  );
}
