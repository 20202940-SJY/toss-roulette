interface SelectionHighlightProps {
  active: boolean;
  className?: string;
}

export const selectionBorder = "border-selection ring-1 ring-inset ring-selection";

export function SelectionHighlight({ active, className }: SelectionHighlightProps) {
  if (!active) return null;
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="7.5" fill="var(--color-selection)" />
      <path
        d="m4.5 8 2.2 2.2 4.5-4.5"
        stroke="var(--color-app)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
