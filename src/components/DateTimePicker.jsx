import { useEffect, useState } from "react";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import { DayPicker } from "react-day-picker";
import { fr } from "date-fns/locale";
import { TimePicker } from "@/components/TimePicker/TimePicker.jsx";

function formatTrigger(date) {
  if (!date) return "jj/mm/aaaa";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function DateTimePicker({
  value,
  onChange,
  label,
  startMonth,
  endMonth,
}) {
  const [date, setDate] = useState(value ? new Date(value) : undefined);

  useEffect(() => {
    if (!value) {
      setDate(undefined);
      return;
    }
    setDate(new Date(value));
  }, [value]);

  const emit = (next) => {
    setDate(next);
    if (onChange) onChange(next ? next.toISOString() : null);
  };

  const handleDateChange = (selectedDate) => {
    if (!selectedDate) {
      emit(undefined);
      return;
    }
    const next = new Date(selectedDate);
    if (date) {
      next.setHours(date.getHours(), date.getMinutes(), date.getSeconds());
    }
    emit(next);
  };

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <p className="vk-mono text-[10px] tracking-[0.18em] uppercase text-[var(--vk-muted)]">
          {label}
        </p>
      )}
      <div className="flex flex-wrap items-end gap-2.5">
        <Popover>
          <PopoverButton className="vk-mono cursor-pointer rounded-xl border border-[var(--vk-glass-border-strong)] bg-transparent px-3 py-2 text-left text-xs text-[var(--vk-fg)] transition-colors hover:border-[var(--vk-fg)] focus:outline-none data-open:bg-[var(--vk-fg)] data-open:text-[var(--vk-bg)]">
            {formatTrigger(date)}
          </PopoverButton>
          <PopoverPanel
            anchor="bottom start"
            className="vk-dock z-[70] mt-1.5 rounded-2xl p-3 text-[var(--vk-fg)]"
          >
            {({ close }) => (
              <DayPicker
                mode="single"
                locale={fr}
                weekStartsOn={1}
                selected={date}
                onSelect={(selectedDate) => {
                  handleDateChange(selectedDate);
                  if (selectedDate) close();
                }}
                startMonth={startMonth}
                endMonth={endMonth}
                captionLayout="label"
                className="vk-cal"
                classNames={{
                  months: "relative",
                  month: "flex flex-col gap-3",
                  month_caption: "flex h-8 items-center justify-center px-8",
                  caption_label: "text-sm font-semibold capitalize",
                  nav: "absolute inset-x-0 top-0 flex items-center justify-between",
                  button_previous: "vk-cal-nav",
                  button_next: "vk-cal-nav",
                  weekdays: "flex",
                  weekday:
                    "vk-mono w-8 text-center text-[10px] uppercase text-[var(--vk-muted)]",
                  week: "flex",
                  day: "size-8",
                  day_button:
                    "vk-mono size-8 cursor-pointer rounded-lg text-xs hover:bg-[var(--vk-glass-hover)] focus:outline-none",
                  selected: "rounded-lg bg-[var(--vk-fg)] text-[var(--vk-bg)]",
                  outside: "opacity-30",
                  disabled: "opacity-20",
                  hidden: "invisible",
                  chevron: "inline-block size-3 fill-current",
                }}
              />
            )}
          </PopoverPanel>
        </Popover>
        <TimePicker date={date} setDate={emit} />
      </div>
    </div>
  );
}
