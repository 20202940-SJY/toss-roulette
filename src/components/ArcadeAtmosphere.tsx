import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import { CoinIcon } from "./CoinIcon";

// This layer observes presentation preferences only. It never dispatches game actions.
function subscribeMotion(notify: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", notify);
  document.addEventListener("visibilitychange", notify);
  return () => {
    media.removeEventListener("change", notify);
    document.removeEventListener("visibilitychange", notify);
  };
}
function motionAllowed() {
  return !document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const coins = [
  { left: 2, size: 29, delay: 0, duration: 1900, drift: 5 },
  { left: 89, size: 21, delay: 170, duration: 1600, drift: -8 },
  { left: 7, size: 19, delay: 360, duration: 1650, drift: -5 },
  { left: 94, size: 35, delay: 510, duration: 2050, drift: -7 },
  { left: 0, size: 41, delay: 650, duration: 2200, drift: 4 },
  { left: 87, size: 16, delay: 800, duration: 1800, drift: 9 },
  { left: 8, size: 25, delay: 1010, duration: 1950, drift: -10 },
  { left: 91, size: 27, delay: 1150, duration: 2100, drift: 4 },
];

export function ArcadeAtmosphere() {
  const motion = useSyncExternalStore(subscribeMotion, motionAllowed, () => false);
  // Entry coins are tied to mounting this game, not re-renders/rounds/tab visibility.
  const [entryActive, setEntryActive] = useState(motion);
  useEffect(() => {
    const timeout = window.setTimeout(() => setEntryActive(false), 3600);
    return () => window.clearTimeout(timeout);
  }, []);
  useEffect(() => { if (!motion) setEntryActive(false); }, [motion]);
  return (
    <div data-arcade-atmosphere data-motion={motion} aria-hidden="true" style={{ pointerEvents: "none" }} className="arcade-atmosphere">
      <div className="arcade-cloud arcade-cloud-far" />
      <div className="arcade-cloud arcade-cloud-near" />
      <div className="arcade-horizon" />
      {motion && (
        <div data-arcade-particles>
          <svg className="arcade-lightning" viewBox="0 0 390 500" preserveAspectRatio="none">
            <g className="arcade-bolt arcade-bolt-one"><path d="M90 6 76 46 98 53 62 100 74 104 43 164 54 174 24 225 M62 100 28 115 36 134 8 159 M76 46 113 73 127 105" /></g>
            <g className="arcade-bolt arcade-bolt-two"><path d="M298 4 312 43 289 66 328 105 315 126 351 179 343 198 381 240 M328 105 367 113 360 139 385 168 M312 43 278 38 263 70" /></g>
            <g className="arcade-bolt arcade-bolt-three"><path d="M192 0 170 30 181 47 152 85 163 90 145 125 M170 30 143 35 135 51" /></g>
          </svg>
          <div className="arcade-rain-field">
            {Array.from({ length: 18 }, (_, i) => <i key={i} className="arcade-rain-line" style={{ left: `${(i * 29) % 108}%`, animationDelay: `${-(i * 137)}ms`, animationDuration: `${1400 + (i % 4) * 170}ms`, opacity: .16 + (i % 3) * .07 } as CSSProperties} />)}
          </div>
          {entryActive && <div className="arcade-entry-coins">
            {coins.map((coin, i) => <span key={i} className="arcade-entry-coin" style={{ left: `${coin.left}%`, width: coin.size, height: coin.size, animationDelay: `${coin.delay}ms`, animationDuration: `${coin.duration}ms`, "--coin-drift": `${coin.drift}px`, "--coin-turn": `${i % 2 ? -450 : 540}deg`, "--coin-softness": i % 3 === 0 ? "0.6px" : "0px" } as CSSProperties}><CoinIcon size={coin.size} /></span>)}
          </div>}
        </div>
      )}
    </div>
  );
}
