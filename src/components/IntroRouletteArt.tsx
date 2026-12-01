const sectors = Array.from({ length: 6 }, (_, index) => {
  const start = (-120 + index * 60) * Math.PI / 180;
  const end = start + Math.PI / 3;
  const middle = (start + end) / 2;
  return {
    path: `M 140 130 L ${140 + 95 * Math.cos(start)} ${130 + 95 * Math.sin(start)} A 95 95 0 0 1 ${140 + 95 * Math.cos(end)} ${130 + 95 * Math.sin(end)} Z`,
    x: 140 + 73 * Math.cos(middle),
    y: 130 + 73 * Math.sin(middle),
  };
});

export function IntroRouletteArt() {
  return (
    <svg viewBox="0 0 280 280" className="h-full w-full overflow-visible" role="img" aria-label="코랄과 차콜 여섯 칸으로 만든 입체적인 교육용 룰렛">
      <defs>
        <linearGradient id="intro-rim" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#8D9AB4" /><stop offset=".35" stopColor="#53617C" /><stop offset="1" stopColor="#26344D" />
        </linearGradient>
        <linearGradient id="intro-coral" x1="0" y1="0" x2=".8" y2="1">
          <stop stopColor="#E78187" /><stop offset="1" stopColor="#C95763" />
        </linearGradient>
        <linearGradient id="intro-charcoal" x1="0" y1="0" x2=".7" y2="1">
          <stop stopColor="#424755" /><stop offset="1" stopColor="#252A35" />
        </linearGradient>
        <radialGradient id="intro-hub" cx=".35" cy=".25" r=".8">
          <stop stopColor="#D8E0EC" /><stop offset=".5" stopColor="#A1ADC2" /><stop offset="1" stopColor="#5C6A84" />
        </radialGradient>
        <filter id="intro-shadow" x="-50%" y="-100%" width="200%" height="300%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <ellipse cx="145" cy="245" rx="86" ry="12" fill="#050A16" opacity=".55" filter="url(#intro-shadow)" />
      <g transform="translate(140 139) rotate(-14) scale(1 .88) translate(-140 -130)">
        <circle cx="140" cy="145" r="112" fill="#172237" />
        <circle cx="140" cy="138" r="112" fill="#293750" />
        <circle cx="140" cy="130" r="112" fill="url(#intro-rim)" stroke="#64738D" strokeWidth="1.5" />
        <circle cx="140" cy="130" r="103" fill="#182338" stroke="#26324A" strokeWidth="3" />
        {sectors.map(({ path, x, y }, index) => (
          <g key={index}>
            <path d={path} fill={index % 2 ? "url(#intro-charcoal)" : "url(#intro-coral)"} stroke="#273044" strokeWidth="2" />
            <text x={x} y={y} fill="#FFFFFF" fontSize="20" fontWeight="700" textAnchor="middle" dominantBaseline="central" transform={`rotate(14 ${x} ${y})`}>{index + 1}</text>
          </g>
        ))}
        <circle cx="140" cy="134" r="34" fill="#263247" opacity=".65" />
        <circle cx="140" cy="130" r="33" fill="#586780" stroke="#8795AD" strokeWidth="1.5" />
        <circle cx="140" cy="126" r="25" fill="url(#intro-hub)" />
        <circle cx="140" cy="125" r="7" fill="#DCE4F0" />
        <path d="M128 14Q140 8 152 14L140 40Z" fill="#F4F7FF" stroke="#B6C2D5" strokeWidth="1" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
