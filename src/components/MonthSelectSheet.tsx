"use client";

import BottomSheet from "@/components/BottomSheet";
import { MONTH_LABELS } from "@/components/Dashboard";

type MonthSelectSheetProps = {
  open: boolean;
  selectedMonthIndex: number;
  onClose: () => void;
  onSelect: (monthIndex: number) => void;
};

// Sem título/subtítulo/X — só a grade de meses (padrão de
// RecurrenceSheet/FilterMeetingsSheet, mas em grade 4x3 em vez de
// empilhado, e sem cabeçalho).
export default function MonthSelectSheet({ open, selectedMonthIndex, onClose, onSelect }: MonthSelectSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose}>
      <div className="grid w-full grid-cols-4 grid-rows-3 gap-[8px]">
        {MONTH_LABELS.map((label, index) => {
          const isSelected = index === selectedMonthIndex;
          return (
            <button
              key={label}
              type="button"
              onClick={() => onSelect(index)}
              className={`flex h-[48px] items-center justify-center gap-[8px] rounded-[var(--button-border-radius-medium,12px)] px-[var(--button-padding,16px)] text-[18px] font-semibold leading-[24px] ${
                isSelected
                  ? "bg-[var(--button-primary-surface-enabled,#212121)] text-[color:var(--button-primary-content-enabled,#fafafa)]"
                  : "bg-[var(--button-secondary-surface-enabled,#fafafa)] text-[color:var(--button-secondary-content-enabled,#212121)]"
              }`}
            >
              {label.slice(0, 3)}
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
}
