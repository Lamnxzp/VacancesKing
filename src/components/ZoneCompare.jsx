import { useMemo } from "react";
import {
  formatDate,
  getSchoolYearBounds,
  pickActiveVacation,
  shortVacationName,
  ZONE_ACADEMIES,
  ZONES,
} from "@/lib/vacations.js";

function getDeltaLabel(baseVacation, targetVacation) {
  if (!baseVacation || !targetVacation) return null;
  if (baseVacation.name !== targetVacation.name) return null;
  const diffDays = Math.round(
    (targetVacation.start.getTime() - baseVacation.start.getTime()) / 86400000
  );
  if (diffDays === 0) return "même date";
  return diffDays > 0 ? `+${diffDays} j` : `${diffDays} j`;
}

export default function ZoneCompare({
  calendar,
  currentZone,
  onSelectZone,
  schoolYear,
  now,
}) {
  const { start: yearStart, end: yearEnd } = useMemo(
    () => getSchoolYearBounds(calendar?.[currentZone] || [], schoolYear),
    [calendar, currentZone, schoolYear]
  );

  const ribbonEnd = useMemo(() => {
    const d = new Date(yearEnd);
    d.setDate(d.getDate() + 14);
    return d;
  }, [yearEnd]);

  const totalSpan = Math.max(1, ribbonEnd.getTime() - yearStart.getTime());
  const pct = (date) =>
    Math.min(
      100,
      Math.max(0, ((date.getTime() - yearStart.getTime()) / totalSpan) * 100)
    );
  const nowPct = pct(now);

  if (!calendar) return null;

  const myNext = pickActiveVacation(calendar[currentZone] || [], now);

  return (
    <section
      className="vk-reveal flex w-full flex-col gap-6"
      aria-label="Comparaison des zones A, B et C"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-3xl font-semibold tracking-tight text-[var(--vk-fg)] sm:text-4xl">
          Zones A · B · C
        </h2>
        <span className="vk-mono text-[11px] text-[var(--vk-muted)]">
          Cliquez une piste pour changer de zone
        </span>
      </div>

      <div className="vk-glass relative rounded-3xl p-5 sm:p-7">
        <div className="relative divide-y divide-[var(--vk-glass-border)]">
          {/* Crisp vertical NOW marker across all 3 tracks */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 z-10 w-px"
            style={{
              left: `calc(3rem + (100% - 3rem) * ${nowPct / 100})`,
              backgroundColor: "var(--vk-fg)",
            }}
          />

          {ZONES.map((zone) => {
            const items = calendar[zone] || [];
            const yours = zone === currentZone;
            const next = pickActiveVacation(items, now);
            const delta = yours ? "actuelle" : getDeltaLabel(myNext, next);

            return (
              <button
                key={zone}
                type="button"
                onClick={() => onSelectZone?.(zone)}
                className="group flex w-full cursor-pointer flex-col py-5 first:pt-1 last:pb-1 text-left"
              >
                <div className="flex w-full items-center">
                  <div className="flex w-12 shrink-0 items-center gap-1.5">
                    <span
                      className={`text-xl font-semibold ${
                        yours
                          ? "text-[var(--vk-fg)]"
                          : "text-[var(--vk-muted)] group-hover:text-[var(--vk-fg)]"
                      }`}
                    >
                      {zone}
                    </span>
                    {yours && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[var(--vk-fg)]"
                      />
                    )}
                  </div>

                  <div className="relative h-8 flex-1 rounded-lg bg-[var(--vk-glass-border)]/40">
                    {items.map((item) => {
                      const left = pct(item.start);
                      const width = Math.max(1.5, pct(item.end) - left);
                      const isPast = now >= item.end;
                      const isNext = next && next.name === item.name;
                      return (
                        <span
                          key={item.name}
                          title={`${item.name} : ${formatDate(item.start)} – ${formatDate(item.end)}`}
                          style={{
                            left: `${left}%`,
                            width: `${width}%`,
                            backgroundColor: "var(--vk-fg)",
                            opacity: isPast
                              ? 0.18
                              : yours && isNext
                                ? 0.92
                                : yours
                                  ? 0.62
                                  : 0.35,
                          }}
                          className="absolute top-1.5 bottom-1.5 block rounded-sm transition-opacity group-hover:opacity-90"
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 pl-12 vk-mono text-xs">
                  <span
                    className={
                      yours ? "text-[var(--vk-fg)]" : "text-[var(--vk-muted)]"
                    }
                  >
                    {next
                      ? `${shortVacationName(next.name)} · ${
                          next.current
                            ? `jusqu'au ${formatDate(next.end)}`
                            : `${formatDate(next.start)} — ${formatDate(next.end)}`
                        }`
                      : "Année terminée"}
                  </span>
                  <span className="text-[11px] text-[var(--vk-muted)]">
                    {delta || ""}
                  </span>
                </div>

                <p className="mt-1.5 pl-12 text-[11px] leading-relaxed text-[var(--vk-muted)]/75">
                  {ZONE_ACADEMIES[zone]}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
