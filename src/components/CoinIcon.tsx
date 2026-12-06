import { useId } from "react";

export function CoinIcon({ size = 28 }: { size?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 40 40" fill="none">
      <defs>
        <linearGradient id={`${id}-edge`} x1="7" y1="3" x2="32" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFEAB3" /><stop offset=".45" stopColor="#E8A32C" /><stop offset="1" stopColor="#A96519" />
        </linearGradient>
        <linearGradient id={`${id}-face`} x1="13" y1="7" x2="27" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFE8A2" /><stop offset=".5" stopColor="#F3C15F" /><stop offset="1" stopColor="#DE9632" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="21" r="17" fill="#9B641E" />
      <circle cx="20" cy="19" r="17" fill={`url(#${id}-edge)`} />
      <circle cx="20" cy="19" r="13.5" fill={`url(#${id}-face)`} stroke="#C98C2A" strokeWidth="1.1" />
      <path d="M10 15a11 11 0 0 1 10-7" stroke="#FFF5D5" strokeWidth="2" strokeLinecap="round" />
      <path d="M27 28a11 11 0 0 1-7 2" stroke="#B57A25" strokeOpacity=".55" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="20" cy="19" r="5" stroke="#B87C25" strokeWidth="1.4" />
      <path d="M18 17.5a2.5 2.5 0 0 1 2-1" stroke="#FFF0BF" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
