/**
 * Original peeking yellow smiley mascot waving with sparkles above the workspace card.
 */
export function Mascot() {
  return (
    <svg
      width="110"
      height="78"
      viewBox="0 0 110 78"
      aria-hidden="true"
      style={{
        position: "absolute",
        right: "7%",
        bottom: "-12px",
        pointerEvents: "none",
        zIndex: 5,
      }}
    >
      {/* Sparkles */}
      <path
        d="M84 12l2.2 6.2 6.2 2.2-6.2 2.2-2.2 6.2-2.2-6.2-6.2-2.2 6.2-2.2z"
        fill="#c7afff"
        stroke="#1b1920"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M96 30l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z"
        fill="#ffda66"
        stroke="#1b1920"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Waving hand */}
      <g stroke="#1b1920" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M28 52c-6-6-12-10-14-18-2-6 4-8 7-3 1-5 7-6 8 0 2-4 7-2 6 4 0 5-1 10 2 15"
          fill="#ffda66"
        />
        {/* Motion lines */}
        <path d="M9 28l-3-4M14 23l-1-4" fill="none" strokeWidth="1.8" />
        {/* Head */}
        <circle cx="56" cy="52" r="24" fill="#ffda66" />
        <circle cx="48" cy="48" r="2.7" fill="#1b1920" stroke="none" />
        <circle cx="64" cy="48" r="2.7" fill="#1b1920" stroke="none" />
        <ellipse cx="42" cy="55" rx="4" ry="2.2" fill="#ff9eb5" stroke="none" />
        <ellipse cx="70" cy="55" rx="4" ry="2.2" fill="#ff9eb5" stroke="none" />
        <path d="M47 56c3.5 5.5 14.5 5.5 18 0" fill="none" strokeWidth="2.4" />
        {/* Tiny peeking right hand */}
        <ellipse cx="79" cy="67" rx="6" ry="5" fill="#ffda66" />
      </g>
    </svg>
  );
}
