import type { Observation } from "../analysis";
import { ANALYSIS_CONFIG, type AxisId } from "../analysisConfig";

const WIDTH = 320;
const HEIGHT = 242;
const RADIUS = 77;
const LABELS = [
  [160, 22],
  [267, 70],
  [267, 172],
  [160, 220],
  [53, 172],
  [53, 70],
];

function point(axis: number, fraction: number) {
  const angle = (axis * Math.PI) / 3 - Math.PI / 2;
  return {
    x: WIDTH / 2 + Math.cos(angle) * RADIUS * fraction,
    y: HEIGHT / 2 + Math.sin(angle) * RADIUS * fraction,
  };
}

export function RadarChart({
  observations,
  active,
  onSelect,
}: {
  observations: readonly Observation[];
  active: AxisId;
  onSelect: (axis: AxisId) => void;
}) {
  const vertices = observations.map(({ value }, i) =>
    value === null ? null : point(i, value / 100),
  );
  const filled = vertices.every((p) => p !== null);
  const axis = observations.find(({ id }) => id === active) ?? observations[0];

  return (
    <>
      <div className="relative mx-auto mt-1.5 w-full max-w-sm">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="block w-full"
          role="img"
          aria-label="여섯 행동 지표의 레이더 차트"
        >
          {[0.25, 0.5, 0.75, 1].map((fraction) => (
            <polygon
              key={fraction}
              points={observations
                .map((_, i) => {
                  const { x, y } = point(i, fraction);
                  return `${x},${y}`;
                })
                .join(" ")}
              fill="none"
              stroke="var(--color-report-line)"
            />
          ))}
          {observations.map(({ id, value }, i) => {
            const edge = point(i, 1);
            return (
              <line
                key={id}
                x1={WIDTH / 2}
                y1={HEIGHT / 2}
                x2={edge.x}
                y2={edge.y}
                stroke="var(--color-report-line)"
                strokeDasharray={value === null ? "3 3" : undefined}
              />
            );
          })}
          {filled ? (
            <polygon
              data-series="complete"
              points={vertices.map((p) => `${p!.x},${p!.y}`).join(" ")}
              stroke="var(--color-accent)"
              strokeWidth="2"
              fill="var(--color-accent)"
              fillOpacity="0.16"
            />
          ) : (
            vertices.map((p, i) => {
              const neighbor = vertices[(i + 1) % vertices.length];
              return p && neighbor ? (
                <line
                  key={i}
                  x1={p.x}
                  y1={p.y}
                  x2={neighbor.x}
                  y2={neighbor.y}
                  stroke="var(--color-accent)"
                  strokeWidth="2"
                />
              ) : null;
            })
          )}
          {vertices.map(
            (p, i) =>
              p && (
                <circle
                  key={observations[i].id}
                  data-axis={observations[i].id}
                  data-value={observations[i].value}
                  cx={p.x}
                  cy={p.y}
                  r={observations[i].id === active ? 4.5 : 3}
                  strokeWidth="1.5"
                  stroke="var(--color-report-surface)"
                  fill="var(--color-accent)"
                />
              ),
          )}
        </svg>
        {observations.map(({ id, label, value }, i) => (
          <button
            key={id}
            type="button"
            aria-pressed={active === id}
            aria-controls="axis-detail"
            onClick={() => onSelect(id)}
            style={{
              left: `${(LABELS[i][0] / WIDTH) * 100}%`,
              top: `${(LABELS[i][1] / HEIGHT) * 100}%`,
            }}
            className="absolute flex min-h-11 w-20 -translate-1/2 cursor-pointer flex-col items-center justify-center rounded-xl px-0.5 text-center text-xs font-semibold leading-tight text-report-ink hover:bg-report-bg aria-pressed:bg-report-soft aria-pressed:text-report-link"
          >
            {label}
            <span className="mt-0.5 text-xs font-normal tabular-nums text-report-muted">
              {value === null ? "데이터 부족" : Math.round(value)}
            </span>
          </button>
        ))}
      </div>
      <div
        id="axis-detail"
        aria-live="polite"
        aria-atomic="true"
        className="rounded-2xl border border-report-line bg-report-bg/55 p-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold">{axis.label}</p>
          <span className="rounded-full bg-report-surface px-2 py-1 text-xs font-semibold tabular-nums text-report-link">
            {axis.value === null ? "데이터 부족" : `${Math.round(axis.value)} / 100`}
          </span>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed">{axis.evidence}</p>
        <p className="mt-1 text-xs leading-relaxed text-report-muted">{axis.note}</p>
        {axis.cases > 0 && axis.cases < ANALYSIS_CONFIG.minimumCases && (
          <p className="mt-1.5 text-xs font-medium text-report-muted">
            비교 사례가 {axis.cases}건이라 제한적으로 해석해야 해요.
          </p>
        )}
      </div>
    </>
  );
}
