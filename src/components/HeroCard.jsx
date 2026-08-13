import { truncateToDecimals } from "@/lib/utils.js";
import { formatDateLong, shortVacationName } from "@/lib/vacations.js";

function Clock({ parts, compactLabel, mode, current }) {
  if (mode === "compact") {
    return (
      <p className="mono text-sm text-[var(--vk-muted)] sm:text-base">
        {current ? "reprise dans" : "plus que"} {compactLabel}
      </p>
    );
  }

  const units = [
    [parts.days, "j"],
    [parts.hours, "h"],
    [parts.minutes, "m"],
    [parts.seconds, "s"],
  ];

  return (
    <div className="flex items-end gap-5 sm:gap-8">
      {units.map(([value, unit]) => {
        const display = String(value).padStart(2, "0");
        return (
          <div key={unit} className="flex items-baseline gap-1">
            <span
              key={display}
              className="display tick text-[2rem] leading-none sm:text-[2.75rem]"
            >
              {display}
            </span>
            <span className="mono text-[11px] text-[var(--vk-muted)]">
              {unit}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function HeroCard({
  vacation,
  progress,
  remainingMs,
  timeParts,
  compactLabel,
  countdownMode,
}) {
  const onVacation = Boolean(vacation?.current);
  const done = progress >= 100 && !onVacation;
  const shown = done ? "100.0000" : truncateToDecimals(progress, 4);
  const width = Math.min(100, Math.max(0, Number(shown)));

  return (
    <section className="flex flex-col items-start">
      <p className="mono text-[11px] tracking-[0.28em] uppercase text-[var(--vk-muted)]">
        {onVacation
          ? "en cours"
          : done
            ? "c'est l'heure"
            : "prochaines vacances"}
      </p>

      <h1 className="display mt-4 text-[clamp(2.6rem,8vw,5.4rem)] lowercase">
        {shortVacationName(vacation.name)}
      </h1>

      <div className="hero-num-wrap mt-6">
        <p className="display hero-num text-[var(--vk-fg)]">
          {shown}
          <span className="ml-[0.08em] align-top text-[0.22em] tracking-normal text-[var(--vk-muted)]">
            %
          </span>
        </p>
      </div>

      <div className="mt-8 w-full">
        <div className="rail" aria-hidden="true">
          <div className="rail-fill" style={{ width: `${width}%` }} />
          <div className="rail-needle" style={{ left: `${width}%` }} />
        </div>
      </div>

      <div className="mt-8 flex w-full flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {onVacation && (
            <p className="display mb-4 text-[1.7rem] leading-none">
              en vacances
            </p>
          )}
          {!done && (
            <Clock
              parts={timeParts}
              compactLabel={compactLabel}
              mode={countdownMode}
              current={onVacation}
            />
          )}
        </div>
        <p className="mono max-w-xs text-[12px] leading-relaxed text-[var(--vk-muted)] sm:text-right">
          {formatDateLong(vacation.start)}
          <br />
          {formatDateLong(vacation.end)}
          {remainingMs < 24 * 60 * 60 * 1000 && !onVacation && !done
            ? " · aujourd'hui"
            : ""}
        </p>
      </div>
    </section>
  );
}
