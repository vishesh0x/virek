import {
  LOCKUP,
  RING_D,
  RING_STROKE,
  V_POINTS,
  VERMILION,
  WORDMARK_NAME,
  WORDMARK_STUDIO,
} from './brandPaths';

type Tone = 'auto' | 'inverse';

/** Fill classes per tone. "inverse" is for the dark footer band, which flips with the theme. */
const TONES: Record<Tone, { v: string; name: string; studio: string }> = {
  auto: { v: 'fill-ink', name: 'fill-ink', studio: 'fill-ink-3' },
  inverse: { v: 'fill-paper', name: 'fill-paper', studio: 'fill-paper/60' },
};

function MarkShapes({ tone }: { tone: Tone }) {
  const t = TONES[tone];
  return (
    <>
      <path d={RING_D} fill="none" stroke={VERMILION} strokeWidth={RING_STROKE} />
      <polygon points={V_POINTS} className={t.v} />
    </>
  );
}

/** The ring mark alone: a bold V held in a vermilion ring, its point breaking out below. */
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
      viewBox="0 0 120 120"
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

/** The full logo: the ring mark with "virek" and STUDIO under it, drawn as outlines. */
export function VirekLogo({ height = 24, tone = 'auto' }: { height?: number; tone?: Tone }) {
  const t = TONES[tone];
  return (
    <svg
      viewBox={`0 0 ${LOCKUP.width} ${LOCKUP.height}`}
      height={height}
      width={(height * LOCKUP.width) / LOCKUP.height}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Virek Studio"
      className="block shrink-0"
    >
      <g transform={LOCKUP.markTransform}>
        <MarkShapes tone={tone} />
      </g>
      {WORDMARK_NAME.map((g, i) => (
        <path key={`n${i}`} d={g.d} transform={g.transform} className={t.name} />
      ))}
      {WORDMARK_STUDIO.map((g, i) => (
        <path key={`s${i}`} d={g.d} transform={g.transform} className={t.studio} />
      ))}
    </svg>
  );
}
