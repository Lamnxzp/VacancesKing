import { truncateToDecimals } from "@/lib/utils.js";
import {
  DEFAULT_SCHOOL_WEEKDAYS,
  countNights,
  countSchoolDays,
  formatCompactDuration,
  formatDate,
  formatDateLong,
  shortVacationName,
} from "@/lib/vacations.js";
import DayMatrix from "@/components/DayMatrix.jsx";

function VernierProgress({ progress, startLabel, endLabel }) {
  const clamped = Math.min(100, Math.max(0, progress));
  const tickCount = 48;

  return (
    <div className="w-full">
      <div
        className="relative flex h-7 w-full items-center justify-between"
        aria-hidden="true"
      >
        {Array.from({ length: tickCount }, (_, i) => {
          const pct = (i / (tickCount - 1)) * 100;
          const filled = pct <= clamped;
          const isMajor = i % 12 === 0 || i === tickCount - 1;
          return (
            <span
              key={i}
              className="block w-px rounded-full transition-opacity duration-300"
              style={{
                height: isMajor ? "18px" : "10px",
                backgroundColor: "var(--vk-fg)",
                opacity: filled
                  ? isMajor
                    ? 0.95
                    : 0.72
                  : isMajor
                    ? 0.24
                    : 0.14,
              }}
            />
          );
        })}

        {/* Smooth gliding precision cursor at exact progress % */}
        <span
          className="pointer-events-none absolute top-0 bottom-0 w-[2px] -translate-x-1/2 rounded-full bg-[var(--vk-fg)]"
          style={{
            left: `${clamped}%`,
            transition: "left 800ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </div>

      <div className="mt-2 flex items-center justify-between vk-mono text-[11px] text-[var(--vk-muted)]">
        <span>{startLabel}</span>
        <span>{endLabel}</span>
      </div>
    </div>
  );
}

function CountdownReadout({ parts, compactLabel, mode, current, past }) {
  if (past) {
    return (
      <p className="text-2xl font-light text-[var(--vk-muted)] sm:text-3xl">
        Période terminée
      </p>
    );
  }

  if (mode === "compact") {
    return (
      <p className="text-3xl font-medium tracking-tight text-[var(--vk-fg)] sm:text-5xl">
        <span className="font-light text-[var(--vk-muted)]">
          {current ? "Reprise dans " : "Plus que "}
        </span>
        {compactLabel}
      </p>
    );
  }

  const units = [
    { value: parts.days, label: parts.days > 1 ? "jours" : "jour" },
    { value: parts.hours, label: parts.hours > 1 ? "heures" : "heure" },
    { value: parts.minutes, label: "min" },
    { value: parts.seconds, label: "sec" },
  ];

  return (
    <div className="flex flex-wrap items-baseline gap-x-5 gap-y-3 sm:gap-x-8">
      {units.map(({ value, label }) => (
        <div key={label} className="flex flex-col">
          <span className="vk-mono text-[clamp(2.25rem,6vw,4.5rem)] leading-none font-normal tracking-[-0.04em] text-[var(--vk-fg)]">
            {String(value).padStart(2, "0")}
          </span>
          <span className="vk-mono mt-2 text-[10px] tracking-[0.18em] uppercase text-[var(--vk-muted)]">
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function HeroCard({
  vacation,
  vacations,
  progress,
  remainingMs,
  timeParts,
  compactLabel,
  countdownMode,
  yearProgress,
  roundingMethod,
  schoolWeekdays = DEFAULT_SCHOOL_WEEKDAYS,
  isPreview = false,
  onResetPreview,
  now,
  zen = false,
}) {
  const isPast = Boolean(vacation && now && now >= vacation.end);
  const onVacation = Boolean(vacation?.current && !isPast);
  const done = !isPast && progress >= 100 && !onVacation;
  const shownPercent =
    isPast || done ? "100.0000" : truncateToDecimals(progress, 4);
  const [wholePct, fracPct] = shownPercent.split(".");

  const schoolDays =
    onVacation || isPast
      ? 0
      : countSchoolDays(now, vacation.start, schoolWeekdays);
  const nights = countNights(vacation.start, vacation.end);
  const summer = vacations.find((item) => /été/i.test(item.name));
  const summerMs = summer ? summer.start.getTime() - now.getTime() : 0;
  const summerNow =
    summer &&
    now.getTime() >= summer.start.getTime() &&
    now.getTime() < summer.end.getTime();

  const matrixStart = onVacation ? vacation.start : vacation.last;
  const matrixEnd = onVacation ? vacation.end : vacation.start;

  return (
    <section className="vk-reveal flex w-full flex-col gap-9">
      <div className="flex flex-col">
        {isPreview && onResetPreview && (
          <button
            type="button"
            onClick={onResetPreview}
            className="vk-mono mb-3 self-start cursor-pointer text-[11px] text-[var(--vk-muted)] underline underline-offset-4 transition-colors hover:text-[var(--vk-fg)]"
          >
            ← revenir à l&apos;actuelle
          </button>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h1 className="text-[clamp(2.8rem,7vw,5.4rem)] leading-[0.95] font-semibold tracking-[-0.04em] text-[var(--vk-fg)]">
            {shortVacationName(vacation.name)}
          </h1>
          <p className="vk-mono text-xs text-[var(--vk-muted)] sm:pb-1.5 sm:text-right">
            {formatDateLong(vacation.start)} — {formatDateLong(vacation.end)}
            {remainingMs < 24 * 60 * 60 * 1000 &&
            remainingMs > 0 &&
            !onVacation &&
            !done &&
            !isPast
              ? " · Aujourd'hui"
              : ""}
          </p>
        </div>

        {/* Countdown + Precision Percentage on the same baseline */}
        <div className="mt-8 flex flex-col gap-6 sm:mt-10 sm:flex-row sm:items-end sm:justify-between">
          <CountdownReadout
            parts={timeParts}
            compactLabel={compactLabel}
            mode={countdownMode}
            current={onVacation}
            past={isPast}
          />

          <div className="flex flex-col sm:items-end">
            <span className="vk-mono text-[clamp(1.65rem,3.6vw,2.6rem)] leading-none tracking-tight text-[var(--vk-fg)]">
              {wholePct}
              <span className="text-[var(--vk-muted)]">,{fracPct}</span>
              <span className="ml-1 text-sm text-[var(--vk-muted)]">%</span>
            </span>
            <span className="vk-mono mt-2 text-[10px] tracking-[0.18em] uppercase text-[var(--vk-muted)]">
              {isPast ? "terminé" : onVacation ? "écoulé" : "progression"}
            </span>
          </div>
        </div>

        {/* Full-width Linear Vernier Progress Scale */}
        <div className="mt-8">
          <VernierProgress
            progress={isPast ? 100 : progress}
            startLabel={formatDate(matrixStart)}
            endLabel={formatDate(matrixEnd)}
          />
        </div>
      </div>

      {/* Interactive Day Matrix + Floating Telemetry */}
      {!zen && (
        <div className="vk-glass rounded-3xl p-5 sm:p-6">
          <DayMatrix
            start={matrixStart}
            end={matrixEnd}
            now={now}
            onVacation={onVacation}
            schoolDays={schoolDays}
            nights={nights}
            schoolWeekdays={schoolWeekdays}
          />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[var(--vk-glass-border)] pt-4 vk-mono text-[11px] text-[var(--vk-muted)]">
            <span>
              {onVacation
                ? "0 jour de cours"
                : isPast
                  ? "période passée"
                  : `${schoolDays} jours de cours`}
            </span>
            <span>
              {nights} nuit{nights > 1 ? "s" : ""} ({formatDate(vacation.start)}{" "}
              – {formatDate(vacation.end)})
            </span>
            <span>
              année {truncateToDecimals(yearProgress, 1).replace(".", ",")} %
            </span>
            {summerNow ? (
              <span>été en cours</span>
            ) : summerMs > 0 ? (
              <span>
                été dans {formatCompactDuration(summerMs, roundingMethod)}
              </span>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}
