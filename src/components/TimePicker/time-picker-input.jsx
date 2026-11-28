import { useEffect, useMemo, useState, forwardRef } from "react";
import {
  getArrowByType,
  getDateByType,
  setDateByType,
} from "./time-picker-utils";

const TimePickerInput = forwardRef(
  (
    {
      className = "",
      value,
      id,
      name,
      date = new Date(new Date().setHours(0, 0, 0, 0)),
      setDate,
      onChange,
      onKeyDown,
      picker,
      period,
      onLeftFocus,
      onRightFocus,
      ...props
    },
    ref
  ) => {
    const [flag, setFlag] = useState(false);
    const [prevIntKey, setPrevIntKey] = useState("0");

    useEffect(() => {
      if (!flag) return undefined;
      const timer = setTimeout(() => setFlag(false), 2000);
      return () => clearTimeout(timer);
    }, [flag]);

    const calculatedValue = useMemo(
      () => getDateByType(date, picker),
      [date, picker]
    );

    const calculateNewValue = (key) => {
      if (picker === "12hours") {
        if (flag && calculatedValue.slice(1, 2) === "1" && prevIntKey === "0")
          return "0" + key;
      }
      return !flag ? "0" + key : calculatedValue.slice(1, 2) + key;
    };

    const handleKeyDown = (event) => {
      if (event.key === "Tab") return;
      if (event.key === "Escape") {
        event.stopPropagation();
        ref?.current?.blur();
        return;
      }
      event.preventDefault();
      if (event.key === "ArrowRight") onRightFocus?.();
      if (event.key === "ArrowLeft") onLeftFocus?.();
      if (["ArrowUp", "ArrowDown"].includes(event.key)) {
        const step = event.key === "ArrowUp" ? 1 : -1;
        const newValue = getArrowByType(calculatedValue, step, picker);
        if (flag) setFlag(false);
        const tempDate = new Date(date);
        setDate(setDateByType(tempDate, newValue, picker, period));
      }
      if (event.key >= "0" && event.key <= "9") {
        if (picker === "12hours") setPrevIntKey(event.key);
        const newValue = calculateNewValue(event.key);
        if (flag) onRightFocus?.();
        setFlag((prev) => !prev);
        const tempDate = new Date(date);
        setDate(setDateByType(tempDate, newValue, picker, period));
      }
    };

    return (
      <input
        ref={ref}
        id={id || picker}
        name={name || picker}
        className={`vk-mono h-8.5 w-10 rounded-xl border border-[var(--vk-glass-border-strong)] bg-transparent text-center text-xs text-[var(--vk-fg)] tabular-nums caret-transparent focus:border-[var(--vk-fg)] focus:bg-[var(--vk-fg)] focus:text-[var(--vk-bg)] focus:outline-none ${className}`}
        value={value || calculatedValue}
        onChange={(event) => {
          event.preventDefault();
          onChange?.(event);
        }}
        type="tel"
        inputMode="decimal"
        onKeyDown={(event) => {
          onKeyDown?.(event);
          handleKeyDown(event);
        }}
        {...props}
      />
    );
  }
);

TimePickerInput.displayName = "TimePickerInput";

export { TimePickerInput };
