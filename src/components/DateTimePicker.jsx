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
    <div className="flex flex-col gap-3">
      {label && (
        <p className="mono text-[11px] tracking-[0.18em] uppercase text-[#1a1610]/50">
          {label}
        </p>
      )}
      <div className="flex flex-wrap items-end gap-3">
        <Popover>
          <PopoverButton className="mono border border-[#1a1610]/25 bg-transparent px-3 py-2 text-left text-sm text-[#1a1610] hover:border-[#1a1610] focus:outline-none data-open:border-[#1a1610] data-open:bg-[#1a1610] data-open:text-[#efe6d4]">
            {formatTrigger(date)}
          </PopoverButton>
          <PopoverPanel
            anchor="bottom start"
            className="z-[70] mt-1 border border-[#1a1610] bg-[#efe6d4] p-3 text-[#1a1610] shadow-none"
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
                className="paper-cal"
                classNames={{
                  months: "relative",
                  month: "flex flex-col gap-3",
                  month_caption: "flex h-8 items-center justify-center px-8",
                  caption_label: "display text-[1.05rem] lowercase",
                  nav: "absolute inset-x-0 top-0 flex items-center justify-between",
                  button_previous: "paper-cal-nav",
                  button_next: "paper-cal-nav",
                  weekdays: "flex",
                  weekday:
                    "mono w-8 text-center text-[10px] tracking-[0.12em] uppercase text-[#1a1610]/40",
                  week: "flex",
                  day: "size-8",
                  day_button:
                    "mono size-8 text-sm hover:bg-[#1a1610] hover:text-[#efe6d4] focus:outline-none",
                  selected:
                    "bg-[#1a1610] text-[#efe6d4] hover:bg-[#1a1610] hover:text-[#efe6d4]",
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
