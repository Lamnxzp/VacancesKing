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
import Onboarding from "@/components/Onboarding.jsx";
import SettingsDialog from "@/components/SettingsDialog.jsx";
import ShaderCanvas from "@/components/ShaderCanvas.jsx";
import ShareBar from "@/components/ShareBar.jsx";
import YearTimeline from "@/components/YearTimeline.jsx";
import ZoneCompare from "@/components/ZoneCompare.jsx";

function useResolvedTheme(appearance) {
  const [systemDark, setSystemDark] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
      : true
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event) => setSystemDark(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  if (appearance === "dark") return "dark";
  if (appearance === "light") return "light";
  return systemDark ? "dark" : "light";
}

function App() {
  const { settings, updateSetting, needsOnboarding } = useSettings();
  const { guess, status: guessStatus } = useZoneGuess(needsOnboarding);
  const { calendar, vacations, isLoading, error, schoolYear, reload } =
    useVacationData(settings);
  const now = useNow();
  const resolvedTheme = useResolvedTheme(settings.appearance);

  const activeVacation = useMemo(
    () => pickActiveVacation(vacations, now),
    [vacations, now]
  );

  const [activeView, setActiveView] = useState("now");
  const [inspectedName, setInspectedName] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [zen, setZen] = useState(false);
  const celebrated = useRef(false);

  const currentView =
    (activeView === "year" && !settings.showTimeline) ||
    (activeView === "zones" && !settings.showZoneCompare)
      ? "now"
      : activeView;

  const displayedVacation = useMemo(() => {
    if (!inspectedName) return activeVacation;
    const found = vacations.find((item) => item.name === inspectedName);
    if (!found) return activeVacation;
    const current = now >= found.start && now < found.end;
    return { ...found, current };
  }, [inspectedName, vacations, activeVacation, now]);

  const isPreview = Boolean(
    inspectedName &&
    activeVacation &&
    displayedVacation &&
    displayedVacation.name !== activeVacation.name
  );

  const seasonal = useMemo(
    () =>
      needsOnboarding
        ? DEFAULT_THEME
        : getVacationTheme(displayedVacation?.name),
    [needsOnboarding, displayedVacation?.name]
  );

  const accentColor = useMemo(() => {
    const theme = settings.effects ? seasonal : DEFAULT_THEME;
    return resolvedTheme === "dark" ? theme.accentDark : theme.accentLight;
  }, [settings.effects, seasonal, resolvedTheme]);

  const shaderPalette = useMemo(() => {
    const theme = settings.effects ? seasonal : DEFAULT_THEME;
    return resolvedTheme === "dark" ? theme.shaderDark : theme.shaderLight;
  }, [settings.effects, seasonal, resolvedTheme]);

  const { progress, remainingMs } = useMemo(
    () => computeProgress(displayedVacation, now),
    [displayedVacation, now]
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
    document.documentElement.dataset.theme = resolvedTheme;
    let edgeHex = resolvedTheme === "dark" ? "#070709" : "#f5f5f7";
    if (settings.effects && shaderPalette) {
      const [bg, a, b] = shaderPalette;
      const rgb =
        resolvedTheme === "dark"
          ? bg.map((v, i) => Math.min(1, v + (a[i] + b[i]) * 0.14))
          : bg;
      edgeHex = `#${rgb
        .map((c) =>
          Math.round(Math.max(0, Math.min(1, c)) * 255)
            .toString(16)
            .padStart(2, "0")
        )
        .join("")}`;
    }
    document.documentElement.style.backgroundColor = edgeHex;
    document.body.style.backgroundColor = edgeHex;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", edgeHex);
    }
  }, [resolvedTheme, settings.effects, shaderPalette]);

  useEffect(() => {
    if (!activeVacation) {
      document.title = "VacancesKing";
      return;
    }
    const activeRemaining = computeProgress(activeVacation, now).remainingMs;
    const activeCompact = formatCompactDuration(
      activeRemaining,
      settings.roundingMethod
    );
    const label = activeVacation.current
      ? `En vacances · ${activeCompact}`
      : `${activeCompact} · ${shortVacationName(activeVacation.name)}`;
    document.title = `${label} | VacancesKing`;
  }, [activeVacation, now, settings.roundingMethod]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (isSettingsOpen || needsOnboarding) return;
      const tag = event.target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }

      const key = event.key.toLowerCase();
      if (key === "1") setActiveView("now");
      else if (key === "2" && settings.showTimeline) setActiveView("year");
      else if (key === "3" && settings.showZoneCompare) setActiveView("zones");
      else if (key === "a") {
        updateSetting("zone", "A");
        setInspectedName(null);
      } else if (key === "b") {
        updateSetting("zone", "B");
        setInspectedName(null);
      } else if (key === "c") {
        updateSetting("zone", "C");
        setInspectedName(null);
      } else if (key === "d") {
        updateSetting(
          "appearance",
          resolvedTheme === "dark" ? "light" : "dark"
        );
      } else if (key === "f") {
        setZen((v) => !v);
      } else if (key === "s") {
        setIsSettingsOpen(true);
      } else if (key === "escape") {
        if (zen) setZen(false);
        else if (inspectedName) setInspectedName(null);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    isSettingsOpen,
    needsOnboarding,
    settings.showTimeline,
    settings.showZoneCompare,
    resolvedTheme,
    zen,
    inspectedName,
    updateSetting,
  ]);

  const isCurrentlyOnVacation = Boolean(activeVacation?.current);

  useEffect(() => {
    if (
      needsOnboarding ||
      !isCurrentlyOnVacation ||
      !settings.effects ||
      celebrated.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return undefined;
    }
    celebrated.current = true;
    return burstConfetti(seasonal.confetti || DEFAULT_THEME.confetti);
  }, [needsOnboarding, isCurrentlyOnVacation, settings.effects, seasonal]);

  const handleSelectZone = (zone) => {
    updateSetting("zone", zone);
    setInspectedName(null);
  };

  const handleToggleTheme = () => {
    updateSetting("appearance", resolvedTheme === "dark" ? "light" : "dark");
  };

  const handleInspectFromYear = (name) => {
    if (activeVacation && name === activeVacation.name) {
      setInspectedName(null);
    } else {
      setInspectedName(name);
    }
    setActiveView("now");
  };

  const handleCompleteSetup = ({
    zone,
    schoolWeekdays,
    departureTime,
    saturdayEndTime,
  }) => {
    updateSetting("schoolWeekdays", schoolWeekdays);
    updateSetting("departureTime", departureTime);
    updateSetting("saturdayEndTime", saturdayEndTime);
    updateSetting("zone", zone);
    setInspectedName(null);
  };

  const renderMain = () => {
    if (needsOnboarding) {
      return (
        <Onboarding
          guess={guess}
          status={guessStatus}
          onComplete={handleCompleteSetup}
        />
      );
    }

    if (isLoading) {
      return (
        <p className="vk-mono text-center text-xs tracking-[0.22em] uppercase text-[var(--vk-muted)]">
          chargement…
        </p>
      );
    }

    if (error) {
      return (
        <div className="vk-glass mx-auto max-w-md rounded-3xl p-8 text-center">
          <h1 className="text-2xl font-semibold text-[var(--vk-fg)]">
            Calendrier indisponible
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[var(--vk-muted)]">
            {error}
          </p>
          <button
            type="button"
            onClick={reload}
            className="mt-6 cursor-pointer rounded-full bg-[var(--vk-fg)] px-4 py-2 text-xs font-medium text-[var(--vk-bg)] transition-opacity hover:opacity-85"
          >
            Réessayer
          </button>
        </div>
      );
    }

    if (!displayedVacation) {
      return (
        <div className="text-center">
          <h1 className="text-4xl font-semibold text-[var(--vk-fg)] sm:text-5xl">
            Année terminée
          </h1>
          <p className="vk-mono mt-3 text-xs text-[var(--vk-muted)]">
            Plus aucune période de vacances prévue pour {schoolYear}.
          </p>
        </div>
      );
    }

    if (currentView === "year") {
      return (
        <YearTimeline
          vacations={vacations}
          activeName={activeVacation?.name}
          selectedName={displayedVacation.name}
          onSelect={handleInspectFromYear}
          schoolYear={schoolYear}
          now={now}
        />
      );
    }

    if (currentView === "zones") {
      return (
        <ZoneCompare
          calendar={calendar}
          currentZone={settings.zone}
          onSelectZone={handleSelectZone}
          schoolYear={schoolYear}
          now={now}
        />
      );
    }

    return (
      <HeroCard
        vacation={displayedVacation}
        vacations={vacations}
        progress={progress}
        remainingMs={remainingMs}
        timeParts={timeParts}
        compactLabel={compactLabel}
        countdownMode={settings.countdownMode}
        yearProgress={yearProgress}
        roundingMethod={settings.roundingMethod}
        schoolWeekdays={settings.schoolWeekdays}
        isPreview={isPreview}
        onResetPreview={() => setInspectedName(null)}
        now={now}
        zen={zen}
      />
    );
  };

  return (
    <>
      <ShaderCanvas
        palette={shaderPalette}
        progress={progress}
        isLight={resolvedTheme === "light"}
        enabled={settings.effects}
      />

      <main
        className="vk-stage"
        data-theme={resolvedTheme}
        data-shader={settings.effects ? "on" : "off"}
        style={{ "--vk-accent": accentColor, colorScheme: resolvedTheme }}
      >
        <div className="vk-safe-shell relative z-10 mx-auto flex min-h-dvh w-full max-w-5xl flex-col">
          <Header
            schoolYear={schoolYear}
            zone={settings.zone}
            onSelectZone={handleSelectZone}
            resolvedTheme={resolvedTheme}
            onToggleTheme={handleToggleTheme}
            zen={zen}
            onToggleZen={() => setZen((v) => !v)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            minimal={needsOnboarding}
          />

          <div className="flex flex-1 flex-col justify-center py-8 sm:py-12">
            {renderMain()}
          </div>

          {!zen &&
            displayedVacation &&
            !isLoading &&
            !error &&
            !needsOnboarding && (
              <ShareBar
                activeView={currentView}
                onChangeView={setActiveView}
                showTimeline={settings.showTimeline}
                showZoneCompare={settings.showZoneCompare}
                vacation={displayedVacation}
                vacations={vacations}
                progress={truncateToDecimals(progress, 2).replace(".", ",")}
                timeLeft={compactLabel}
                zone={settings.zone}
                schoolYear={schoolYear}
              />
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
    </>
  );
}

export default App;
