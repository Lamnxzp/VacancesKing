import { ZONE_ACADEMIES, ZONES } from "@/lib/vacations.js";

export default function ZoneSetup({ guess, status, onPick }) {
  const hint =
    status === "loading"
      ? "on regarde ta ville…"
      : guess
        ? `on dirait ${guess.city} · zone ${guess.zone}`
        : "les dates dépendent de l'académie";

  return (
    <section className="flex flex-col items-start">
      <p className="mono text-[11px] tracking-[0.28em] uppercase text-[var(--vk-muted)]">
        première visite
      </p>
      <h1 className="display mt-4 text-[2.6rem] lowercase sm:text-[5.4rem]">
        quelle zone ?
      </h1>
      <p className="mono mt-6 text-sm text-[var(--vk-muted)]">{hint}</p>

      <div className="mt-10 flex w-full flex-col gap-8">
        {ZONES.map((zone) => {
          const suggested = guess?.zone === zone;
          return (
            <button
              key={zone}
              type="button"
              onClick={() => onPick(zone)}
              className="linkish w-full text-left"
            >
              <span
                className={`display text-[2rem] leading-none sm:text-[2.75rem] ${
                  suggested
                    ? "text-[var(--vk-fg)]"
                    : "text-[var(--vk-muted)]"
                }`}
              >
                {suggested ? `[${zone}]` : zone}
              </span>
              <span className="mono mt-3 block max-w-xl text-[11px] leading-relaxed text-[var(--vk-muted)]">
                {ZONE_ACADEMIES[zone]}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
