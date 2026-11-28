import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Search } from "lucide-react";
import {
  DEFAULT_SCHOOL_WEEKDAYS,
  findZonesMatchingQuery,
  ZONE_ACADEMIES,
  ZONES,
} from "@/lib/vacations.js";
import SchedulePicker from "@/components/SchedulePicker.jsx";

export default function Onboarding({ guess, status, onComplete }) {
  const [step, setStep] = useState(1);
  const [query, setQuery] = useState("");
  const [selectedZone, setSelectedZone] = useState(null);
  const [schoolWeekdays, setSchoolWeekdays] = useState(DEFAULT_SCHOOL_WEEKDAYS);
  const [departureTime, setDepartureTime] = useState("official");
  const [saturdayEndTime, setSaturdayEndTime] = useState("12:00");

  const matchedZones = useMemo(() => findZonesMatchingQuery(query), [query]);

  const handlePickZone = (zone) => {
    setSelectedZone(zone);
    setStep(2);
  };

  const handleFinish = () => {
    onComplete({
      zone: selectedZone || guess?.zone || "C",
      schoolWeekdays,
      departureTime,
      saturdayEndTime,
    });
  };

  const hint =
    status === "loading"
      ? "Détection de votre ville…"
      : guess
        ? `${guess.city} · Zone ${guess.zone} suggérée`
        : "Choisissez votre académie";

  if (step === 2) {
    return (
      <section className="vk-reveal mx-auto flex w-full max-w-2xl flex-col">
        <div className="flex items-center justify-between">
          <span className="vk-mono text-xs tracking-[0.18em] uppercase text-[var(--vk-muted)]">
            02 / 02 · Zone {selectedZone}
          </span>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="vk-mono inline-flex cursor-pointer items-center gap-1.5 text-xs text-[var(--vk-muted)] transition-colors hover:text-[var(--vk-fg)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Changer de zone
          </button>
        </div>

        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--vk-fg)] sm:text-5xl">
          Votre rythme de cours ?
        </h1>

        <div className="vk-glass mt-7 space-y-6 rounded-3xl p-5 sm:p-7">
          <SchedulePicker
            schoolWeekdays={schoolWeekdays}
            departureTime={departureTime}
            saturdayEndTime={saturdayEndTime}
            onChangeWeekdays={setSchoolWeekdays}
            onChangeDepartureTime={setDepartureTime}
            onChangeSaturdayEndTime={setSaturdayEndTime}
          />

          <div className="flex items-center justify-between gap-4 border-t border-[var(--vk-glass-border)] pt-4">
            <span className="text-[11px] text-[var(--vk-muted)]">
              Modifiable à tout moment dans les réglages
            </span>
            <button
              type="button"
              onClick={handleFinish}
              className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[var(--vk-fg)] px-5 py-2.5 text-xs font-medium text-[var(--vk-bg)] transition-opacity hover:opacity-85"
            >
              Commencer
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="vk-reveal mx-auto flex w-full max-w-2xl flex-col">
      <span className="vk-mono text-xs tracking-[0.18em] uppercase text-[var(--vk-muted)]">
        01 / 02 · {hint}
      </span>

      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[var(--vk-fg)] sm:text-5xl">
        Quelle est votre zone ?
      </h1>

      <div className="vk-glass mt-7 rounded-3xl p-5 sm:p-7">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--vk-muted)]"
            strokeWidth={1.75}
          />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher une académie (Lyon, Paris, Nantes…)"
            className="w-full rounded-2xl border border-[var(--vk-glass-border)] bg-transparent py-3 pr-4 pl-10 text-sm text-[var(--vk-fg)] placeholder:text-[var(--vk-muted)] focus:border-[var(--vk-glass-border-strong)] focus:outline-none"
          />
        </div>

        <div className="mt-4 divide-y divide-[var(--vk-glass-border)]">
          {ZONES.map((zone) => {
            const suggested = guess?.zone === zone;
            const matched = matchedZones.includes(zone);
            const dimmed = query.trim().length > 0 && !matched;

            return (
              <button
                key={zone}
                type="button"
                onClick={() => handlePickZone(zone)}
                className={`group flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition-opacity ${
                  dimmed ? "opacity-30" : "opacity-100"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl font-semibold text-[var(--vk-fg)]">
                      Zone {zone}
                    </span>
                    {suggested && (
                      <span className="rounded-full bg-[var(--vk-fg)] px-2 py-0.5 text-[10px] font-medium text-[var(--vk-bg)]">
                        Suggérée
                      </span>
                    )}
                    {matched && !suggested && (
                      <span className="vk-mono text-[10px] uppercase tracking-wider text-[var(--vk-fg)]">
                        correspondance
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--vk-muted)]">
                    {ZONE_ACADEMIES[zone]}
                  </p>
                </div>

                <ArrowRight
                  className="h-4 w-4 shrink-0 text-[var(--vk-muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--vk-fg)]"
                  strokeWidth={1.75}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
