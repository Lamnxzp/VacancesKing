import { useMemo } from "react";
import { Minus, Plus } from "lucide-react";
import { DEFAULT_SCHOOL_WEEKDAYS } from "@/lib/vacations.js";

const WEEKDAY_ITEMS = [
  { id: 1, short: "L", name: "lundi" },
  { id: 2, short: "M", name: "mardi" },
  { id: 3, short: "M", name: "mercredi" },
  { id: 4, short: "J", name: "jeudi" },
  { id: 5, short: "V", name: "vendredi" },
  { id: 6, short: "S", name: "samedi" },
  { id: 0, short: "D", name: "dimanche" },
];

const SCHEDULE_PRESETS = [
  { id: "standard", label: "Lun – Ven", days: [1, 2, 3, 4, 5] },
  { id: "saturday", label: "Lun – Sam", days: [1, 2, 3, 4, 5, 6] },
  { id: "no-wed", label: "Sans mercredi", days: [1, 2, 4, 5] },
];

function parseHM(value, fallbackH = 17, fallbackM = 0) {
  const match = String(value || "").match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return { h: fallbackH, m: fallbackM };
  return {
    h: Math.min(23, Math.max(0, Number(match[1]))),
    m: Math.min(59, Math.max(0, Number(match[2]))),
  };
}

