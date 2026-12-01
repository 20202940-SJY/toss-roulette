import { COLOR_LABELS } from "../roulette";
import type { WheelCell, RouletteNumber } from "../types";
import { SelectionHighlight, selectionBorder } from "./SelectionHighlight";

export function NumberCell({
  cell,
  active,
  disabled,
  onSelect,
}: {
  cell: WheelCell;
  active: boolean;
  disabled: boolean;
  onSelect: (number: RouletteNumber) => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={active}
      aria-label={`${cell.number}번, ${COLOR_LABELS[cell.color]}`}
      onClick={() => onSelect(cell.number)}
      className={`relative min-h-11 rounded-lg border text-lg font-semibold tabular-nums text-ink enabled:cursor-pointer enabled:hover:brightness-110 ${
        cell.color === "red" ? "bg-roulette-red/30 aria-pressed:bg-roulette-red/45" : "bg-roulette-black aria-pressed:bg-accent/15"
      } ${active ? selectionBorder : "border-rim"}`}
    >
      <span
        aria-hidden="true"
        className={`absolute left-1.5 top-1.5 size-1.5 rounded-full ${cell.color === "red" ? "bg-roulette-red" : "border border-muted"}`}
      />
      {cell.number}
      <SelectionHighlight active={active} className="absolute right-1 top-1 size-3" />
    </button>
  );
}
