// The Supper Bell mark: a brass dinner bell hanging from a bar, inside a
// green circle. `inverted` swaps the circle to cream for dark backgrounds,
// as on the QR signs.
export function Logo({
  size = 44,
  inverted = false,
  className,
}: {
  size?: number;
  inverted?: boolean;
  className?: string;
}) {
  const circle = inverted ? "#F6EFD9" : "#1F3A2E";
  const bell = inverted ? "#C8902F" : "#D9A441";
  const bar = inverted ? "#1F3A2E" : "#D9A441";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={className}
    >
      <circle cx="32" cy="32" r="31" fill={circle} />
      <path d="M18 17 H46" stroke={bar} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M32 17 V21" stroke={bar} strokeWidth="3" strokeLinecap="round" />
      <path
        d="M24 26 C24 20.5 40 20.5 40 26 L41.5 39 C42 42 44.5 43.5 46 45 H18 C19.5 43.5 22 42 22.5 39 Z"
        fill={bell}
      />
      <circle cx="32" cy="49.5" r="3.5" fill={bell} />
    </svg>
  );
}

// Logo plus the "Supper Bell" wordmark.
export function Wordmark({
  size = 44,
  inverted = false,
}: {
  size?: number;
  inverted?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-3">
      <Logo size={size} inverted={inverted} />
      <span
        className={`font-slab font-bold tracking-[-0.01em] ${inverted ? "text-cream" : "text-barn"}`}
        style={{ fontSize: Math.round(size * 0.64) }}
      >
        Supper Bell
      </span>
    </span>
  );
}
