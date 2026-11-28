import { useState } from "react";
import { CalendarPlus, Check, Copy, Share2 } from "lucide-react";
import {
  buildShareText,
  buildVacationIcs,
  downloadIcs,
} from "@/lib/vacations.js";

const VIEWS = [
  { id: "now", label: "Maintenant" },
  { id: "year", label: "L'année" },
  { id: "zones", label: "Zones" },
];

export default function ShareBar({
  activeView,
  onChangeView,
  showTimeline,
  showZoneCompare,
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

  const exportCalendar = () => {
    downloadIcs(
      buildVacationIcs(vacations, zone, schoolYear),
      `vacances-zone-${zone}-${schoolYear}.ics`
    );
  };

  const visibleViews = VIEWS.filter((view) => {
    if (view.id === "year" && !showTimeline) return false;
    if (view.id === "zones" && !showZoneCompare) return false;
    return true;
  });

  return (
    <footer className="relative z-10 flex flex-col items-center gap-3 pt-2">
      <div className="vk-dock flex flex-wrap items-center justify-center gap-1 rounded-full p-1.5">
        <nav aria-label="Navigation" className="flex items-center gap-0.5">
          {visibleViews.map((view) => {
            const active = activeView === view.id;
            return (
              <button
                key={view.id}
                type="button"
                onClick={() => onChangeView(view.id)}
                aria-current={active ? "page" : undefined}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-[var(--vk-fg)] text-[var(--vk-bg)]"
                    : "text-[var(--vk-muted)] hover:text-[var(--vk-fg)]"
                }`}
              >
                {view.label}
              </button>
            );
          })}
        </nav>

        <span
          className="mx-1 hidden h-4 w-px bg-[var(--vk-glass-border)] sm:block"
          aria-hidden="true"
        />

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={share}
            title="Partager"
            aria-label="Partager"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--vk-muted)] transition-colors hover:bg-[var(--vk-glass-hover)] hover:text-[var(--vk-fg)]"
          >
            <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={copy}
            title={copied ? "Copié" : "Copier"}
            aria-label={copied ? "Copié" : "Copier"}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--vk-muted)] transition-colors hover:bg-[var(--vk-glass-hover)] hover:text-[var(--vk-fg)]"
          >
            {copied ? (
              <Check
                className="h-3.5 w-3.5"
                style={{ color: "var(--vk-accent)" }}
                strokeWidth={2}
              />
            ) : (
              <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={exportCalendar}
            title="Exporter .ics"
            aria-label="Exporter au format calendrier .ics"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--vk-muted)] transition-colors hover:bg-[var(--vk-glass-hover)] hover:text-[var(--vk-fg)]"
          >
            <CalendarPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      <div className="vk-mono flex items-center gap-4 text-[10px] text-[var(--vk-muted)]">
        <a
          href="https://www.data.gouv.fr/datasets/le-calendrier-scolaire/"
          target="_blank"
          rel="noreferrer"
          className="transition-colors hover:text-[var(--vk-fg)]"
        >
          source officielle
        </a>
        <span aria-hidden="true">·</span>
        <a
          href="https://github.com/Lamnxzp/VacancesKing"
          target="_blank"
          rel="noreferrer"
          className="transition-colors hover:text-[var(--vk-fg)]"
        >
          github
        </a>
      </div>
    </footer>
  );
}
