export default function Header({ schoolYear, onOpenSettings }) {
  return (
    <header className="flex items-baseline justify-between gap-3">
      <div>
        <p className="display text-[1.15rem] leading-none tracking-tight sm:text-[1.6rem]">
          VacancesKing
        </p>
        <p className="mono mt-2 text-[10px] tracking-[0.22em] uppercase text-[var(--vk-muted)]">
          {schoolYear}
        </p>
      </div>

      {onOpenSettings && (
        <button
          type="button"
          onClick={onOpenSettings}
          className="linkish shrink-0 text-[13px] text-[var(--vk-muted)]"
        >
          réglages
        </button>
      )}
    </header>
  );
}
