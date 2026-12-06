import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { RoundData } from "../types";
import { CoinDropOverlay } from "./CoinDropOverlay";

export type ResultEffect = { id: string; kind: "win" | "miss" };

/**
 * Overlapping puffs [cx, cy, rx, ry] form a soft, rounded storm cloud. The bottom uses four wide,
 * shallow ellipses so the underside rolls gently instead of showing many small scallops.
 */
const CLOUD_PUFFS: ReadonlyArray<readonly [number, number, number, number]> = [
  [84, 123, 60, 34], [174, 123, 60, 34], [264, 123, 60, 34], [346, 121, 56, 33],
  [40, 94, 30, 30], [92, 75, 42, 42], [160, 61, 52, 52], [232, 55, 50, 50], [300, 69, 44, 44], [360, 87, 35, 35], [389, 103, 24, 24],
];
/** Dim, heavily blurred light on the upper puffs: matte and fluffy, not glossy. */
const CLOUD_HIGHLIGHTS: ReadonlyArray<readonly [number, number, number]> = [
  [96, 74, 26], [160, 58, 34], [232, 52, 32], [298, 68, 26],
];

function RoundCloud() {
  const id = useId().replace(/:/g, "");
  const puffs = (props: Record<string, string | number>) =>
    CLOUD_PUFFS.map(([cx, cy, rx, ry]) => <ellipse key={`${cx}-${cy}`} cx={cx} cy={cy} rx={rx} ry={ry} {...props} />);
  return (
    <svg className="storm-clouds" viewBox="0 0 420 160" fill="none">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="160" gradientUnits="userSpaceOnUse">
          <stop stopColor="#64778F" /><stop offset=".55" stopColor="#4A5B74" /><stop offset="1" stopColor="#37485F" />
        </linearGradient>
        <clipPath id={`${id}-shape`}>{puffs({})}<ellipse cx="212" cy="100" rx="160" ry="30" /></clipPath>
        <filter id={`${id}-soft`} x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>
        <filter id={`${id}-fluff`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="11" /></filter>
      </defs>
      {/* Outline: stroked copies under the fill, so only the outer silhouette shows a soft rim */}
      <g stroke="#9FB2C9" strokeOpacity=".38" strokeWidth="4">{puffs({})}</g>
      <g fill={`url(#${id}-body)`}>{puffs({})}<ellipse cx="212" cy="100" rx="160" ry="30" /></g>
      <g clipPath={`url(#${id}-shape)`}>
        {/* Inner highlight on the upper puffs and a soft shadow along the scalloped bottom */}
        <g fill="#7F92AB" fillOpacity=".32" filter={`url(#${id}-fluff)`}>
          {CLOUD_HIGHLIGHTS.map(([cx, cy, r]) => <circle key={cx} cx={cx} cy={cy} r={r} />)}
        </g>
        <ellipse cx="210" cy="152" rx="200" ry="26" fill="#1E2C42" fillOpacity=".5" filter={`url(#${id}-soft)`} />
      </g>
    </svg>
  );
}

function MissStorm({ id }: { id: string }) {
  return (
    <div aria-hidden="true" data-miss-burst={id} data-storm-effect={id} className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden">
      <RoundCloud />
      {[20, 50, 80].map((left, i) => (
        <svg key={left} className="storm-lightning" viewBox="0 0 80 110" preserveAspectRatio="none" style={{ left: `${left - 8}%`, animationDelay: `${180 + i * 120}ms` }}>
          <path d="M42 0H68L43 35H67L16 110L31 59H10Z" />
          <path d="M32 45L4 65L22 62L5 84L42 58Z" opacity=".7" />
        </svg>
      ))}
      {Array.from({ length: 54 }, (_, i) => (
        <span key={i} className="storm-rain" style={{
          left: `${2 + (i % 18 + (i * 13 % 17) / 17) / 18 * 106}%`,
          width: `${1.5 + i % 3 * .55}px`,
          height: `${20 + i % 5 * 6}px`,
          animationDelay: `${140 + Math.floor(i / 18) * 100 + i * 23 % 61}ms`,
          animationDuration: `${640 + i * 53 % 161}ms`,
          "--rain-drift": `${-36 - i % 5 * 8}px`,
          "--rain-opacity": .5 + i % 4 * .1,
        } as CSSProperties} />
      ))}
    </div>
  );
}

export function ResultEffectOverlay({ effect }: { effect: ResultEffect }) {
  const [visible, setVisible] = useState(false);
  useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches || document.hidden) return;
    setVisible(true);
    const stop = () => {
      window.clearTimeout(timer);
      setVisible(false);
    };
    const timer = window.setTimeout(stop, 1200);
    media.addEventListener("change", stop);
    document.addEventListener("visibilitychange", stop);
    window.addEventListener("pagehide", stop);
    return () => {
      window.clearTimeout(timer);
      media.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", stop);
      window.removeEventListener("pagehide", stop);
    };
  }, [effect.kind]);
  if (!visible) return null;
  return effect.kind === "win" ? <CoinDropOverlay roundId={effect.id} /> : <MissStorm id={effect.id} />;
}

export function RoundEffects({ round, showResult }: { round?: RoundData; showResult: boolean }) {
  const seen = useRef(round?.roundId);
  const [effect, setEffect] = useState<ResultEffect>();
  const id = round?.roundId;
  const kind = round && round.balanceAfter > round.balanceBefore ? "win" : "miss";
  useEffect(() => {
    if (!id || seen.current === id) return;
    seen.current = id;
    if (showResult) setEffect({ id, kind });
  }, [id, kind, showResult]);
  return showResult && effect?.id === id && effect ? <ResultEffectOverlay key={effect.id} effect={effect} /> : null;
}
