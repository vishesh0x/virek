import { MARK_DOT, MARK_V, WORDMARK } from './brandPaths';

type Tone = 'auto' | 'inverse';

/** Fill classes per tone. "inverse" is for the dark footer band, which flips with the theme. */
const TONES: Record<Tone, { tile: string; v: string; dot: string; name: string; studio: string; nameDot: string }> = {
  auto: {
    tile: 'fill-ink',
    v: 'fill-paper',
    dot: 'fill-mark-dot',
    name: 'fill-ink',
    studio: 'fill-ink-3',
    nameDot: 'fill-accent',
  },
  inverse: {
    tile: 'fill-paper',
    v: 'fill-ink',
    dot: 'fill-accent',
    name: 'fill-paper',
    studio: 'fill-paper/60',
    nameDot: 'fill-accent',
  },
};

function MarkShapes({ tone }: { tone: Tone }) {
  const t = TONES[tone];
  return (
    <>
      <rect width="32" height="32" rx="8" className={t.tile} />
      <path d={MARK_V} className={t.v} />
      <rect x={MARK_DOT.x} y={MARK_DOT.y} width={MARK_DOT.size} height={MARK_DOT.size} className={t.dot} />
    </>
  );
}

/** The square mark: a lowercase v whose right arm carries the dot of an i. */
export function VirekMark({
  size = 24,
  className = '',
  tone = 'auto',
}: {
  size?: number;
  className?: string;
  tone?: Tone;
}) {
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
      <MarkShapes tone={tone} />
    </svg>
  );
}

/** The full logo: mark and the lowercase "virek studio" wordmark, drawn as outlines. */
export function VirekLogo({ height = 24, tone = 'auto' }: { height?: number; tone?: Tone }) {
  const t = TONES[tone];
  const h = WORDMARK.height;
  const markSize = h * 1.1;
  const gap = h * 0.34;
  const width = markSize + gap + WORDMARK.width;
  const markY = (h - markSize) / 2;
  const [dx, dy, ds] = WORDMARK.dot;
  return (
    <svg
      viewBox={`0 ${markY} ${width} ${markSize}`}
      height={height}
      width={(height * width) / markSize}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Virek Studio"
      className="block shrink-0"
    >
      <g transform={`translate(0 ${markY}) scale(${markSize / 32})`}>
        <MarkShapes tone={tone} />
      </g>
      <g transform={`translate(${markSize + gap} 0)`}>
        <path d={WORDMARK.name} className={t.name} />
        <rect x={dx} y={dy} width={ds} height={ds} className={t.nameDot} />
        <path d={WORDMARK.studio} className={t.studio} />
      </g>
    </svg>
  );
}
