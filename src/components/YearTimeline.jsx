import { useMemo } from "react";
import {
  countNights,
  formatDate,
  getSchoolYearBounds,
  shortVacationName,
} from "@/lib/vacations.js";

const MONTHS = [
  "Sept",
  "Oct",
  "Nov",
  "Déc",
  "Jan",
  "Fév",
  "Mar",
  "Avr",
  "Mai",
  "Juin",
  "Juil",
];

function statusOf(vacation, now) {
  if (now >= vacation.end) return "past";
  if (now >= vacation.start && now < vacation.end) return "current";
  return "upcoming";
}

export default function YearTimeline({
  vacations,
  activeName,
  selectedName,
  onSelect,
  schoolYear,
  now,
}) {
  const { start: yearStart, end: yearEnd } = useMemo(
    () => getSchoolYearBounds(vacations, schoolYear),
    [vacations, schoolYear]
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

  if (!vacations.length) return null;

  return (
    <section
      className="vk-reveal flex w-full flex-col gap-6"
      aria-label="Année scolaire"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-3xl font-semibold tracking-tight text-[var(--vk-fg)] sm:text-4xl">
          Année {schoolYear}
        </h2>
        <span className="vk-mono text-[11px] text-[var(--vk-muted)]">
          Cliquez une période pour l&apos;inspecter
        </span>
      </div>

      {/* Luminous proportional year bar */}
      <div className="vk-glass rounded-3xl p-5 sm:p-7">
        <div className="relative h-12 w-full rounded-xl bg-[var(--vk-glass-border)]/40">
          {vacations.map((item) => {
            const left = pct(item.start);
            const width = Math.max(1.5, pct(item.end) - left);
            const status = statusOf(item, now);
            const isActive = item.name === activeName;

            return (
              <button
                key={item.name}
                type="button"
                onClick={() => onSelect?.(item.name)}
                title={`${item.name} (${formatDate(item.start)} – ${formatDate(item.end)})`}
                style={{
                  left: `${left}%`,
                  width: `${width}%`,
                  backgroundColor: isActive ? "var(--vk-fg)" : "var(--vk-fg)",
                  opacity: status === "past" ? 0.2 : isActive ? 0.9 : 0.45,
                }}
                className="absolute top-2 bottom-2 cursor-pointer rounded-md transition-opacity hover:opacity-100 focus:outline-none"
                aria-label={item.name}
              />
            );
          })}

          {/* Crisp NOW marker */}
          <div
            className="pointer-events-none absolute -top-2 -bottom-2 w-px"
            style={{
              left: `${nowPct}%`,
              backgroundColor: "var(--vk-fg)",
            }}
          />
        </div>

        <div className="mt-3 flex justify-between vk-mono text-[10px] text-[var(--vk-muted)]">
          {MONTHS.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>

        <ol className="mt-6 divide-y divide-[var(--vk-glass-border)]">
          {vacations.map((item) => {
            const status = statusOf(item, now);
            const isActive = item.name === activeName;
            const isSelected = item.name === selectedName;
            const days = Math.max(1, Math.ceil((item.start - now) / 86400000));
            const nights = countNights(item.start, item.end);

            return (
              <li key={item.name}>
                <button
                  type="button"
                  onClick={() => onSelect?.(item.name)}
                  className={`group flex w-full cursor-pointer items-center justify-between gap-4 py-3.5 text-left transition-opacity ${
                    status === "past" ? "opacity-45 hover:opacity-85" : ""
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          isActive || isSelected
                            ? "var(--vk-fg)"
                            : "var(--vk-faint)",
                      }}
                    />
                    <span className="truncate text-base font-medium text-[var(--vk-fg)] group-hover:translate-x-0.5 transition-transform">
                      {shortVacationName(item.name)}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-baseline gap-5 vk-mono text-xs">
                    <span className="hidden text-[var(--vk-muted)] sm:inline">
                      {formatDate(item.start)} — {formatDate(item.end)}
                    </span>
                    <span className="hidden text-[var(--vk-faint)] md:inline">
                      {nights} nuits
                    </span>
                    <span
                      className={`w-20 text-right ${
                        isActive
                          ? "text-[var(--vk-fg)]"
                          : "text-[var(--vk-muted)]"
                      }`}
                    >
                      {status === "past"
                        ? "passées"
                        : status === "current"
                          ? "en cours"
                          : `dans ${days} j`}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
