import { WHEEL } from "../roulette";
import type { RouletteNumber } from "../types";
import { NumberCell } from "./NumberCell";

export function NumberSelectionTable({
  option,
  disabled,
  onSelect,
}: {
  option: RouletteNumber | null;
  disabled: boolean;
  onSelect: (number: RouletteNumber) => void;
}) {
  return (
    <div role="group" aria-label="선택할 숫자" className="grid grid-cols-6 gap-1">
      {WHEEL.map((cell) => (
        <NumberCell
          key={cell.number}
          cell={cell}
          active={option === cell.number}
          disabled={disabled}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
