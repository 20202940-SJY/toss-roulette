import type { PersonaId } from "../behaviorNarrative";

const labels: Record<PersonaId, string> = {
  moth: "부드러운 불꽃 옆에서 선택 버튼으로 다가가는 둥근 캐릭터",
  nearMiss: "목표 5번 바로 앞 4번에서 멈춘 포인터를 바라보는 캐릭터, 개념 예시",
  strategist: "기록과 차트가 담긴 보드를 집중해서 살펴보는 캐릭터",
  observer: "선택 사이 잠시 멈춰 기록을 차분하게 살펴보는 캐릭터",
};
const backgrounds: Record<PersonaId, string> = {
  moth: "var(--color-art-peach)", nearMiss: "var(--color-art-lilac)",
  strategist: "var(--color-art-mint)", observer: "var(--color-art-butter)",
};

export function PersonaIllustration({ persona }: { persona: PersonaId }) {
  const near = persona === "nearMiss";
  return (
    <svg role="img" aria-label={labels[persona]} viewBox="0 0 260 166" className="my-3 h-40 w-64 max-w-full">
      <rect x="9" y="8" width="242" height="150" rx="48" fill={backgrounds[persona]} />
      <ellipse cx="127" cy="149" rx="88" ry="5" fill="var(--color-report-ink)" opacity="0.07" />
      <g stroke="var(--color-report-ink)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
        {persona === "moth" && (
          <>
            <path d="M179 109C155 93 171 80 172 66C185 75 185 62 190 49C196 70 213 79 207 98C204 113 191 117 179 109Z" fill="var(--color-art-butter)" />
            <path d="M189 108Q176 96 189 83Q203 97 189 108" fill="var(--color-art-peach)" />
            <rect x="165" y="116" width="57" height="24" rx="12" fill="var(--color-report-surface)" />
            <path d="M178 128H208M45 92L33 97M46 105L34 110" />
          </>
        )}
        {near && (
          <>
            <circle cx="186" cy="77" r="47" fill="var(--color-report-surface)" />
            <path d="M186 77L153 44A47 47 0 0 1 198 32Z" fill="var(--color-art-peach)" />
            <path d="M186 77L198 32A47 47 0 0 1 231 64Z" fill="var(--color-art-mint)" stroke="var(--color-report-link)" />
            <text x="176" y="54" stroke="none" fill="var(--color-report-ink)" fontSize="15" textAnchor="middle">4</text>
            <text x="210" y="57" stroke="none" fill="var(--color-report-ink)" fontSize="15" textAnchor="middle">5</text>
            <path d="M163 17L183 15L178 35Z" fill="var(--color-report-ink)" />
            <circle cx="186" cy="77" r="13" fill="var(--color-art-lilac)" />
            <path d="M221 26L228 19M231 37L240 35" stroke="var(--color-report-link)" />
          </>
        )}
        {persona === "strategist" && (
          <>
            <rect x="142" y="31" width="89" height="90" rx="12" fill="var(--color-report-surface)" />
            <path d="M156 49H176M156 58H169M156 97L174 79L190 86L215 59M157 108H216" stroke="var(--color-report-link)" />
            <path d="M175 121L166 140M201 121L210 140" />
          </>
        )}
        {persona === "observer" && (
          <>
            <rect x="154" y="30" width="34" height="43" rx="9" transform="rotate(-12 171 51)" fill="var(--color-art-lilac)" />
            <rect x="201" y="48" width="34" height="43" rx="9" transform="rotate(13 218 69)" fill="var(--color-art-mint)" />
            <circle cx="171" cy="51" r="6" fill="var(--color-report-surface)" />
            <path d="M211 68L217 62L224 70L217 77Z" fill="var(--color-report-surface)" />
            <path d="M160 100Q182 86 198 103M188 98L198 103L190 110M182 19L184 13M237 30L243 26" />
          </>
        )}
        <path d="M57 139Q49 113 66 103L104 102Q125 114 120 139Z" fill="var(--color-report-surface)" />
        <path d="M68 139L62 146M108 139L117 146" />
        <path d={persona === "moth" ? "M112 113Q132 112 153 125" : "M113 114Q132 103 143 90"} fill="none" />
        <path d="M59 116Q48 122 48 131" fill="none" />
        <rect x="51" y="52" width="72" height="62" rx="29" fill="var(--color-report-surface)" />
        <path d={persona === "strategist" ? "M72 77L80 76M98 76L106 77" : near ? "M72 75L80 78M98 78L106 75" : "M73 76L78 76M99 76L104 76"} />
        <path d={near ? "M84 96Q90 91 96 96" : persona === "moth" ? "M85 93Q90 100 96 93" : "M85 94Q90 97 96 94"} fill="none" />
        {near && <path d="M44 59Q38 69 44 71Q50 69 44 59Z" fill="var(--color-report-soft)" />}
        {persona === "strategist" && <><rect x="65" y="70" width="20" height="16" rx="6" fill="none" /><rect x="94" y="70" width="20" height="16" rx="6" fill="none" /><path d="M85 76H94" /></>}
      </g>
    </svg>
  );
}
