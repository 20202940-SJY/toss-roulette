import { MULTIPLIERS } from "../roulette";
import type { SelectionMode } from "../types";

const modes = [
  { id: "number", label: "숫자 선택" },
  { id: "color", label: "색상 선택" },
] as const;

export function SelectionModeTabs({
  mode,
  disabled,
  onChange,
}: {
  mode: SelectionMode;
  disabled: boolean;
  onChange: (mode: SelectionMode) => void;
}) {
  return (
    <div
      role="group"
      aria-label="선택 방식"
      className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-recess p-0.5"
    >
      {modes.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={mode === id}
          aria-label={`${label} 일치 시 총 반환 ${MULTIPLIERS[id]}배`}
          disabled={disabled}
          onClick={() => onChange(id)}
          className="group flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg border border-transparent px-2 py-1 text-muted aria-pressed:border-selection aria-pressed:bg-roulette-black aria-pressed:text-ink enabled:cursor-pointer"
        >
          <span className="text-sm font-semibold leading-tight">{label}</span>
          <strong className="whitespace-nowrap text-2xl font-bold leading-none tabular-nums text-ink group-aria-pressed:text-selection">×{MULTIPLIERS[id]}</strong>
        </button>
      ))}
    </div>
  );
}
