import {
  Moon,
  SlidersHorizontal,
  Sun,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { ZONES } from "@/lib/vacations.js";

export default function Header({
  schoolYear,
  zone,
  onSelectZone,
  resolvedTheme,
  onToggleTheme,
  zen,
  onToggleZen,
  onOpenSettings,
  minimal = false,
}) {
  return (
    <header className="relative z-10 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-baseline gap-3">
        <span className="text-base font-semibold tracking-tight text-[var(--vk-fg)]">
          VacancesKing
        </span>
        <span className="vk-mono text-[11px] text-[var(--vk-muted)]">
          {schoolYear}
        </span>
      </div>

      {!minimal && (
        <div className="flex items-center gap-2">
          {!zen && onSelectZone && (
            <div
              className="vk-glass flex items-center rounded-full p-0.5"
              role="group"
              aria-label="Zone scolaire"
            >
              {ZONES.map((item) => {
                const active = item === zone;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onSelectZone(item)}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-xs font-medium transition-all ${
                      active
                        ? "bg-[var(--vk-fg)] text-[var(--vk-bg)]"
                        : "text-[var(--vk-muted)] hover:text-[var(--vk-fg)]"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          )}

          {onToggleZen && (
            <button
              type="button"
              onClick={onToggleZen}
              aria-label={zen ? "Quitter le mode Zen" : "Mode Zen"}
              title={zen ? "Quitter le mode Zen (F)" : "Mode Zen (F)"}
              className="vk-glass flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--vk-muted)] transition-colors hover:text-[var(--vk-fg)]"
            >
              {zen ? (
                <Minimize2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
            </button>
          )}

          {!zen && onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                resolvedTheme === "dark" ? "Mode clair" : "Mode sombre"
              }
              title="Changer de thème (D)"
              className="vk-glass flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[var(--vk-muted)] transition-colors hover:text-[var(--vk-fg)]"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
            </button>
          )}

          {!zen && onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Réglages"
              title="Réglages (S)"
              className="vk-glass flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium text-[var(--vk-muted)] transition-colors hover:text-[var(--vk-fg)]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Réglages</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
