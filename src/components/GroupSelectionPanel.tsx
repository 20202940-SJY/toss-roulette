import { COLOR_LABELS, WHEEL } from "../roulette";
import type { RouletteColor } from "../types";
import { SelectionHighlight, selectionBorder } from "./SelectionHighlight";

export function GroupSelectionPanel({
  option,
  disabled,
  onSelect,
}: {
  option: RouletteColor | null;
  disabled: boolean;
  onSelect: (color: RouletteColor) => void;
}) {
  return (
    <div role="group" aria-label="선택할 색상" className="grid grid-cols-2 gap-1.5">
      {(["red", "black"] as const).map((color) => {
        const active = option === color;
        return (
          <button
            key={color}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onSelect(color)}
            className={`relative flex min-h-11 items-center justify-center gap-2 rounded-lg border px-2 py-1 text-center enabled:cursor-pointer enabled:hover:brightness-110 ${
              color === "red" ? "bg-roulette-red/25 aria-pressed:bg-roulette-red/45" : "bg-roulette-black aria-pressed:bg-accent/15"
            } ${active ? selectionBorder : "border-rim"}`}
          >
            <span className="flex items-center justify-center gap-1.5 text-sm font-bold">
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${color === "red" ? "bg-roulette-red" : "border border-muted bg-roulette-black"}`}
              />
              {COLOR_LABELS[color]}
            </span>
            <span className="text-xs tabular-nums text-muted">
              {WHEEL.filter((cell) => cell.color === color)
                .map((cell) => cell.number)
                .join(" · ")}
            </span>
            <SelectionHighlight active={active} className="absolute right-1 top-1 size-3" />
          </button>
        );
      })}
    </div>
  );
}
