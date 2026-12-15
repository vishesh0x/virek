export function VirekMark({ size = 24, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`shrink-0 ${className}`}
    >
      <rect width="32" height="32" rx="7" className="fill-ink" />
      {/* Monolithic V on a 32x32 integer grid, with the keystone block */}
      <path d="M5 8H11L16 18L21 8H27L19 24H13L5 8Z" className="fill-paper" />
      <rect x="14" y="8" width="4" height="4" className="fill-accent" />
    </svg>
  );
}

export function VirekLogo({
  showWordmark = true,
  size = 24,
  wordmark = 'Virek',
}: {
  showWordmark?: boolean;
  size?: number;
  wordmark?: string;
  inverse?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap shrink-0">
      <VirekMark size={size} />
      {showWordmark && (
        <span className="font-display text-[1.35rem] leading-none font-medium tracking-[-0.03em] text-ink">
          {wordmark}
        </span>
      )}
    </span>
  );
}
