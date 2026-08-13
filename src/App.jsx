import { useEffect, useMemo, useRef, useState } from "react";

import "./App.css";
import { truncateToDecimals } from "@/lib/utils.js";
import {
  DEFAULT_THEME,
  computeProgress,
  computeYearProgress,
  formatCompactDuration,
  getVacationTheme,
  pickActiveVacation,
  shortVacationName,
  splitDuration,
} from "@/lib/vacations.js";
import { burstConfetti } from "@/lib/confetti.js";
import { useNow } from "@/hooks/useNow.js";
import { useSettings } from "@/hooks/useSettings.js";
import { useVacationData } from "@/hooks/useVacationData.js";
import { useZoneGuess } from "@/hooks/useZoneGuess.js";
import Header from "@/components/Header.jsx";
import HeroCard from "@/components/HeroCard.jsx";
import SettingsDialog from "@/components/SettingsDialog.jsx";
import ShareBar from "@/components/ShareBar.jsx";
import StatsGrid from "@/components/StatsGrid.jsx";
import YearTimeline from "@/components/YearTimeline.jsx";
import ZoneCompare from "@/components/ZoneCompare.jsx";
import ZoneSetup from "@/components/ZoneSetup.jsx";

function App() {
  const { settings, updateSetting, needsZoneSetup } = useSettings();
  const { guess, status: guessStatus } = useZoneGuess(needsZoneSetup);
  const { calendar, vacations, isLoading, error, schoolYear, reload } =
    useVacationData(settings);
  const now = useNow();
  const vacation = useMemo(
    () => pickActiveVacation(vacations, now),
    [vacations, now]
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const celebrated = useRef(false);

  const theme = useMemo(() => {
    if (needsZoneSetup) return DEFAULT_THEME;
    const seasonal = getVacationTheme(vacation?.name);
    return settings.effects
      ? seasonal
      : { ...DEFAULT_THEME, emoji: seasonal.emoji };
  }, [needsZoneSetup, vacation, settings.effects]);

  const { progress, remainingMs } = useMemo(
    () => computeProgress(vacation, now),
    [vacation, now]
  );
  const timeParts = useMemo(() => splitDuration(remainingMs), [remainingMs]);
  const compactLabel = useMemo(
    () => formatCompactDuration(remainingMs, settings.roundingMethod),
    [remainingMs, settings.roundingMethod]
  );
  const yearProgress = useMemo(
    () => computeYearProgress(vacations, now, schoolYear),
    [vacations, now, schoolYear]
  );

  useEffect(() => {
    if (!vacation) {
      document.title = "VacancesKing";
      return;
    }
    const label = vacation.current
      ? `En vacances · ${compactLabel}`
      : `${compactLabel} · ${shortVacationName(vacation.name)}`;
    document.title = `${label} | VacancesKing`;
  }, [vacation, compactLabel]);

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme.bg);
  }, [theme.bg]);

  useEffect(() => {
    if (
      needsZoneSetup ||
      !vacation?.current ||
      !settings.effects ||
      celebrated.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }
    celebrated.current = true;
    return burstConfetti([theme.accent, theme.fg, theme.bg]);
  }, [
    needsZoneSetup,
    vacation?.current,
    settings.effects,
    theme.accent,
    theme.fg,
    theme.bg,
  ]);

  const themeVars = {
    "--vk-bg": theme.bg,
    "--vk-fg": theme.fg,
    "--vk-muted": theme.muted,
    "--vk-accent": theme.accent,
    "--vk-rule": theme.rule,
  };

  const renderMain = () => {
    if (needsZoneSetup) {
      return (
        <ZoneSetup
          guess={guess}
          status={guessStatus}
          onPick={(zone) => updateSetting("zone", zone)}
        />
      );
    }

    if (isLoading) {
      return (
        <p className="mono text-sm tracking-[0.2em] uppercase text-[var(--vk-muted)]">
          chargement
        </p>
      );
    }

    if (error) {
      return (
        <div>
          <p className="display text-[2.4rem]">calendrier indisponible</p>
          <p className="mono mt-4 max-w-md text-sm text-[var(--vk-muted)]">
            {error}
          </p>
          <button
            type="button"
            onClick={reload}
            className="linkish mono mt-6 text-sm"
          >
            réessayer
          </button>
        </div>
      );
    }

    if (!vacation) {
      return (
        <div>
          <p className="display text-[clamp(2.4rem,8vw,5rem)]">
            année terminée
          </p>
          <p className="mono mt-4 max-w-md text-sm text-[var(--vk-muted)]">
            Plus de vacances prévues pour {schoolYear}.
          </p>
        </div>
      );
    }

    return (
      <HeroCard
        vacation={vacation}
        progress={progress}
        remainingMs={remainingMs}
        timeParts={timeParts}
        compactLabel={compactLabel}
        countdownMode={settings.countdownMode}
      />
    );
  };

  return (
    <main
      className="poster"
      style={{ ...themeVars, colorScheme: theme.scheme }}
      data-scheme={theme.scheme}
    >
      <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col px-5 py-6 sm:px-8 sm:py-8">
        <Header
          schoolYear={schoolYear}
          onOpenSettings={
            needsZoneSetup ? undefined : () => setIsSettingsOpen(true)
          }
        />

        <div className="flex flex-1 flex-col justify-center py-12 sm:py-16">
          {renderMain()}
        </div>

        {vacation && !isLoading && !error && !needsZoneSetup && (
          <footer className="flex flex-col gap-6 pb-2">
            <StatsGrid
              vacation={vacation}
              vacations={vacations}
              yearProgress={yearProgress}
              roundingMethod={settings.roundingMethod}
            />
            {settings.showTimeline && (
              <YearTimeline
                vacations={vacations}
                activeName={vacation.name}
                now={now}
              />
            )}
            {settings.showZoneCompare && (
              <ZoneCompare
                calendar={calendar}
                currentZone={settings.zone}
                now={now}
              />
            )}
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <ShareBar
                vacation={vacation}
                vacations={vacations}
                progress={truncateToDecimals(progress, 2).replace(".", ",")}
                timeLeft={compactLabel}
                zone={settings.zone}
                schoolYear={schoolYear}
              />
              <p className="mono text-[11px] text-[var(--vk-muted)]">
                <a
                  href="https://www.data.gouv.fr/datasets/le-calendrier-scolaire/"
                  target="_blank"
                  rel="noreferrer"
                  className="linkish"
                >
                  source officielle
                </a>
              </p>
            </div>
          </footer>
        )}
      </div>

      <SettingsDialog
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        vacations={vacations}
        settings={settings}
        onSettingChange={updateSetting}
      />
    </main>
  );
}

export default App;
