import { useId } from "react";

/** Y2K arcade metal coin: thick side band, reeded rim, embossed star and a soft brushed-gold sheen (no hard glare). */
export function CoinIcon({ size = 28 }: { size?: number }) {
  const id = useId().replace(/:/g, "");
  const ref = (name: string) => `url(#${id}-${name})`;
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 40 40" fill="none">
      <defs>
        <linearGradient id={`${id}-side`} x1="3" y1="20" x2="37" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#7A4A12" /><stop offset=".3" stopColor="#B9781F" /><stop offset=".55" stopColor="#8E5816" /><stop offset="1" stopColor="#5E370C" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="6" y1="3" x2="33" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F3D58A" /><stop offset=".35" stopColor="#DFAA45" /><stop offset=".7" stopColor="#B77A25" /><stop offset="1" stopColor="#875318" />
        </linearGradient>
        <radialGradient id={`${id}-face`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(15 13) rotate(52) scale(22)">
          <stop stopColor="#F2D68E" /><stop offset=".5" stopColor="#E5B455" /><stop offset="1" stopColor="#C98E2F" />
        </radialGradient>
        <linearGradient id={`${id}-gloss`} x1="9" y1="8" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset=".22" stopColor="#FFF1CC" stopOpacity="0" /><stop offset=".45" stopColor="#FFF1CC" stopOpacity=".2" /><stop offset=".72" stopColor="#FFF1CC" stopOpacity="0" />
        </linearGradient>
        {/* Warm inner light on the face: a faint gold glow, not a white flash */}
        <radialGradient id={`${id}-warm`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(16.5 14.5) scale(12.5)">
          <stop stopColor="#FFE3A3" stopOpacity=".24" /><stop offset=".6" stopColor="#FFD27A" stopOpacity=".08" /><stop offset="1" stopColor="#FFD27A" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}><circle cx="20" cy="18.5" r="16.6" /></clipPath>
      </defs>
      {/* Side band: the coin's thickness, visible below the face */}
      <ellipse cx="20" cy="21.6" rx="17" ry="16.6" fill={ref("side")} />
      <path d="M3.2 19.6a16.8 16.8 0 0 0 33.6 0" stroke="#4A2A08" strokeOpacity=".55" strokeWidth=".8" />
      {/* Reeded rim */}
      <circle cx="20" cy="18.5" r="17" fill={ref("rim")} />
      <circle cx="20" cy="18.5" r="15.9" stroke="#9A5E15" strokeOpacity=".7" strokeWidth="1.1" strokeDasharray=".7 1.05" />
      <circle cx="20" cy="18.5" r="17" stroke="#5E370C" strokeOpacity=".6" strokeWidth=".7" />
      {/* Face, embossed star and inner bevel */}
      <circle cx="20" cy="18.5" r="13.2" fill={ref("face")} stroke="#B9761B" strokeWidth="1" />
      <circle cx="20" cy="18.5" r="13.2" fill={ref("warm")} />
      {/* Warm halo just inside the rim */}
      <circle cx="20" cy="18.5" r="14.4" stroke="#FFCF6E" strokeOpacity=".16" strokeWidth="1.4" />
      {/* Brushed metal: faint concentric grain instead of a bright curve */}
      <g stroke="#FFF0C4" strokeOpacity=".14" strokeWidth=".45">
        <circle cx="20" cy="18.5" r="11.6" /><circle cx="20" cy="18.5" r="9.8" /><circle cx="20" cy="18.5" r="8" />
      </g>
      <path d="M10.6 14.2a10.6 10.6 0 0 1 7-6.2" stroke="#F8DF9C" strokeOpacity=".45" strokeWidth=".8" strokeLinecap="round" />
      <path d="M29.8 22.6a10.6 10.6 0 0 1-7.4 6.4" stroke="#A9661A" strokeOpacity=".6" strokeWidth="1.2" strokeLinecap="round" />
      <path d="m20 11.6 2 4.4 4.8.5-3.6 3.2 1 4.7-4.2-2.4-4.2 2.4 1-4.7-3.6-3.2 4.8-.5Z" fill="#E7A332" stroke="#A9661A" strokeWidth=".9" strokeLinejoin="round" />
      <path d="m20 13.4 1.4 3.1 3.1.3" stroke="#F8DF9C" strokeOpacity=".75" strokeWidth=".7" strokeLinecap="round" strokeLinejoin="round" />
      {/* Low-contrast diagonal sheen across face and rim */}
      <g clipPath={ref("clip")}><rect x="0" y="0" width="40" height="40" fill={ref("gloss")} /></g>
    </svg>
  );
}
