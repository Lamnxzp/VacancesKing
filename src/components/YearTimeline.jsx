import { useEffect, useRef } from "react";
import { formatDate, shortVacationName } from "@/lib/vacations.js";

function statusOf(vacation, now) {
  if (now >= vacation.end) return "past";
  if (now >= vacation.start && now < vacation.end) return "current";
  return "upcoming";
}

export default function YearTimeline({ vacations, activeName, now }) {
  const listRef = useRef(null);
  const activeRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    const item = activeRef.current;
    if (!list || !item) return;

    let cancelled = false;
    const align = () => {
      if (cancelled || list.scrollWidth <= list.clientWidth) return;
      const delta =
        item.getBoundingClientRect().left - list.getBoundingClientRect().left;
      list.scrollLeft +=
        delta - (list.clientWidth - item.offsetWidth) / 2;
    };

    align();
    document.fonts?.ready.then(align);
    return () => {
      cancelled = true;
    };
  }, [vacations, activeName]);

  if (!vacations.length) return null;

  return (
    <nav aria-label="Année scolaire">
      <ol ref={listRef} className="spine">
        {vacations.map((item) => {
          const status = statusOf(item, now);
          const active = item.name === activeName;
          const days = Math.max(1, Math.ceil((item.start - now) / 86400000));
          return (
            <li
              key={item.name}
              ref={active ? activeRef : null}
              className="spine-item"
              data-state={active && status !== "past" ? "active" : status}
            >
              <p className="display truncate text-[1.05rem] leading-none lowercase">
                {shortVacationName(item.name)}
              </p>
              <p className="mono mt-2 text-[10px] text-[var(--vk-muted)]">
                {status === "past"
                  ? formatDate(item.start)
                  : status === "current"
                    ? "maintenant"
                    : `dans ${days} j`}
              </p>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
