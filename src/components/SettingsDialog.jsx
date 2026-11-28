import { useMemo, useState } from "react";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
  Tab,
  TabGroup,
  TabList,
  TabPanel,
  TabPanels,
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from "@headlessui/react";
import { ChevronDown, RotateCcw, Search, X } from "lucide-react";
import { DateTimePicker } from "./DateTimePicker.jsx";
import SchedulePicker from "./SchedulePicker.jsx";
import { getSchoolYear } from "@/lib/utils.js";
import {
  findZonesMatchingQuery,
  ZONE_ACADEMIES,
  ZONES,
} from "@/lib/vacations.js";

const SETTINGS_TABS = [
  { id: "general-tab", label: "Général" },
  { id: "calendar-tab", label: "Calendrier" },
  { id: "display-tab", label: "Affichage" },
];

const ROUNDING_OPTIONS = [
  { id: "floor", label: "Inférieur", hint: "3,7 → 3" },
  { id: "round", label: "Plus proche", hint: "3,7 → 4" },
  { id: "ceil", label: "Supérieur", hint: "3,2 → 4" },
];

const APPEARANCE_OPTIONS = [
  { id: "system", label: "Système" },
  { id: "light", label: "Clair" },
  { id: "dark", label: "Sombre" },
];

function SegmentedControl({ value, onChange, options }) {
  const cols = options.length === 2 ? "grid-cols-2" : "grid-cols-3";
  return (
    <div
      className={`grid gap-1 rounded-2xl border border-[var(--vk-glass-border)] bg-[var(--vk-glass)] p-1 ${cols}`}
    >
      {options.map((option) => {
        const selected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={`cursor-pointer rounded-xl px-3 py-2 text-center transition-all ${
              selected
                ? "bg-[var(--vk-fg)] text-[var(--vk-bg)]"
                : "text-[var(--vk-muted)] hover:text-[var(--vk-fg)]"
            }`}
          >
            <span className="block text-xs font-medium">{option.label}</span>
            {option.hint && (
              <span
                className={`vk-mono mt-0.5 block text-[10px] ${
                  selected ? "opacity-75" : "opacity-60"
                }`}
              >
                {option.hint}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5 select-none">
      <div className="min-w-0">
        <span className="block text-sm font-medium text-[var(--vk-fg)]">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-xs text-[var(--vk-muted)]">
            {description}
          </span>
        )}
      </div>
      <span
        className={`relative inline-flex h-6 w-10.5 shrink-0 items-center rounded-full p-0.5 transition-colors ${
          checked
            ? "bg-[var(--vk-fg)]"
            : "border border-[var(--vk-glass-border-strong)] bg-transparent"
        }`}
      >
        <span
          className={`pointer-events-none block h-4.5 w-4.5 rounded-full transition-transform ${
            checked
              ? "translate-x-4.5 bg-[var(--vk-bg)]"
              : "translate-x-0 bg-[var(--vk-muted)]"
          }`}
        />
      </span>
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}

export default function SettingsDialog({
  isOpen,
  onClose,
  vacations = [],
  settings,
  onSettingChange,
}) {
  const [academyQuery, setAcademyQuery] = useState("");
  const matchedZones = useMemo(
    () => findZonesMatchingQuery(academyQuery),
    [academyQuery]
  );

  const handleDateChange = (vacationName, field, value) => {
    onSettingChange("vacationOverrides", {
      ...settings.vacationOverrides,
      [vacationName]: {
        ...settings.vacationOverrides[vacationName],
        [field]: value,
      },
    });
  };

  const handleResetVacation = (vacationName) => {
    const next = { ...settings.vacationOverrides };
    delete next[vacationName];
    onSettingChange("vacationOverrides", next);
  };

  return (
    <Dialog open={isOpen} as="div" className="relative z-50" onClose={onClose}>
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-black/35 backdrop-blur-sm transition-opacity duration-200 ease-out data-[closed]:opacity-0"
      />

      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-end justify-center p-3 sm:items-center sm:p-6">
          <DialogPanel
            transition
            className="vk-dock relative flex max-h-[86svh] w-full max-w-xl flex-col overflow-hidden rounded-3xl text-[var(--vk-fg)] transition-all duration-250 ease-out data-[closed]:scale-[0.98] data-[closed]:opacity-0"
          >
            <div className="flex items-center justify-between gap-4 px-6 pt-6 pb-4">
              <DialogTitle className="text-xl font-semibold tracking-tight">
                Réglages
              </DialogTitle>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--vk-glass-border)] text-[var(--vk-muted)] transition-colors hover:border-[var(--vk-glass-border-strong)] hover:text-[var(--vk-fg)]"
                aria-label="Fermer"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <TabGroup className="flex min-h-0 flex-1 flex-col">
              <div className="px-6 pb-4">
                <TabList className="inline-flex rounded-full border border-[var(--vk-glass-border)] bg-[var(--vk-glass)] p-1">
                  {SETTINGS_TABS.map((tab) => (
                    <Tab
                      key={tab.id}
                      className="cursor-pointer rounded-full px-4 py-1.5 text-xs font-medium text-[var(--vk-muted)] transition-all focus:outline-none data-[selected]:bg-[var(--vk-fg)] data-[selected]:text-[var(--vk-bg)]"
                    >
                      {tab.label}
                    </Tab>
                  ))}
                </TabList>
              </div>

              <TabPanels className="vk-no-scrollbar min-h-0 flex-1 overflow-y-auto border-t border-[var(--vk-glass-border)] px-6 py-6">
                {/* Général */}
                <TabPanel className="space-y-6">
                  <div>
                    <div className="mb-2.5 flex items-baseline justify-between">
                      <span className="text-xs font-medium text-[var(--vk-muted)]">
                        Zone scolaire
                      </span>
                      {matchedZones.length > 0 && (
                        <span className="vk-mono text-[11px] text-[var(--vk-fg)]">
                          Zone {matchedZones.join(", ")}
                        </span>
                      )}
                    </div>
                    <SegmentedControl
                      value={settings.zone}
                      onChange={(zone) => onSettingChange("zone", zone)}
                      options={ZONES.map((zone) => ({
                        id: zone,
                        label: `Zone ${zone}`,
                      }))}
                    />
                    <p className="mt-2.5 text-xs leading-relaxed text-[var(--vk-muted)]">
                      {ZONE_ACADEMIES[settings.zone]}
                    </p>

                    <div className="relative mt-3">
                      <Search
                        className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--vk-muted)]"
                        strokeWidth={1.75}
                      />
                      <input
                        type="text"
                        value={academyQuery}
                        onChange={(event) =>
                          setAcademyQuery(event.target.value)
                        }
                        placeholder="Rechercher une académie (Lyon, Paris…)"
                        className="w-full rounded-2xl border border-[var(--vk-glass-border)] bg-[var(--vk-glass)] py-2.5 pr-4 pl-9 text-xs text-[var(--vk-fg)] placeholder:text-[var(--vk-muted)] focus:border-[var(--vk-glass-border-strong)] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="mb-2.5 block text-xs font-medium text-[var(--vk-muted)]">
                      Arrondi des jours
                    </span>
                    <SegmentedControl
                      value={settings.roundingMethod}
                      onChange={(method) =>
                        onSettingChange("roundingMethod", method)
                      }
                      options={ROUNDING_OPTIONS}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--vk-glass-border)] pt-4 vk-mono text-[10px] text-[var(--vk-muted)]">
                    <span>Raccourcis clavier</span>
                    <span>1/2/3 vues · A/B/C zone · D thème · F zen</span>
                  </div>
                </TabPanel>

                {/* Calendrier */}
                <TabPanel className="space-y-6">
                  <SchedulePicker
                    schoolWeekdays={settings.schoolWeekdays}
                    departureTime={settings.departureTime}
                    saturdayEndTime={settings.saturdayEndTime}
                    onChangeWeekdays={(value) =>
                      onSettingChange("schoolWeekdays", value)
                    }
                    onChangeDepartureTime={(value) =>
                      onSettingChange("departureTime", value)
                    }
                    onChangeSaturdayEndTime={(value) =>
                      onSettingChange("saturdayEndTime", value)
                    }
                  />

                  <div className="border-t border-[var(--vk-glass-border)] pt-5">
                    <div className="mb-3 flex items-baseline justify-between gap-2">
                      <span className="text-xs font-medium text-[var(--vk-muted)]">
                        Exceptions par période
                      </span>
                      <span className="vk-mono text-[10px] text-[var(--vk-muted)]">
                        prioritaire sur l&apos;emploi du temps
                      </span>
                    </div>

                    <div className="divide-y divide-[var(--vk-glass-border)] rounded-2xl border border-[var(--vk-glass-border)] bg-[var(--vk-glass)]">
                      {vacations.map((vacation) => {
                        const isModified =
                          !!settings.vacationOverrides[vacation.name];
                        const startDate =
                          isModified &&
                          settings.vacationOverrides[vacation.name].start_date
                            ? new Date(
                                settings.vacationOverrides[vacation.name]
                                  .start_date
                              )
                            : vacation.start;
                        const endDate =
                          isModified &&
                          settings.vacationOverrides[vacation.name].end_date
                            ? new Date(
                                settings.vacationOverrides[vacation.name]
                                  .end_date
                              )
                            : vacation.end;
                        const formatShort = (date) =>
                          date
                            ? new Intl.DateTimeFormat("fr-FR", {
                                day: "numeric",
                                month: "short",
                              }).format(date)
                            : "";

                        return (
                          <Disclosure key={vacation.name} as="div">
                            {({ open }) => (
                              <>
                                <DisclosureButton className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--vk-glass-hover)]/40">
                                  <span className="min-w-0">
                                    <span className="block truncate text-sm font-medium text-[var(--vk-fg)]">
                                      {vacation.name}
                                    </span>
                                    <span className="vk-mono mt-0.5 block text-[11px] text-[var(--vk-muted)]">
                                      {formatShort(startDate)} —{" "}
                                      {formatShort(endDate)}
                                      {isModified ? " · modifié" : ""}
                                    </span>
                                  </span>
                                  <span className="flex shrink-0 items-center gap-2.5">
                                    {isModified && (
                                      <button
                                        type="button"
                                        onClick={(event) => {
                                          event.stopPropagation();
                                          handleResetVacation(vacation.name);
                                        }}
                                        className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--vk-glass-border)] px-2 py-0.5 text-[11px] text-[var(--vk-muted)] hover:text-[var(--vk-fg)]"
                                      >
                                        <RotateCcw className="h-3 w-3" />
                                        Reset
                                      </button>
                                    )}
                                    <ChevronDown
                                      className={`h-4 w-4 text-[var(--vk-muted)] transition-transform ${
                                        open ? "rotate-180" : ""
                                      }`}
                                      strokeWidth={1.75}
                                    />
                                  </span>
                                </DisclosureButton>
                                <DisclosurePanel className="border-t border-[var(--vk-glass-border)] px-4 py-4">
                                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <DateTimePicker
                                      key={"start-" + vacation.name}
                                      label="Début"
                                      value={
                                        settings.vacationOverrides[
                                          vacation.name
                                        ]?.start_date ||
                                        (vacation.start
                                          ? vacation.start.toISOString()
                                          : "")
                                      }
                                      onChange={(value) =>
                                        handleDateChange(
                                          vacation.name,
                                          "start_date",
                                          value
                                        )
                                      }
                                      startMonth={
                                        new Date(getSchoolYear(true)[0], 0)
                                      }
                                      endMonth={
                                        new Date(getSchoolYear(true)[1], 11)
                                      }
                                    />
                                    <DateTimePicker
                                      key={"end-" + vacation.name}
                                      label="Fin"
                                      value={
                                        settings.vacationOverrides[
                                          vacation.name
                                        ]?.end_date ||
                                        (vacation.end
                                          ? vacation.end.toISOString()
                                          : "")
                                      }
                                      onChange={(value) =>
                                        handleDateChange(
                                          vacation.name,
                                          "end_date",
                                          value
                                        )
                                      }
                                      startMonth={
                                        new Date(getSchoolYear(true)[0], 0)
                                      }
                                      endMonth={
                                        new Date(getSchoolYear(true)[1], 11)
                                      }
                                    />
                                  </div>
                                </DisclosurePanel>
                              </>
                            )}
                          </Disclosure>
                        );
                      })}
                    </div>
                  </div>
                </TabPanel>

                {/* Affichage */}
                <TabPanel className="space-y-6">
                  <div>
                    <span className="mb-2.5 block text-xs font-medium text-[var(--vk-muted)]">
                      Apparence
                    </span>
                    <SegmentedControl
                      value={settings.appearance || "dark"}
                      onChange={(mode) => onSettingChange("appearance", mode)}
                      options={APPEARANCE_OPTIONS}
                    />
                  </div>

                  <div>
                    <span className="mb-2.5 block text-xs font-medium text-[var(--vk-muted)]">
                      Format du compte à rebours
                    </span>
                    <SegmentedControl
                      value={settings.countdownMode}
                      onChange={(mode) =>
                        onSettingChange("countdownMode", mode)
                      }
                      options={[
                        {
                          id: "detailed",
                          label: "Détaillé",
                          hint: "12j 04h 18m 09s",
                        },
                        {
                          id: "compact",
                          label: "Compact",
                          hint: "Plus que 12 jours",
                        },
                      ]}
                    />
                  </div>

                  <div className="divide-y divide-[var(--vk-glass-border)] border-t border-[var(--vk-glass-border)] pt-1">
                    <ToggleRow
                      label="Fond WebGL & saisons"
                      description="Dégradé fluide animé selon la saison"
                      checked={settings.effects}
                      onChange={(value) => onSettingChange("effects", value)}
                    />
                    <ToggleRow
                      label="Vue L'année"
                      description="Frise proportionnelle et index complet"
                      checked={settings.showTimeline}
                      onChange={(value) =>
                        onSettingChange("showTimeline", value)
                      }
                    />
                    <ToggleRow
                      label="Vue Zones"
                      description="Pistes synchronisées A, B et C"
                      checked={settings.showZoneCompare}
                      onChange={(value) =>
                        onSettingChange("showZoneCompare", value)
                      }
                    />
                  </div>
                </TabPanel>
              </TabPanels>
            </TabGroup>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}
