export function VirekLogo({
  showWordmark = true,
  size = 24,
  wordmark = 'Virek',
  inverse = false,
}: {
  showWordmark?: boolean;
  size?: number;
  wordmark?: string;
  inverse?: boolean;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ width: size, height: size }}
        className="shrink-0"
      >
        <rect
          width="32"
          height="32"
          rx="6"
          className={inverse ? 'fill-[#F7F7F5]' : 'fill-[#111111] dark:fill-[#F5F5F2]'}
        />
        {/* Monolithic architectural V built on a 32x32 integer grid */}
        <path
          d="M5 8H11L16 18L21 8H27L19 24H13L5 8Z"
          className={inverse ? 'fill-[#111111]' : 'fill-[#F7F7F5] dark:fill-[#0D0D0F]'}
        />
        {/* Centered modular keystone block */}
        <rect
          x="14"
          y="8"
          width="4"
          height="4"
          className={inverse ? 'fill-[#111111]' : 'fill-[#F7F7F5] dark:fill-[#0D0D0F]'}
        />
      </svg>
      {showWordmark && (
        <span className={`font-display text-base font-semibold tracking-[-0.02em] ${inverse ? 'text-[#F7F7F5]' : 'text-[#111111] dark:text-[#F5F5F2]'}`}>
          {wordmark}
        </span>
      )}
    </span>
  );
}
