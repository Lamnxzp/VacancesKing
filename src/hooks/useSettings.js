import { useCallback, useState } from "react";
import { loadSettings, saveSettings } from "@/lib/utils.js";

export const DEFAULT_SETTINGS = {
  zone: "C",
  vacationOverrides: {},
  roundingMethod: "round",
  effects: true,
  countdownMode: "detailed",
  showTimeline: true,
  showZoneCompare: true,
};

export function useSettings() {
  const [settings, setSettings] = useState(() => ({
    ...DEFAULT_SETTINGS,
    ...loadSettings(),
  }));
  const [needsZoneSetup, setNeedsZoneSetup] = useState(
    () => !Object.hasOwn(loadSettings(), "zone")
  );

  const updateSetting = useCallback((key, value) => {
    setSettings((current) => {
      const next = { ...current, [key]: value };
      saveSettings(next);
      return next;
    });
    if (key === "zone") setNeedsZoneSetup(false);
  }, []);

  return { settings, updateSetting, setSettings, needsZoneSetup };
}
