import { useId } from "react";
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
  arcade?: boolean;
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
  arcade = false,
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
  const materialId = useId().replace(/:/g, "");
  const material = (name: string) => `url(#${materialId}-${name})`;
  const index = WHEEL.findIndex(({ number }) => number === resultNumber);
  const rotation = index < 0 ? 0 : roundNumber * 1080 + ((360 - index * TURN) % 360);
  const transition = spinDuration ? `transform ${spinDuration}ms ${EASING}` : undefined;
  const shownResult = !spinDuration ? resultNumber : null;
  const interactive = !illustration && !locked && Boolean(onSelect);

  return (
    <div
      className={
        illustration ? "text-center" : `${arcade ? "arcade-wheel-stage" : "flex-1"} flex flex-col items-center justify-center text-center`
      }
    >
      <svg
        viewBox="0 0 300 300"
        className={
          illustration
            ? "mx-auto block w-full"
            : "block aspect-square h-auto w-[clamp(10rem,calc(50dvh_-_9rem),16rem)] max-w-full shrink-0"
        }
        role={illustration ? "img" : "group"}
        aria-label="같은 크기의 룰렛 여섯 칸"
      >
        {arcade && <defs>
          <linearGradient id={`${materialId}-chrome`} x1=".1" y1="0" x2=".85" y2="1">
            <stop stopColor="#d9eeff" /><stop offset=".12" stopColor="#91b4d6" /><stop offset=".27" stopColor="#283b56" /><stop offset=".45" stopColor="#070e1d" /><stop offset=".61" stopColor="#8ca6c4" /><stop offset=".72" stopColor="#405c7b" /><stop offset=".86" stopColor="#0c1527" /><stop offset="1" stopColor="#526a87" />
          </linearGradient>
          <linearGradient id={`${materialId}-red`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#f26479" /><stop offset=".35" stopColor="#d9314e" /><stop offset=".8" stopColor="#ac1e3b" /><stop offset="1" stopColor="#75162d" />
          </linearGradient>
          <linearGradient id={`${materialId}-black`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#3e536f" /><stop offset=".45" stopColor="#1a293e" /><stop offset="1" stopColor="#0b1424" />
          </linearGradient>
          <linearGradient id={`${materialId}-pointer`} x1="0" y1="0" x2=".8" y2="1">
            <stop stopColor="#fff" /><stop offset=".45" stopColor="#d6e6fa" /><stop offset="1" stopColor="#526886" />
          </linearGradient>
          <radialGradient id={`${materialId}-hub`} cx=".3" cy=".2" r=".9">
            <stop stopColor="#9fb6d1" /><stop offset=".2" stopColor="#46607d" /><stop offset=".55" stopColor="#15253b" /><stop offset=".8" stopColor="#07121f" /><stop offset="1" stopColor="#6a85a5" />
          </radialGradient>
        </defs>}
        <circle cx="150" cy="150" r="144" fill={arcade ? material("chrome") : "var(--color-surface)"} stroke={arcade ? "#b6d7f2" : "var(--color-rim)"} strokeWidth={arcade ? 1.5 : 1} />
        {arcade && <g aria-hidden="true" pointerEvents="none">
          <circle cx="150" cy="150" r="141" fill="none" stroke="#09101b" strokeWidth="2" />
          <circle className="arcade-wheel-lights" cx="150" cy="150" r="139" fill="none" stroke="#57e4ff" strokeWidth="3" strokeDasharray="12 54" transform="rotate(-30 150 150)" />
          <path className="arcade-wheel-reflection" d="M 29 76 A 142 142 0 0 1 224 26" fill="none" stroke="#d6f8ff" strokeWidth="2" />
        </g>}
        <circle
          cx="150"
          cy="150"
          r="136"
          fill={arcade ? "#071222" : "var(--color-recess)"}
          stroke={arcade ? "#07101e" : "var(--color-line)"}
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
                data-selected={arcade ? active : undefined}
                role={illustration ? undefined : interactive ? "button" : "img"}
                tabIndex={interactive ? 0 : undefined}
                aria-label={
                  illustration
                    ? undefined
                    : `룰렛 ${number}번, ${COLOR_LABELS[color]}${isResult ? ", 이번 결과" : ""}${locked && active ? ", 선택 범위" : ""}`
                }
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
                  fill={
                    arcade ? material(color === "red" ? "red" : "black") : active
                      ? `color-mix(in srgb, ${COLOR_FILLS[color]} 90%, var(--color-ink))`
                      : COLOR_FILLS[color]
                  }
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
            fill={arcade ? material("chrome") : "var(--color-surface)"}
            stroke={arcade ? "#0a1324" : "var(--color-rim)"}
            strokeWidth="4"
          />
          <circle
            cx="150"
            cy="150"
            r="29"
            fill={arcade ? material("hub") : "var(--color-roulette-black)"}
            stroke={arcade ? "#809fbf" : "var(--color-rim)"}
            strokeWidth="1.5"
          />
          <circle cx="150" cy="150" r={arcade ? 3 : 6} fill={arcade ? "#8cd7ff" : "var(--color-muted)"} />
        </g>
        <path
          d="M 138 6 H 162 L 150 31 Z"
          fill={arcade ? material("pointer") : "var(--color-ink)"}
          stroke="var(--color-app)"
          strokeWidth="2"
          strokeLinejoin="round"
          pointerEvents="none"
          aria-hidden="true"
        />
      </svg>
      {!illustration && (
        <p
          role="status"
          aria-atomic="true"
          className={`relative z-[31] mt-1 min-h-5 rounded-md bg-app text-sm leading-5 tabular-nums ${status ? "font-semibold text-ink" : "font-medium text-selection"}`}
        >
          {status ?? selectionStatus}
        </p>
      )}
    </div>
  );
}
