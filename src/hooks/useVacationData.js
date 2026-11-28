import { useCallback, useEffect, useMemo, useState } from "react";
import { getSchoolYear } from "@/lib/utils.js";
import {
  applyOverrides,
  applySchedule,
  decorateVacations,
  fetchSchoolCalendar,
} from "@/lib/vacations.js";

export function useVacationData(settings) {
  const [calendar, setCalendar] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const schoolYear = getSchoolYear();

  const reload = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchSchoolCalendar(schoolYear);
      setCalendar(data);
    } catch (err) {
      console.error("Error fetching vacation data:", err);
      setError(err.message || "Impossible de charger le calendrier.");
    } finally {
      setIsLoading(false);
    }
  }, [schoolYear]);

  useEffect(() => {
    let cancelled = false;
    fetchSchoolCalendar(schoolYear)
      .then((data) => {
        if (!cancelled) {
          setCalendar(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error("Error fetching vacation data:", err);
          setError(err.message || "Impossible de charger le calendrier.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [schoolYear]);

  const vacations = useMemo(() => {
    if (!calendar) return [];
    const zoneVacations = calendar[settings.zone] || [];
    const scheduled = applySchedule(zoneVacations, {
      schoolWeekdays: settings.schoolWeekdays,
      departureTime: settings.departureTime,
      saturdayEndTime: settings.saturdayEndTime,
    });
    return decorateVacations(
      applyOverrides(scheduled, settings.vacationOverrides),
      schoolYear
    );
  }, [
    calendar,
    settings.zone,
    settings.vacationOverrides,
    settings.schoolWeekdays,
    settings.departureTime,
    settings.saturdayEndTime,
    schoolYear,
  ]);

  return {
    calendar,
    vacations,
    isLoading,
    error,
    schoolYear,
    reload,
  };
}
