import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import type { RoundData } from "../types";
import { CoinDropOverlay } from "./CoinDropOverlay";

export type ResultEffect = { id: string; kind: "win" | "miss" };

function MissStorm({ id }: { id: string }) {
  return (
    <div aria-hidden="true" data-miss-burst={id} data-storm-effect={id} className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden">
      <div className="storm-tint" />
      <svg className="storm-clouds" viewBox="0 0 420 160" fill="none">
        <path d="M42 135C18 135 3 118 3 96C3 73 20 54 43 52C48 25 75 10 101 20C119-2 157 3 174 28C197 10 232 20 244 43C267 23 300 28 314 51C346 36 379 54 382 81C407 86 424 106 413 124C407 135 395 139 377 139Z" fill="#42536C" stroke="#A7BDD6" strokeOpacity=".35" strokeWidth="2" />
        <path d="M44 74C50 42 80 33 105 47C123 23 155 31 166 55C194 35 225 50 230 76C253 55 287 64 297 88C325 69 356 80 366 103C338 122 296 126 260 117C222 135 175 128 149 112C111 128 73 111 58 96C41 100 29 91 30 80Z" fill="#71849D" opacity=".65" />
        <path d="M21 112C64 100 96 130 139 117C178 104 211 137 252 120C291 105 322 130 368 114C387 108 405 110 416 117C409 134 395 139 377 139L42 135C33 135 25 126 21 112Z" fill="#34465F" />
      </svg>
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
