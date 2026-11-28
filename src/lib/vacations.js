import { getSchoolYear } from "@/lib/utils.js";

export const ZONES = ["A", "B", "C"];

export const ZONE_ACADEMIES = {
  A: "Besançon, Bordeaux, Clermont-Ferrand, Dijon, Grenoble, Limoges, Lyon, Poitiers",
  B: "Aix-Marseille, Amiens, Lille, Nancy-Metz, Nantes, Nice, Normandie, Orléans-Tours, Reims, Rennes, Strasbourg",
  C: "Créteil, Montpellier, Paris, Toulouse, Versailles",
};

export const VACATION_THEMES = {
  "Vacances de la Toussaint": {
    emoji: "🍁",
    accentLight: "#9a4a24",
    accentDark: "#d49a79",
    shaderDark: [
      [0.05, 0.03, 0.03],
      [0.85, 0.34, 0.12],
      [0.45, 0.14, 0.18],
    ],
    shaderLight: [
      [0.97, 0.95, 0.93],
      [0.95, 0.62, 0.42],
      [0.92, 0.78, 0.68],
    ],
    confetti: ["#d95d1e", "#ff8642", "#ffd1b3"],
  },
  "Vacances de Noël": {
    emoji: "🎄",
    accentLight: "#2c4c3e",
    accentDark: "#c9d4ce",
    shaderDark: [
      [0.02, 0.035, 0.03],
      [0.08, 0.66, 0.4],
      [0.86, 0.12, 0.19],
    ],
    shaderLight: [
      [0.96, 0.97, 0.96],
      [0.3, 0.82, 0.56],
      [0.95, 0.46, 0.52],
    ],
    confetti: ["#168055", "#3ee09c", "#ff5c6c"],
  },
  "Vacances d'Hiver": {
    emoji: "❄️",
    accentLight: "#2d4f7c",
    accentDark: "#a8c2e0",
    shaderDark: [
      [0.02, 0.04, 0.08],
      [0.18, 0.48, 0.95],
      [0.42, 0.78, 0.98],
    ],
    shaderLight: [
      [0.95, 0.97, 0.99],
      [0.55, 0.76, 0.98],
      [0.74, 0.88, 0.99],
    ],
    confetti: ["#2563eb", "#60a5fa", "#dbeafe"],
  },
  "Vacances de Printemps": {
    emoji: "🌸",
    accentLight: "#8a3e58",
    accentDark: "#dfb1c1",
    shaderDark: [
      [0.06, 0.03, 0.06],
      [0.86, 0.26, 0.52],
      [0.52, 0.22, 0.75],
    ],
    shaderLight: [
      [0.98, 0.95, 0.97],
      [0.96, 0.62, 0.76],
      [0.84, 0.72, 0.96],
    ],
    confetti: ["#d13870", "#ff74a8", "#fbcfe8"],
  },
  "Pont de l'Ascension": {
    emoji: "✨",
    accentLight: "#3e4278",
    accentDark: "#b5b8e3",
    shaderDark: [
      [0.03, 0.03, 0.08],
      [0.34, 0.32, 0.95],
      [0.18, 0.68, 0.88],
    ],
    shaderLight: [
      [0.95, 0.96, 0.99],
      [0.64, 0.66, 0.98],
      [0.62, 0.86, 0.96],
    ],
    confetti: ["#4f46e5", "#8b85ff", "#c7d2fe"],
  },
  "Vacances d'Été": {
    emoji: "☀️",
    accentLight: "#8c621c",
    accentDark: "#e0c28b",
    shaderDark: [
      [0.06, 0.04, 0.02],
      [0.95, 0.58, 0.14],
      [0.88, 0.28, 0.34],
    ],
    shaderLight: [
      [0.99, 0.97, 0.93],
      [0.98, 0.76, 0.36],
      [0.96, 0.62, 0.52],
    ],
    confetti: ["#d4820a", "#ffbe42", "#fde68a"],
  },
};

