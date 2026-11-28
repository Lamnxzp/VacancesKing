import { useCallback, useState } from "react";
import { loadSettings, saveSettings } from "@/lib/utils.js";

export const DEFAULT_SETTINGS = {
  zone: "C",
  vacationOverrides: {},
  roundingMethod: "round",
  effects: true,
  appearance: "dark",
  countdownMode: "detailed",
  showTimeline: true,
  showZoneCompare: true,
  schoolWeekdays: [1, 2, 3, 4, 5],
  departureTime: "official",
  saturdayEndTime: "12:00",
};

export function useSettings() {
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...loadSettings(),
  }));
  const [needsOnboarding, setNeedsOnboarding] = useState(
    () => !Object.hasOwn(loadSettings(), "zone")
  );

  const updateSetting = useCallback((key, value) => {
    setSettings((current) => {
      const next = { ...current, [key]: value };
      saveSettings(next);
      return next;
    });
    if (key === "zone") setNeedsOnboarding(false);
  }, []);

  return { settings, updateSetting, setSettings, needsOnboarding };
}
