import { COLOR_FILLS, COLOR_LABELS, TOTAL_AREAS, WHEEL } from "../roulette";
import type { RouletteNumber } from "../types";

const TURN = 360 / TOTAL_AREAS;
const FIRST_ANGLE = -90 - TURN / 2;
const EASING = "cubic-bezier(.16,.72,.2,1)";

function polarPoint(radius: number, angle: number) {
  const radians = (angle * Math.PI) / 180;
  return { x: 150 + radius * Math.cos(radians), y: 150 + radius * Math.sin(radians) };
}

function segmentPath(index: number) {
  const start = FIRST_ANGLE + index * TURN;
  const a = polarPoint(128, start);
  const b = polarPoint(128, start + TURN);
  return `M 150 150 L ${a.x} ${a.y} A 128 128 0 0 1 ${b.x} ${b.y} Z`;
}

interface RouletteWheelProps {
  resultNumber: RouletteNumber | null;
  roundNumber: number;
  spinDuration: number;
  status?: string;
  selectionStatus?: string;
  illustration?: boolean;
  locked: boolean;
  selectedNumbers: readonly RouletteNumber[];
  onSelect?: (number: RouletteNumber) => void;
}

export function RouletteWheel({
  resultNumber,
  roundNumber,
  spinDuration,
  status,
  selectionStatus,
  illustration = false,
  locked,
  selectedNumbers,
  onSelect,
}: RouletteWheelProps) {
  const index = WHEEL.findIndex(({ number }) => number === resultNumber);
  const rotation = index < 0 ? 0 : roundNumber * 1080 + ((360 - index * TURN) % 360);
  const transition = spinDuration ? `transform ${spinDuration}ms ${EASING}` : undefined;
  const shownResult = !spinDuration ? resultNumber : null;
  const interactive = !illustration && !locked && Boolean(onSelect);

  return (
    <div className={illustration ? "text-center" : "flex flex-1 flex-col items-center justify-center text-center"}>
      <svg
        viewBox="0 0 300 300"
        className={illustration ? "mx-auto block w-full" : "block aspect-square h-auto w-[clamp(10rem,calc(50dvh_-_9rem),16rem)] max-w-full shrink-0"}
        role={illustration ? "img" : "group"}
        aria-label="같은 크기의 룰렛 여섯 칸"
      >
        <circle cx="150" cy="150" r="144" fill="var(--color-surface)" stroke="var(--color-rim)" />
        <circle
          cx="150"
          cy="150"
          r="136"
          fill="var(--color-recess)"
          stroke="var(--color-line)"
          strokeWidth="4"
        />
        <g
          style={{
            transform: `rotate(${rotation}deg)`,
            transformOrigin: "150px 150px",
            transition,
          }}
        >
          {WHEEL.map(({ number, color }, index) => {
            const label = polarPoint(89, -90 + index * TURN);
            const active = selectedNumbers.includes(number);
            const isResult = shownResult === number;
            return (
              <g
                key={number}
                role={illustration ? undefined : interactive ? "button" : "img"}
                tabIndex={interactive ? 0 : undefined}
                aria-label={illustration ? undefined : `룰렛 ${number}번, ${COLOR_LABELS[color]}${isResult ? ", 이번 결과" : ""}${locked && active ? ", 선택 범위" : ""}`}
                aria-pressed={interactive ? active : undefined}
                className={interactive ? "cursor-pointer hover:brightness-110" : undefined}
                onClick={interactive ? () => onSelect?.(number) : undefined}
                onKeyDown={
                  !interactive
                    ? undefined
                    : (event) => {
                        if (event.key === " " || event.key === "Enter") {
                          event.preventDefault();
                          if (!event.repeat) onSelect?.(number);
                        }
                      }
                }
              >
                <path
                  className="wheel-selection"
                  d={segmentPath(index)}
                  fill={active ? `color-mix(in srgb, ${COLOR_FILLS[color]} 90%, var(--color-ink))` : COLOR_FILLS[color]}
                  stroke={active ? "var(--color-selection)" : "var(--color-app)"}
                  strokeWidth={active ? 4 : 2}
                  strokeLinejoin="round"
                  paintOrder="fill stroke"
                />
                <g
                  transform={`translate(${label.x} ${label.y})`}
                  pointerEvents="none"
                  aria-hidden="true"
                >
                  <g style={{ transform: `rotate(${-rotation}deg)`, transition }}>
                    <text
                      fill="var(--color-ink)"
                      fontSize="25"
                      fontWeight="700"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {number}
                    </text>
                  </g>
                </g>
              </g>
            );
          })}
          <circle
            cx="150"
            cy="150"
            r="43"
            fill="var(--color-surface)"
            stroke="var(--color-rim)"
            strokeWidth="4"
          />
          <circle
            cx="150"
            cy="150"
            r="29"
            fill="var(--color-roulette-black)"
            stroke="var(--color-rim)"
            strokeWidth="1.5"
          />
          <circle cx="150" cy="150" r="6" fill="var(--color-muted)" />
        </g>
        <path
          d="M 138 6 H 162 L 150 31 Z"
          fill="var(--color-ink)"
          stroke="var(--color-app)"
          strokeWidth="2"
          strokeLinejoin="round"
          pointerEvents="none"
          aria-hidden="true"
        />
      </svg>
      {!illustration && (
        <p role="status" aria-atomic="true"
          className={`relative z-[31] mt-1 min-h-5 rounded-md bg-app text-sm leading-5 tabular-nums ${status ? "font-semibold text-ink" : "font-medium text-selection"}`}>
          {status ?? selectionStatus}
        </p>
      )}
    </div>
  );
}
