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
    scheme: "dark",
    bg: "#1b0d07",
    fg: "#f4e2c8",
    muted: "#c49a72",
    accent: "#ff6b1a",
    rule: "#f4e2c8",
  },
  "Vacances de Noël": {
    emoji: "🎄",
    scheme: "dark",
    bg: "#0d1a12",
    fg: "#f0ebe3",
    muted: "#8eae96",
    accent: "#dc3b3b",
    rule: "#dc3b3b",
  },
  "Vacances d'Hiver": {
    emoji: "❄",
    scheme: "light",
    bg: "#d5e4ef",
    fg: "#10202c",
    muted: "#4a6578",
    accent: "#155a86",
    rule: "#10202c",
  },
  "Vacances de Printemps": {
    emoji: "❀",
    scheme: "light",
    bg: "#f0d5df",
    fg: "#2a101c",
    muted: "#8a5468",
    accent: "#b82d68",
    rule: "#2a101c",
  },
  "Pont de l'Ascension": {
    emoji: "↑",
    scheme: "dark",
    bg: "#121628",
    fg: "#e4e8f6",
    muted: "#8b93b5",
    accent: "#8aa4ff",
    rule: "#e4e8f6",
  },
  "Vacances d'Été": {
    emoji: "☀",
    scheme: "light",
    bg: "#efb931",
    fg: "#161000",
    muted: "#5c4810",
    accent: "#161000",
    rule: "#161000",
  },
};

export const DEFAULT_THEME = {
  emoji: "·",
  scheme: "dark",
  bg: "#111110",
  fg: "#ebe6dc",
  muted: "#8a857a",
  accent: "#ebe6dc",
  rule: "#ebe6dc",
};

export function getVacationTheme(name) {
  return VACATION_THEMES[name] || DEFAULT_THEME;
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

export function countWeekdays(from, to) {
  if (!from || !to) return 0;
  const cursor = new Date(from);
  cursor.setHours(0, 0, 0, 0);
  const end = new Date(to);
  end.setHours(0, 0, 0, 0);
  let count = 0;
  while (cursor < end) {
    const day = cursor.getDay();
    if (day !== 0 && day !== 6) count += 1;
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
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
