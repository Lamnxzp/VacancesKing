import { truncateToDecimals } from "@/lib/utils.js";
import {
  countNights,
  countWeekdays,
  formatCompactDuration,
} from "@/lib/vacations.js";

export default function StatsGrid({
  vacation,
  vacations,
  yearProgress,
  roundingMethod,
}) {
  if (!vacation) return null;

  const schoolDays = vacation.current
    ? 0
    : countWeekdays(new Date(), vacation.start);
  const nights = countNights(vacation.start, vacation.end);
  const summer = vacations.find((item) => /été/i.test(item.name));
  const summerMs = summer ? summer.start.getTime() - Date.now() : 0;
  const summerNow =
    summer &&
    Date.now() >= summer.start.getTime() &&
    Date.now() < summer.end.getTime();

  const bits = [
    vacation.current ? "0 j de cours" : `${schoolDays} j de cours`,
    `${nights} nuit${nights > 1 ? "s" : ""}`,
    `année ${truncateToDecimals(yearProgress, 1)}%`,
    summerNow
      ? "été en cours"
      : summerMs > 0
        ? `été ${formatCompactDuration(summerMs, roundingMethod)}`
        : null,
  ].filter(Boolean);

  return (
    <p className="mono text-[12px] leading-6 text-[var(--vk-muted)]">
      {bits.join("  ·  ")}
    </p>
  );
}
