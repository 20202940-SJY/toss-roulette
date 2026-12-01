import type { Selection, SelectionMode } from "../types";
import { GroupSelectionPanel } from "./GroupSelectionPanel";
import { NumberSelectionTable } from "./NumberSelectionTable";
import { SelectionModeTabs } from "./SelectionModeTabs";

export function SelectionPanel({
  mode,
  selection,
  disabled,
  onMode,
  onSelect,
}: {
  mode: SelectionMode;
  selection: Selection | null;
  disabled: boolean;
  onMode: (mode: SelectionMode) => void;
  onSelect: (selection: Selection) => void;
}) {
  return (
    <section aria-label="룰렛 선택" className="grid gap-2">
      <SelectionModeTabs mode={mode} disabled={disabled} onChange={onMode} />
      {mode === "number" ? (
        <NumberSelectionTable
          option={selection?.mode === "number" ? selection.option : null}
          disabled={disabled}
          onSelect={(option) => onSelect({ mode, option })}
        />
      ) : (
        <GroupSelectionPanel
          option={selection?.mode === "color" ? selection.option : null}
          disabled={disabled}
          onSelect={(option) => onSelect({ mode, option })}
        />
      )}
    </section>
  );
}
