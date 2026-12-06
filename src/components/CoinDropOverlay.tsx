import type { CSSProperties } from "react";
import { CoinIcon } from "./CoinIcon";

const COIN_COUNT = 54;
const COINS_PER_WAVE = 18;
/** Share of the fall animation at which the coin hits the floor; must match `coin-fall` in index.css. */
const IMPACT = 0.68;

function seedFor(id: string) {
  return Array.from(id).reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 0);
}

function sample(seed: number, index: number, salt: number) {
  const value = Math.sin(seed * .0001 + index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * Each coin has three layers so each motion keeps its own easing:
 * fall (gravity, landing squash, bounce, wobble) → sway (side drift) → spin (3D flip with shifting gloss).
 * Every coin finishes within the overlay's 1200ms lifetime (max delay 260ms + max duration 920ms).
 */
export function CoinDropOverlay({ roundId }: { roundId: string }) {
  const seed = seedFor(roundId);
  return (
    <div aria-hidden="true" data-coin-burst={roundId} className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden">
          {Array.from({ length: COIN_COUNT }, (_, index) => {
            const value = (salt: number) => sample(seed, index, salt);
            const wave = Math.floor(index / COINS_PER_WAVE);
            const size = Math.round(24 + value(1) * 18);
            const delay = wave * 100 + value(3) * 60;
            const duration = 820 + value(4) * 100;
            const flips = 2 + Math.floor(value(9) * 2);
            const timing = { animationDelay: `${delay}ms`, animationDuration: `${duration}ms` };
            const style = {
              ...timing,
              left: `${2 + (index % COINS_PER_WAVE + value(2)) / COINS_PER_WAVE * 96}%`,
              "--coin-drift": `${(value(5) - .5) * 48}px`,
              "--coin-land": `calc(100dvh - ${size + 8 + value(10) * 64}px)`,
              "--coin-bounce": `${10 + value(11) * 14}px`,
              "--coin-wobble": `${(value(12) < .5 ? -1 : 1) * (5 + value(13) * 6)}deg`,
            } as CSSProperties;
            const sway = { ...timing, "--coin-sway": `${(value(6) - .5) * 40}px` } as CSSProperties;
            const spin = {
              animationDelay: `${delay}ms`,
              animationDuration: `${duration * IMPACT / flips}ms`,
              animationIterationCount: flips,
              "--coin-tilt": `${(value(8) - .5) * 40}deg`,
            } as CSSProperties;
            return (
              <span key={index} className="coin-drop-particle absolute -top-12 -translate-x-1/2" style={style}>
                <span className="coin-drop-sway" style={sway}>
                  <span className="coin-drop-spin" style={spin}><CoinIcon size={size} /></span>
                </span>
              </span>
            );
          })}
    </div>
  );
}
