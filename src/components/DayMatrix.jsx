import { useMemo, useState } from "react";
import {
  DEFAULT_SCHOOL_WEEKDAYS,
  formatDateLong,
  getHolidayName,
} from "@/lib/vacations.js";

function startOfDay(date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export default function DayMatrix({
  start,
  end,
  now,
  onVacation,
  schoolDays,
  nights,
  schoolWeekdays = DEFAULT_SCHOOL_WEEKDAYS,
}) {
  const [hovered, setHovered] = useState(null);

  const days = useMemo(() => {
    if (!start || !end) return [];
    const s = startOfDay(start);
    const e = startOfDay(end);
    // If the period ends during the day (e.g. Saturday 12:00 or Friday 17:00),
    // include that final day in the matrix.
    const includeEndDay = end.getHours() > 0 || end.getMinutes() > 0;
    const limit = new Date(e);
    if (includeEndDay) limit.setDate(limit.getDate() + 1);

    const today = startOfDay(now).getTime();
    const activeDays =
      Array.isArray(schoolWeekdays) && schoolWeekdays.length > 0
        ? schoolWeekdays
        : DEFAULT_SCHOOL_WEEKDAYS;

    const list = [];
    const cursor = new Date(s);
    let safety = 0;

    while (cursor < limit && safety < 140) {
      const ts = cursor.getTime();
      const dow = cursor.getDay();
      const holiday = getHolidayName(cursor);
      const isOffDay = !activeDays.includes(dow) || Boolean(holiday);
      const state =
        ts < today ? "past" : ts === today ? "today" : "future";
      const diffFromEnd = Math.max(
        0,
        Math.round((e.getTime() - ts) / 86400000)
      );
      list.push({
        key: ts,
        date: new Date(cursor),
        isOffDay,
        holiday,
        isWeekend: dow === 0 || dow === 6,
        state,
        diffFromEnd,
      });
      cursor.setDate(cursor.getDate() + 1);
      safety += 1;
    }
    return list;
  }, [start, end, now, schoolWeekdays]);

  if (!days.length) return null;

  const hoverTag = hovered
    ? hovered.state === "today"
      ? "aujourd'hui"
      : hovered.holiday
        ? `${hovered.holiday} (férié)`
        : onVacation
          ? "vacances"
          : hovered.isOffDay
            ? hovered.isWeekend
              ? "week-end"
              : "jour libre"
            : "cours"
    : "";

  const caption = hovered
    ? `${formatDateLong(hovered.date)} · ${hoverTag}${
        hovered.diffFromEnd > 0 ? ` · J-${hovered.diffFromEnd}` : ""
      }`
    : onVacation
      ? `${days.length} jours de pause · ${nights} nuits`
      : `${days.length} jours au total · ${schoolDays} jour${
          schoolDays > 1 ? "s" : ""
        } de cours restant${schoolDays > 1 ? "s" : ""}`;

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <p className="vk-mono text-[11px] text-[var(--vk-muted)]">
          {caption}
        </p>
        <p className="vk-mono hidden text-[10px] tracking-[0.14em] uppercase text-[var(--vk-faint)] sm:block">
          1 point = 1 jour
        </p>
      </div>

      <div
        className="flex flex-wrap items-center gap-[7px] sm:gap-[9px]"
        onMouseLeave={() => setHovered(null)}
        role="list"
        aria-label="Matrice des jours de la période"
      >
        {days.map((day) => {
          const isHovered = hovered?.key === day.key;

          let dotStyle = {};
          const dotClass =
            "relative flex h-3 w-3 cursor-crosshair items-center justify-center transition-transform duration-150";

          if (day.state === "today") {
            dotStyle = { backgroundColor: "var(--vk-fg)" };
          } else if (day.state === "past") {
            dotStyle = {
              backgroundColor: day.isOffDay
                ? "var(--vk-muted)"
                : "var(--vk-fg)",
              opacity: day.isOffDay ? 0.35 : 0.85,
            };
          } else {
            dotStyle = day.isOffDay
              ? { backgroundColor: "var(--vk-faint)", opacity: 0.45 }
              : {
                  border: "1px solid var(--vk-glass-border-strong)",
                  backgroundColor: "transparent",
                };
          }

          return (
            <button
              key={day.key}
              type="button"
              role="listitem"
              onMouseEnter={() => setHovered(day)}
              onFocus={() => setHovered(day)}
              onBlur={() => setHovered(null)}
              aria-label={formatDateLong(day.date)}
              className={`${dotClass} ${
                isHovered ? "scale-150" : "hover:scale-125"
              } focus:outline-none`}
            >
              <span
                className={`block rounded-full ${
                  day.state === "today"
                    ? "vk-pulse-dot h-2.5 w-2.5"
                    : day.isOffDay
                      ? "h-1 w-1"
                      : "h-2 w-2"
                }`}
                style={dotStyle}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