export const DEFAULT_THEME = {
  emoji: "·",
  accentLight: "#18181b",
  accentDark: "#f4f4f5",
  shaderDark: [
    [0.03, 0.03, 0.04],
    [0.28, 0.32, 0.42],
    [0.52, 0.24, 0.34],
  ],
  shaderLight: [
    [0.96, 0.96, 0.97],
    [0.72, 0.76, 0.86],
    [0.88, 0.76, 0.8],
  ],
  confetti: ["#f4f4f5", "#a1a1aa", "#52525b"],
};

export function getVacationTheme(name) {
  return VACATION_THEMES[name] || DEFAULT_THEME;
}

export function findZonesMatchingQuery(query) {
  const normalized = String(query || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (!normalized) return [];
  return ZONES.filter((zone) => {
    const hay = ZONE_ACADEMIES[zone]
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return (
      hay.includes(normalized) ||
      `zone ${zone.toLowerCase()}`.includes(normalized)
    );
  });
}

const CALENDAR_BASE =
  "https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/fr-en-calendrier-scolaire/records";

function parseZones(raw) {
  const matches = String(raw || "").match(/Zone\s+([ABC])/gi) || [];
  return [
    ...new Set(
      matches.map((item) => item.replace(/zone\s+/i, "").toUpperCase())
    ),
  ];
}

function uniqueSorted(vacations) {
  const seen = new Set();
  return vacations
    .filter((item) => {
      const key = `${item.name}|${item.start.getTime()}|${item.end.getTime()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.start - b.start);
}

function emptyCalendar() {
  return { A: [], B: [], C: [] };
}

function pushRow(calendar, row) {
  const vacation = {
    name: row.description,
    start: new Date(row.start_date),
    end: new Date(row.end_date),
  };
  const zones = parseZones(row.zones);
  for (const zone of zones) {
    calendar[zone].push(vacation);
  }
}

async function fetchCalendarQuery(query) {
  const response = await fetch(`${CALENDAR_BASE}?${query}`);
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
  const data = await response.json();
  return data?.results || [];
}

async function fetchCombinedCalendar(schoolYear) {
  const query = [
    `where=${encodeURIComponent('population != "Enseignants"')}`,
    `refine=annee_scolaire:${encodeURIComponent(schoolYear)}`,
    `group_by=${encodeURIComponent("description,start_date,end_date,zones")}`,
    "limit=100",
  ].join("&");
  const rows = await fetchCalendarQuery(query);
  const calendar = emptyCalendar();
  for (const row of rows) pushRow(calendar, row);
  for (const zone of ZONES) calendar[zone] = uniqueSorted(calendar[zone]);
  return calendar;
}

async function fetchCalendarByZone(schoolYear, zone) {
  const query = [
    `refine=zones:${encodeURIComponent(`Zone ${zone}`)}`,
    `where=${encodeURIComponent('population != "Enseignants"')}`,
    `refine=annee_scolaire:${encodeURIComponent(schoolYear)}`,
    `group_by=${encodeURIComponent("description,start_date,end_date,zones")}`,
    "limit=20",
  ].join("&");
  const rows = await fetchCalendarQuery(query);
  return uniqueSorted(
    rows.map((row) => ({
      name: row.description,
      start: new Date(row.start_date),
      end: new Date(row.end_date),
    }))
  );
}

export async function fetchSchoolCalendar(schoolYear = getSchoolYear()) {
  const calendar = emptyCalendar();

  try {
    const combined = await fetchCombinedCalendar(schoolYear);
    for (const zone of ZONES) calendar[zone] = combined[zone];
  } catch (error) {
    console.warn(
      "Combined calendar fetch failed, falling back per zone.",
      error
    );
  }

  const missing = ZONES.filter((zone) => calendar[zone].length === 0);
  if (missing.length > 0) {
    await Promise.all(
      missing.map(async (zone) => {
        calendar[zone] = await fetchCalendarByZone(schoolYear, zone);
      })
    );
  }

  if (ZONES.every((zone) => calendar[zone].length === 0)) {
    throw new Error("Aucune donnée de vacances trouvée pour cette année.");
  }

  return calendar;
}

export const DEFAULT_SCHOOL_WEEKDAYS = [1, 2, 3, 4, 5];

function parseTimeString(value, fallbackHour = 0, fallbackMinute = 0) {
  const match = String(value || "").match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return { hour: fallbackHour, minute: fallbackMinute };
  return {
    hour: Math.min(23, Math.max(0, Number(match[1]))),
    minute: Math.min(59, Math.max(0, Number(match[2]))),
  };
}

// Anonymous Gregorian algorithm for Easter Sunday
function getEasterDate(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month, day);
}

const holidayCache = new Map();

function dayKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function getFrenchPublicHolidays(year) {
  if (holidayCache.has(year)) return holidayCache.get(year);

  const easter = getEasterDate(year);
  const addDays = (base, days) => {
    const d = new Date(base);
    d.setDate(d.getDate() + days);
    return d;
  };

  const map = new Map([
    [dayKey(new Date(year, 0, 1)), "Jour de l'An"],
    [dayKey(addDays(easter, 1)), "Lundi de Pâques"],
    [dayKey(new Date(year, 4, 1)), "Fête du Travail"],
    [dayKey(new Date(year, 4, 8)), "Victoire 1945"],
    [dayKey(addDays(easter, 39)), "Ascension"],
    [dayKey(addDays(easter, 50)), "Lundi de Pentecôte"],
    [dayKey(new Date(year, 6, 14)), "Fête nationale"],
    [dayKey(new Date(year, 7, 15)), "Assomption"],
    [dayKey(new Date(year, 10, 1)), "Toussaint"],
    [dayKey(new Date(year, 10, 11)), "Armistice"],
    [dayKey(new Date(year, 11, 25)), "Noël"],
  ]);

  holidayCache.set(year, map);
  return map;
}

export function getHolidayName(date) {
  if (!date) return null;
  return getFrenchPublicHolidays(date.getFullYear()).get(dayKey(date)) || null;
}

export function applySchedule(vacations, settings = {}) {
  const schoolWeekdays =
    Array.isArray(settings.schoolWeekdays) && settings.schoolWeekdays.length > 0
      ? settings.schoolWeekdays
      : DEFAULT_SCHOOL_WEEKDAYS;
  const hasSaturday = schoolWeekdays.includes(6);
  const saturdayEndTime = settings.saturdayEndTime || "12:00";
  const departureTime = settings.departureTime || "official";

  return vacations.map((vacation) => {
    const start = new Date(vacation.start);
    const end = new Date(vacation.end);

    // Official French school vacations (except Ascension bridge which starts Thursday)
    // start on Saturday at 00:00 local time.
    const isSaturdayStart = start.getDay() === 6;

    if (isSaturdayStart) {
      if (hasSaturday) {
        const { hour, minute } = parseTimeString(saturdayEndTime, 12, 0);
        start.setHours(hour, minute, 0, 0);
      } else if (departureTime !== "official") {
        // Walk back from Saturday to the last school day before break (usually Friday)
        const lastSchoolDay = new Date(start);
        for (let step = 1; step <= 6; step += 1) {
          lastSchoolDay.setDate(lastSchoolDay.getDate() - 1);
          if (
            schoolWeekdays.includes(lastSchoolDay.getDay()) &&
            !getHolidayName(lastSchoolDay)
          ) {
            const { hour, minute } = parseTimeString(departureTime, 17, 0);
            lastSchoolDay.setHours(hour, minute, 0, 0);
            start.setTime(lastSchoolDay.getTime());
            break;
          }
        }
      }
    }

    return {
      ...vacation,
      start,
      end,
    };
  });
}

export function applyOverrides(vacations, overrides = {}) {
  return vacations.map((vacation) => {
    const override = overrides[vacation.name] || {};
    return {
      ...vacation,
      start: new Date(override.start_date || vacation.start),
      end: new Date(override.end_date || vacation.end),
    };
  });
}

export function decorateVacations(vacations, schoolYear = getSchoolYear()) {
  const yearStart = Number(String(schoolYear).split("-")[0]);
  const rentrée = new Date(yearStart, 8, 1);
  return vacations.map((vacation, index) => ({
    ...vacation,
    last: index > 0 ? vacations[index - 1].end : rentrée,
  }));
}

export function pickActiveVacation(vacations, now = new Date()) {
  const current = vacations.find((v) => now >= v.start && now < v.end);
  if (current) return { ...current, current: true };

  const next = vacations.find((v) => v.start > now);
  if (!next) return null;
  return { ...next, current: false };
}

export function computeProgress(vacation, now = new Date()) {
  if (!vacation) {
    return { progress: 100, remainingMs: 0, totalMs: 0, elapsedMs: 0 };
  }

  const start = vacation.current ? vacation.start : vacation.last;
  const end = vacation.current ? vacation.end : vacation.start;
  const startMs = start.getTime();
  const endMs = end.getTime();
  const nowMs = now.getTime();
  const totalMs = Math.max(1, endMs - startMs);
  const elapsedMs = nowMs - startMs;
  const remainingMs = endMs - nowMs;
  const progress = Math.min(100, Math.max(0, (elapsedMs / totalMs) * 100));

  return { progress, remainingMs, totalMs, elapsedMs, start, end };
}

export function splitDuration(ms) {
  const safe = Math.max(0, ms);
  const days = Math.floor(safe / (24 * 60 * 60 * 1000));
  const hours = Math.floor((safe / (60 * 60 * 1000)) % 24);
  const minutes = Math.floor((safe / (60 * 1000)) % 60);
  const seconds = Math.floor((safe / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function formatCompactDuration(ms, roundingMethod = "round") {
  const remainingTime = Math.max(0, ms);
  const roundMethod = Math[roundingMethod] || Math.round;

  if (remainingTime < 60 * 1000) {
    return `${Math.floor(remainingTime / 1000)}s`;
  }
  if (remainingTime < 60 * 60 * 1000) {
    return `${Math.floor(remainingTime / (60 * 1000))} min`;
  }
  if (remainingTime < 24 * 60 * 60 * 1000) {
    return `${Math.floor(remainingTime / (60 * 60 * 1000))} h`;
  }

  let totalDays = roundMethod(remainingTime / (24 * 60 * 60 * 1000));
  const parts = [];

  if (totalDays >= 30) {
    const months = Math.floor(totalDays / 30);
    totalDays %= 30;
    parts.push(`${months} mois`);
  }
  if (totalDays >= 7) {
    const weeks = Math.floor(totalDays / 7);
    totalDays %= 7;
    parts.push(`${weeks} semaine${weeks > 1 ? "s" : ""}`);
  }
  if (totalDays > 0) {
    parts.push(`${totalDays} jour${totalDays > 1 ? "s" : ""}`);
  }

  if (parts.length === 0) return "0 jour";
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} et ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")} et ${parts[parts.length - 1]}`;
}

export function formatDate(date, options = {}) {
  if (!date) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    ...options,
  }).format(date);
}

export function formatDateLong(date) {
  if (!date) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatTime(date) {
  if (!date) return "";
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function countSchoolDays(
  from,
  to,
  schoolWeekdays = DEFAULT_SCHOOL_WEEKDAYS
) {
  if (!from || !to) return 0;
  const fromDate = new Date(from);
  const toDate = new Date(to);
  if (fromDate >= toDate) return 0;

  const activeDays =
    Array.isArray(schoolWeekdays) && schoolWeekdays.length > 0
      ? schoolWeekdays
      : DEFAULT_SCHOOL_WEEKDAYS;

  const startDay = new Date(fromDate);
  startDay.setHours(0, 0, 0, 0);
  const endDay = new Date(toDate);
  endDay.setHours(0, 0, 0, 0);

  const isSameDay = startDay.getTime() === endDay.getTime();
  const isSchoolDay = (d) =>
    activeDays.includes(d.getDay()) && !getHolidayName(d);

  if (isSameDay) {
    return isSchoolDay(startDay) ? 1 : 0;
  }

  let count = 0;

  // Today: count it if it's a school day and classes aren't already over
  // (18:00 Mon-Fri, 13:00 Sat)
  const cutoffHour = fromDate.getDay() === 6 ? 13 : 18;
  if (isSchoolDay(startDay) && fromDate.getHours() < cutoffHour) {
    count += 1;
  }

  // Full days strictly between today and the vacation start day
  const cursor = new Date(startDay);
  cursor.setDate(cursor.getDate() + 1);
  while (cursor < endDay) {
    if (isSchoolDay(cursor)) count += 1;
    cursor.setDate(cursor.getDate() + 1);
  }

  // Vacation start day itself: if vacation begins during/after class hours (not 00:00),
  // students still attend class that day (e.g. Saturday morning 12:00 or Friday 17:00)
  const startsAfterMidnight = toDate.getHours() > 0 || toDate.getMinutes() > 0;
  if (startsAfterMidnight && isSchoolDay(endDay)) {
    count += 1;
  }

  return count;
}

export function countWeekdays(from, to) {
  return countSchoolDays(from, to, DEFAULT_SCHOOL_WEEKDAYS);
}

export function countNights(from, to) {
  if (!from || !to) return 0;
  const start = new Date(from);
  start.setHours(0, 0, 0, 0);
  const end = new Date(to);
  end.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((end - start) / (24 * 60 * 60 * 1000)));
}

export function getSchoolYearBounds(vacations, schoolYear = getSchoolYear()) {
  const [startYear, endYear] = String(schoolYear)
    .split("-")
    .map((value) => Number(value));
  const start = new Date(startYear, 8, 1);
  const summer = vacations.find((vacation) => /été/i.test(vacation.name));
  const end = summer ? summer.start : new Date(endYear, 6, 7);
  return { start, end };
}

export function computeYearProgress(
  vacations,
  now = new Date(),
  schoolYear = getSchoolYear()
) {
  const { start, end } = getSchoolYearBounds(vacations, schoolYear);
  const total = end - start;
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, ((now - start) / total) * 100));
}

function icsDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

function icsStamp(date = new Date()) {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

export function buildVacationIcs(vacations, zone, schoolYear) {
  const events = vacations
    .map((vacation, index) => {
      const uid = `vacancesking-${schoolYear}-z${zone}-${index}@vacancesking`;
      return [
        "BEGIN:VEVENT",
        `UID:${uid}`,
        `DTSTAMP:${icsStamp()}`,
        `DTSTART;VALUE=DATE:${icsDate(vacation.start)}`,
        `DTEND;VALUE=DATE:${icsDate(vacation.end)}`,
        `SUMMARY:${vacation.name} (Zone ${zone})`,
        `DESCRIPTION:Vacances scolaires Zone ${zone} — ${schoolYear}`,
        "END:VEVENT",
      ].join("\r\n");
    })
    .join("\r\n");

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "CALSCALE:GREGORIAN",
    "PRODID:-//VacancesKing//FR",
    `X-WR-CALNAME:Vacances scolaires Zone ${zone} ${schoolYear}`,
    events,
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadIcs(content, filename) {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function buildShareText({ vacation, progress, timeLeft, zone }) {
  const theme = getVacationTheme(vacation?.name);
  if (!vacation) {
    return `Plus de vacances prévues cette année scolaire.\nVacancesKing`;
  }
  if (vacation.current) {
    return `${theme.emoji} ${vacation.name} — on y est !\nIl reste ${timeLeft} avant la reprise.\nZone ${zone} · VacancesKing`;
  }
  return `${theme.emoji} ${vacation.name} — ${progress}%\nPlus que ${timeLeft}.\nZone ${zone} · VacancesKing`;
}

export function shortVacationName(name = "") {
  return name
    .replace(/^Vacances (de la |d'|de )?/i, "")
    .replace(/^Pont de l'/i, "Pont ");
}
