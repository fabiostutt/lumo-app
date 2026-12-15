export type CalendarDay = {
  iso: string;
  date: number;
  selected?: boolean;
  hasEvent?: boolean;
  dimmed?: boolean;
};

// Botão de um dia dentro de um calendário (número + dot/barra indicando
// sessão) — compartilhado entre o calendário semanal (Dashboard) e a grade
// mensal (/agenda), que só diferem em como organizam as linhas/colunas ao
// redor dele.
export default function CalendarDayCell({
  day,
  onSelect,
}: {
  day: CalendarDay;
  onSelect?: (iso: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => !day.dimmed && onSelect?.(day.iso)}
      disabled={day.dimmed}
      className={`flex w-[40px] flex-col items-center justify-center gap-[var(--spacing-xs,8px)] rounded-[var(--border-radius-lg,16px)] px-[var(--spacing-200,8px)] py-[var(--numbers-padding-xs,8px)] ${
        day.selected ? "bg-[var(--surface-strongest,#212121)]" : ""
      } ${day.dimmed ? "opacity-40" : ""}`}
    >
      <p
        className={`font-[family-name:var(--typography-label-small-font-family)] font-[var(--typography-label-small-font-weight,600)] text-[length:var(--typography-label-small-font-size,16px)] leading-[var(--typography-label-small-line-height,24px)] tracking-[var(--typography-label-small-letter-spacing,0px)] text-center ${
          day.selected ? "text-[color:var(--content-subtle,white)]" : "text-[color:var(--content-strongest,#757575)]"
        }`}
      >
        {day.date}
      </p>
      <span
        className={`rounded-[var(--border-radius-lg,16px)] ${
          day.selected
            ? "h-[4px] w-[16px] bg-[var(--content-subtle,white)]"
            : `size-[4px] ${day.hasEvent ? "bg-[var(--content-strongest,#757575)]" : "opacity-0"}`
        }`}
      />
    </button>
  );
}
