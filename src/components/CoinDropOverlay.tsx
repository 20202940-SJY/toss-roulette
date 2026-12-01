import type { CSSProperties } from "react";
import { CoinIcon } from "./CoinIcon";

const COIN_COUNT = 54;
const COINS_PER_WAVE = 18;

function seedFor(id: string) {
  return Array.from(id).reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 0);
}

function sample(seed: number, index: number, salt: number) {
  const value = Math.sin(seed * .0001 + index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

export function CoinDropOverlay({ roundId }: { roundId: string }) {
  const seed = seedFor(roundId);
  return (
    <div aria-hidden="true" data-coin-burst={roundId} className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden">
          {Array.from({ length: COIN_COUNT }, (_, index) => {
            const value = (salt: number) => sample(seed, index, salt);
            const wave = Math.floor(index / COINS_PER_WAVE);
            const size = Math.round(24 + value(1) * 18);
            const style = {
              left: `${2 + (index % COINS_PER_WAVE + value(2)) / COINS_PER_WAVE * 96}%`,
              animationDelay: `${wave * 100 + value(3) * 60}ms`,
              animationDuration: `${760 + value(4) * 140}ms`,
              "--coin-drift": `${(value(5) - .5) * 72}px`,
              "--coin-sway": `${(value(6) - .5) * 36}px`,
              "--coin-turn": `${(value(7) - .5) * 540}deg`,
              "--coin-tilt": `${(value(8) - .5) * 75}deg`,
            } as CSSProperties;
            return (
              <span key={index} className="coin-drop-particle absolute -top-12 -translate-x-1/2" style={style}>
                <CoinIcon size={size} />
              </span>
            );
          })}
    </div>
  );
}