function formatHM(h, m) {
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function TimeStepper({ value, onChange, presets, minHour = 7, maxHour = 21 }) {
  const { h, m } = parseHM(value, 17, 0);

  const stepMinutes = (delta) => {
    let total = h * 60 + m + delta;
    const minTotal = minHour * 60;
    const maxTotal = maxHour * 60 + 55;
    if (total < minTotal) total = minTotal;
    if (total > maxTotal) total = maxTotal;
    onChange(formatHM(Math.floor(total / 60), total % 60));
  };

  const handleHourInput = (event) => {
    const raw = event.target.value.replace(/\D/g, "").slice(-2);
    if (!raw) return;
    const nextH = Math.min(23, Math.max(0, Number(raw)));
    onChange(formatHM(nextH, m));
  };

  const handleMinuteInput = (event) => {
    const raw = event.target.value.replace(/\D/g, "").slice(-2);
    if (!raw) return;
    const nextM = Math.min(59, Math.max(0, Number(raw)));
    onChange(formatHM(h, nextM));
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--vk-glass-border)] bg-[var(--vk-glass)] px-3 py-2">
        <button
          type="button"
          onClick={() => stepMinutes(-15)}
          aria-label="Retirer 15 minutes"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--vk-glass-border)] text-[var(--vk-muted)] transition-colors hover:border-[var(--vk-glass-border-strong)] hover:text-[var(--vk-fg)]"
        >
          <Minus className="h-3.5 w-3.5" strokeWidth={2} />
        </button>

        <div className="vk-mono flex items-baseline gap-1 text-lg font-medium text-[var(--vk-fg)]">
          <input
            type="text"
            inputMode="numeric"
            aria-label="Heures"
            value={String(h).padStart(2, "0")}
            onChange={handleHourInput}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp") {
                e.preventDefault();
                stepMinutes(60);
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                stepMinutes(-60);
              }
            }}
            className="w-9 rounded-lg bg-transparent py-0.5 text-center text-lg text-[var(--vk-fg)] focus:bg-[var(--vk-glass-hover)] focus:outline-none"
          />
          <span className="text-sm text-[var(--vk-muted)]">h</span>
          <input
            type="text"
            inputMode="numeric"
            aria-label="Minutes"
            value={String(m).padStart(2, "0")}
            onChange={handleMinuteInput}
            onKeyDown={(e) => {
              if (e.key === "ArrowUp") {
                e.preventDefault();
                stepMinutes(5);
              } else if (e.key === "ArrowDown") {
                e.preventDefault();
                stepMinutes(-5);
              }
            }}
            className="w-9 rounded-lg bg-transparent py-0.5 text-center text-lg text-[var(--vk-fg)] focus:bg-[var(--vk-glass-hover)] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => stepMinutes(15)}
          aria-label="Ajouter 15 minutes"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-[var(--vk-glass-border)] text-[var(--vk-muted)] transition-colors hover:border-[var(--vk-glass-border-strong)] hover:text-[var(--vk-fg)]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => {
          const active = value === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              className={`vk-mono cursor-pointer rounded-xl border px-2.5 py-1 text-[11px] transition-all ${
                active
                  ? "border-[var(--vk-fg)] bg-[var(--vk-fg)] text-[var(--vk-bg)]"
                  : "border-[var(--vk-glass-border)] text-[var(--vk-muted)] hover:text-[var(--vk-fg)]"
              }`}
            >
              {preset.replace(":", "h")}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function SchedulePicker({
  schoolWeekdays,
  departureTime,
  saturdayEndTime,
  onChangeWeekdays,
  onChangeDepartureTime,
  onChangeSaturdayEndTime,
  showSummary = true,
}) {
  const days =
    Array.isArray(schoolWeekdays) && schoolWeekdays.length > 0
      ? schoolWeekdays
      : DEFAULT_SCHOOL_WEEKDAYS;
  const hasSaturday = days.includes(6);
  const isOfficial = !hasSaturday && (!departureTime || departureTime === "official");

  const activePreset = useMemo(() => {
    const sorted = [...days].sort().join(",");
    return (
      SCHEDULE_PRESETS.find(
        (preset) => [...preset.days].sort().join(",") === sorted
      )?.id || "custom"
    );
  }, [days]);

  const lastSchoolDayName = useMemo(() => {
    for (const day of [5, 4, 3, 2, 1]) {
      if (days.includes(day)) {
        return WEEKDAY_ITEMS.find((item) => item.id === day)?.name || "vendredi";
      }
    }
    return "vendredi";
  }, [days]);

  const toggleWeekday = (dayId) => {
    const exists = days.includes(dayId);
    if (exists && days.length <= 1) return;
    onChangeWeekdays(
      exists ? days.filter((d) => d !== dayId) : [...days, dayId]
    );
  };

  return (
    <div className="space-y-5">
      {/* Days of the week */}
      <div>
        <span className="mb-2.5 block text-xs font-medium text-[var(--vk-muted)]">
          Jours de cours
        </span>

        <div className="grid grid-cols-3 gap-1 rounded-2xl border border-[var(--vk-glass-border)] bg-[var(--vk-glass)] p-1">
          {SCHEDULE_PRESETS.map((preset) => {
            const selected = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChangeWeekdays(preset.days)}
                className={`cursor-pointer rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                  selected
                    ? "bg-[var(--vk-fg)] text-[var(--vk-bg)]"
                    : "text-[var(--vk-muted)] hover:text-[var(--vk-fg)]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="mt-2.5 grid grid-cols-7 gap-1.5">
          {WEEKDAY_ITEMS.map((day) => {
            const active = days.includes(day.id);
            return (
              <button
                key={day.id}
                type="button"
                onClick={() => toggleWeekday(day.id)}
                aria-pressed={active}
                title={day.name}
                className={`cursor-pointer rounded-xl border py-2 text-center text-xs font-medium transition-all ${
                  active
                    ? "border-[var(--vk-fg)] bg-[var(--vk-fg)] text-[var(--vk-bg)]"
                    : "border-[var(--vk-glass-border)] bg-[var(--vk-glass)] text-[var(--vk-muted)] hover:text-[var(--vk-fg)]"
                }`}
              >
                {day.short}
              </button>
            );
          })}
        </div>
      </div>

      {/* Departure time */}
      <div className="space-y-3">
        <span className="block text-xs font-medium text-[var(--vk-muted)]">
          {hasSaturday
            ? "Fin des cours le samedi"
            : "Début des vacances"}
        </span>

        {hasSaturday ? (
          <TimeStepper
            value={saturdayEndTime || "12:00"}
            onChange={onChangeSaturdayEndTime}
            presets={["11:30", "12:00", "12:30", "13:00"]}
            minHour={8}
            maxHour={18}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--vk-glass-border)] bg-[var(--vk-glass)] p-1">
              <button
                type="button"
                onClick={() => onChangeDepartureTime("official")}
                className={`cursor-pointer rounded-xl px-3 py-2 text-center transition-all ${
                  isOfficial
                    ? "bg-[var(--vk-fg)] text-[var(--vk-bg)]"
                    : "text-[var(--vk-muted)] hover:text-[var(--vk-fg)]"
                }`}
              >
                <span className="block text-xs font-medium">Officiel</span>
                <span
                  className={`vk-mono mt-0.5 block text-[10px] ${
                    isOfficial ? "opacity-75" : "opacity-60"
                  }`}
                >
                  samedi 00h
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onChangeDepartureTime(isOfficial ? "17:00" : departureTime)
                }
                className={`cursor-pointer rounded-xl px-3 py-2 text-center transition-all ${
                  !isOfficial
                    ? "bg-[var(--vk-fg)] text-[var(--vk-bg)]"
                    : "text-[var(--vk-muted)] hover:text-[var(--vk-fg)]"
                }`}
              >
                <span className="block text-xs font-medium">
                  Fin des cours
                </span>
                <span
                  className={`vk-mono mt-0.5 block text-[10px] ${
                    !isOfficial ? "opacity-75" : "opacity-60"
                  }`}
                >
                  {lastSchoolDayName} soir
                </span>
              </button>
            </div>

            {!isOfficial && (
              <TimeStepper
                value={departureTime}
                onChange={onChangeDepartureTime}
                presets={["16:00", "16:30", "17:00", "17:30", "18:00"]}
                minHour={12}
                maxHour={21}
              />
            )}
          </>
        )}

        {showSummary && (
          <p className="text-[11px] leading-relaxed text-[var(--vk-muted)]">
            {hasSaturday
              ? `Vacances à partir du samedi ${(saturdayEndTime || "12:00").replace(":", "h")} · Samedis inclus dans les jours de cours · Jours fériés exclus.`
              : !isOfficial
                ? `Vacances dès le ${lastSchoolDayName} à ${departureTime.replace(":", "h")} · Jours fériés exclus automatiquement.`
                : "Dates officielles (samedi 00h) · Jours fériés français exclus automatiquement."}
          </p>
        )}
      </div>
    </div>
  );
}
