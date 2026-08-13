import { formatDate, pickActiveVacation, ZONES } from "@/lib/vacations.js";

export default function ZoneCompare({ calendar, currentZone, now }) {
  if (!calendar) return null;

  return (
    <div className="flex flex-wrap gap-x-8 gap-y-2">
      {ZONES.map((zone) => {
        const next = pickActiveVacation(calendar[zone] || [], now);
        const yours = zone === currentZone;
        return (
          <p
            key={zone}
            className={`mono text-[12px] ${
              yours ? "text-[var(--vk-fg)]" : "text-[var(--vk-muted)]"
            }`}
          >
            <span className="mr-2">{yours ? `[${zone}]` : zone}</span>
            {next
              ? next.current
                ? `jusqu'au ${formatDate(next.end)}`
                : formatDate(next.start)
              : "terminée"}
          </p>
        );
      })}
    </div>
  );
}
