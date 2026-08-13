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
import { DateTimePicker } from "./DateTimePicker.jsx";
import { getSchoolYear } from "@/lib/utils.js";
import { ZONE_ACADEMIES, ZONES } from "@/lib/vacations.js";
import { RotateCcw, X } from "lucide-react";

const SETTINGS_TABS = [
  { id: "general-tab", label: "Général" },
  { id: "display-tab", label: "Affichage" },
  { id: "dates-tab", label: "Dates" },
];

const ROUNDING_OPTIONS = [
  { id: "floor", label: "Inférieur", description: "3,7 → 3" },
  { id: "round", label: "Plus proche", description: "3,7 → 4" },
  { id: "ceil", label: "Supérieur", description: "3,2 → 4" },
];

function ChoiceGrid({ value, onChange, options }) {
  return (
    <div
      className={`grid grid-cols-1 gap-2 ${options.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => onChange(option.id)}
          className={`w-full cursor-pointer border px-3 py-3 text-left text-sm transition ${
            value === option.id
              ? "border-[#1a1610] bg-[#1a1610] text-[#efe6d4]"
              : "border-[#1a1610]/20 text-[#1a1610] hover:border-[#1a1610]"
          }`}
        >
          <span className="block font-medium">{option.label}</span>
          {option.description && (
            <span className="mt-1 block font-mono text-[11px] opacity-60">
              {option.description}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 border-b border-[#1a1610]/15 py-4 select-none">
      <div>
        <span className="block text-sm font-medium text-[#1a1610]">{label}</span>
        {description && (
          <span className="mt-1 block font-mono text-[11px] text-[#1a1610]/50">
            {description}
          </span>
        )}
      </div>
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-[#1a1610] p-0.5 transition-colors duration-200 ease-in-out ${
          checked ? "bg-[#1a1610]" : "bg-transparent"
        }`}
      >
        <span
          className={`pointer-events-none block h-3.5 w-3.5 rounded-full transition-transform duration-200 ease-in-out ${
            checked ? "translate-x-4 bg-[#efe6d4]" : "translate-x-0 bg-[#1a1610]"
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
        className="fixed inset-0 bg-[#111110]/70 transition-opacity duration-200 ease-out data-[closed]:opacity-0"
      />

      <div className="fixed inset-0 overflow-y-auto">
        <div className="flex min-h-full items-stretch justify-center p-0 sm:items-center sm:p-6">
          <DialogPanel
            transition
            className="relative flex h-[100svh] w-full max-w-3xl flex-col overflow-hidden bg-[#efe6d4] text-[#1a1610] transition-opacity duration-200 ease-out data-[closed]:opacity-0 sm:h-auto sm:max-h-[88vh] sm:min-h-[560px]"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#1a1610]/15 px-5 py-5 sm:px-8">
              <DialogTitle className="display text-[2rem] leading-none">
                réglages
              </DialogTitle>
              <button
                type="button"
                onClick={onClose}
                className="linkish p-1 text-[#1a1610]"
                aria-label="Fermer"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>

            <TabGroup className="flex min-h-0 flex-1 flex-col">
              <TabList className="mono flex shrink-0 gap-6 overflow-x-auto border-b border-[#1a1610]/15 px-5 text-[12px] tracking-[0.14em] uppercase sm:px-8">
                {SETTINGS_TABS.map((tab) => (
                  <Tab
                    key={tab.id}
                    className="shrink-0 cursor-pointer py-3 text-[#1a1610]/40 focus:outline-none data-[selected]:text-[#1a1610] data-[selected]:underline data-[selected]:decoration-1 data-[selected]:underline-offset-8"
                  >
                    {tab.label}
                  </Tab>
                ))}
              </TabList>

              <TabPanels className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8">
                <TabPanel className="space-y-8">
                  <div>
                    <p className="mono mb-3 text-[11px] tracking-[0.18em] uppercase text-[#1a1610]/50">
                      Zone
                    </p>
                    <ChoiceGrid
                      value={settings.zone}
                      onChange={(zone) => onSettingChange("zone", zone)}
                      options={ZONES.map((zone) => ({
                        id: zone,
                        label: `Zone ${zone}`,
                        description: null,
                      }))}
                    />
                    <p className="mono mt-3 text-[11px] leading-relaxed text-[#1a1610]/50">
                      {ZONE_ACADEMIES[settings.zone]}
                    </p>
                  </div>
                  <div>
                    <p className="mono mb-3 text-[11px] tracking-[0.18em] uppercase text-[#1a1610]/50">
                      Arrondi
                    </p>
                    <ChoiceGrid
                      value={settings.roundingMethod}
                      onChange={(method) =>
                        onSettingChange("roundingMethod", method)
                      }
                      options={ROUNDING_OPTIONS}
                    />
                  </div>
                </TabPanel>

                <TabPanel className="space-y-8">
                  <div>
                    <p className="mono mb-3 text-[11px] tracking-[0.18em] uppercase text-[#1a1610]/50">
                      Compte à rebours
                    </p>
                    <ChoiceGrid
                      value={settings.countdownMode}
                      onChange={(mode) =>
                        onSettingChange("countdownMode", mode)
                      }
                      options={[
                        {
                          id: "detailed",
                          label: "Détaillé",
                          description: "12 j 04 h 18 m",
                        },
                        {
                          id: "compact",
                          label: "Compact",
                          description: "plus que 7 jours",
                        },
                      ]}
                    />
                  </div>
                  <div>
                    <ToggleRow
                      label="Fond de saison"
                      description="La page change de couleur selon les vacances"
                      checked={settings.effects}
                      onChange={(value) => onSettingChange("effects", value)}
                    />
                    <ToggleRow
                      label="Frise de l'année"
                      description="Toutes les périodes en bas d'écran"
                      checked={settings.showTimeline}
                      onChange={(value) =>
                        onSettingChange("showTimeline", value)
                      }
                    />
                    <ToggleRow
                      label="Autres zones"
                      description="Dates A, B et C sur une ligne"
                      checked={settings.showZoneCompare}
                      onChange={(value) =>
                        onSettingChange("showZoneCompare", value)
                      }
                    />
                  </div>
                </TabPanel>

                <TabPanel className="space-y-5">
                  <p className="mono text-[12px] leading-relaxed text-[#1a1610]/55">
                    Dates officielles. Modifiez seulement si votre établissement
                    finit plus tôt.
                  </p>
                  <div className="divide-y divide-[#1a1610]/15 border-y border-[#1a1610]/15">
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
                              settings.vacationOverrides[vacation.name].end_date
                            )
                          : vacation.end;
                      const formatDate = (date) =>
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
                              <DisclosureButton className="flex w-full cursor-pointer items-center justify-between gap-3 py-4 text-left">
                                <span className="min-w-0">
                                  <span className="block truncate font-medium">
                                    {vacation.name}
                                  </span>
                                  <span className="mono mt-1 block text-[11px] text-[#1a1610]/50">
                                    {formatDate(startDate)} —{" "}
                                    {formatDate(endDate)}
                                    {isModified ? " · modifié" : ""}
                                  </span>
                                </span>
                                <span className="flex shrink-0 items-center gap-3">
                                  {isModified && (
                                    <button
                                      type="button"
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        handleResetVacation(vacation.name);
                                      }}
                                      className="linkish mono text-[11px]"
                                    >
                                      <RotateCcw className="mr-1 inline h-3 w-3" />
                                      reset
                                    </button>
                                  )}
                                  <span className="mono text-[12px] text-[#1a1610]/40">
                                    {open ? "–" : "+"}
                                  </span>
                                </span>
                              </DisclosureButton>
                              <DisclosurePanel className="pb-5">
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                  <DateTimePicker
                                    key={"start-" + vacation.name}
                                    label="Début"
                                    value={
                                      settings.vacationOverrides[vacation.name]
                                        ?.start_date ||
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
                                      settings.vacationOverrides[vacation.name]
                                        ?.end_date ||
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
                </TabPanel>
              </TabPanels>
            </TabGroup>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}
