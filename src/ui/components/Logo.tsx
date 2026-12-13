/** Chalk-drawn rail line motif (original artwork). */
export function Logo({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden className="logo">
      <path d="M8 50 C 20 46, 22 30, 32 28 S 48 16, 56 12" fill="none" stroke="#f2a93b" strokeWidth="5" strokeLinecap="round" />
      <g stroke="#fbf7ea" strokeWidth="2.4" strokeLinecap="round">
        <path d="M11 44 l5 8" />
        <path d="M19 37 l6 6" />
        <path d="M27 29 l4 7" />
        <path d="M36 25 l3 7" />
        <path d="M44 19 l3 7" />
        <path d="M51 14 l3 6" />
      </g>
      <circle cx="8" cy="50" r="4" fill="#fbf7ea" />
      <circle cx="56" cy="12" r="4" fill="#fbf7ea" />
    </svg>
  );
}
