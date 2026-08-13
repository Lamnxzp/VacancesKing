import { useRef } from "react";
import { TimePickerInput } from "./time-picker-input";

function Field({ id, label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={id}
        className="mono text-[10px] tracking-[0.16em] uppercase text-[#1a1610]/45"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

export function TimePicker({ date, setDate }) {
  const minuteRef = useRef(null);
  const hourRef = useRef(null);
  const secondRef = useRef(null);

  return (
    <div className="flex items-end gap-2">
      <Field id="hours" label="h">
        <TimePickerInput
          picker="hours"
          date={date}
          setDate={setDate}
          ref={hourRef}
          onRightFocus={() => minuteRef.current?.focus()}
        />
      </Field>
      <Field id="minutes" label="min">
        <TimePickerInput
          picker="minutes"
          date={date}
          setDate={setDate}
          ref={minuteRef}
          onLeftFocus={() => hourRef.current?.focus()}
          onRightFocus={() => secondRef.current?.focus()}
        />
      </Field>
      <Field id="seconds" label="s">
        <TimePickerInput
          picker="seconds"
          date={date}
          setDate={setDate}
          ref={secondRef}
          onLeftFocus={() => minuteRef.current?.focus()}
        />
      </Field>
    </div>
  );
}
