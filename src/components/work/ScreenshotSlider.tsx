import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { resolveWorkImage } from '../../data/virekData';
import { toSafeDisplayImageUrl } from '../../utils/securityValidation';
import { OptimizedImage } from '../OptimizedImage';

export interface SlideItem {
  id: string;
  src: string;
  alt: string;
  title: string;
}

/**
 * A horizontal screenshot slider: native scroll-snap (works with touch and trackpads),
 * buttons, arrow keys, mouse drag, a live counter and progress line, and a full-size view.
 */
export function ScreenshotSlider({
  items,
  label,
  className = '',
  bleed = false,
  priorityFirst = false,
}: {
  items: SlideItem[];
  label: string;
  className?: string;
  /** Let the track run to the right edge of the window while the first card lines up with the page. */
  bleed?: boolean;
  /** Prioritize the first slide when the carousel is the page's leading content. */
  priorityFirst?: boolean;
}) {
  const trackRef = useRef<HTMLUListElement | null>(null);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [open, setOpen] = useState<number | null>(null);

  const slides = items
    .map((item) => ({ ...item, safe: toSafeDisplayImageUrl(resolveWorkImage(item.src)) }))
    .filter((item) => item.safe);

  const step = useCallback(() => {
    const track = trackRef.current;
    const first = track?.querySelector('li');
    if (!track || !first) return 0;
    const gap = parseFloat(getComputedStyle(track).columnGap || '0') || 0;
    return first.getBoundingClientRect().width + gap;
  }, []);

  const sync = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    const s = step();
    setActive(s ? Math.min(slides.length - 1, Math.round(track.scrollLeft / s)) : 0);
    setProgress(max > 0 ? track.scrollLeft / max : 1);
    setEdges({ start: track.scrollLeft <= 2, end: track.scrollLeft >= max - 2 });
  }, [slides.length, step]);

  useEffect(() => {
    sync();
    const track = trackRef.current;
    if (!track) return;
    const ro = new ResizeObserver(sync);
    ro.observe(track);
    return () => ro.disconnect();
  }, [sync]);

  const go = (dir: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * step(), behavior: 'smooth' });
  };

  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(-1);
    }
  };

  // Mouse drag only. Touch and trackpads already scroll natively.
  const onPointerDown = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    drag.current = { x: e.clientX, left: track.scrollLeft, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    const d = drag.current;
    if (!track || !d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 4) {
      d.moved = true;
      track.setPointerCapture(e.pointerId);
      track.dataset.dragging = 'true';
    }
    if (d.moved) track.scrollLeft = d.left - dx;
  };
  const endDrag = (e: PointerEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    const d = drag.current;
    if (!track || !d) return;
    if (d.moved) {
      track.releasePointerCapture(e.pointerId);
      delete track.dataset.dragging;
      // Settle on the nearest card.
      const s = step();
      if (s) track.scrollTo({ left: Math.round(track.scrollLeft / s) * s, behavior: 'smooth' });
      // Stop the click that follows a drag from opening the full view.
      justDragged.current = true;
      window.setTimeout(() => {
        justDragged.current = false;
      }, 0);
    }
    drag.current = null;
  };

  if (slides.length === 0) return null;
  const pad = String(slides.length).length < 2 ? 2 : String(slides.length).length;

  return (
    <div className={className} role="region" aria-roledescription="carousel" aria-label={label}>
      <div className={bleed ? 'shell' : ''}>
        <div className="flex items-center justify-between gap-4">
          <p className="font-mono text-xs tabular-nums text-ink-3" aria-live="polite">
            <span className="text-ink">{String(active + 1).padStart(pad, '0')}</span>
            <span aria-hidden="true"> / </span>
            <span className="sr-only"> of </span>
            {String(slides.length).padStart(pad, '0')}
            <span className="ml-3 hidden text-ink-2 sm:inline">{slides[active]?.title}</span>
          </p>
          <div className="flex gap-2">
            <SliderButton label="Previous screenshot" disabled={edges.start} onClick={() => go(-1)}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </SliderButton>
            <SliderButton label="Next screenshot" disabled={edges.end} onClick={() => go(1)}>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </SliderButton>
          </div>
        </div>
      </div>

      <ul
        ref={trackRef}
        aria-label={`${label}, scroll sideways`}
        tabIndex={0}
        onScroll={sync}
        onKeyDown={onKey}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={`slider-track mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-2 sm:gap-5 ${
          bleed ? 'slider-bleed' : ''
        }`}
      >
        {slides.map((slide, i) => (
          <li key={slide.id} className="w-[64vw] max-w-[17.5rem] shrink-0 snap-start sm:w-[15.5rem]">
            <button
              type="button"
              onClick={() => {
                if (!justDragged.current) setOpen(i);
              }}
              className="group block w-full rounded-[1.25rem] text-left focus-visible:outline-offset-[-3px]"
              aria-label={`View larger: ${slide.title}`}
            >
              <span className="block aspect-[9/16] overflow-hidden rounded-[1.25rem] border border-line bg-sunken">
                <OptimizedImage
                  src={slide.safe}
                  alt={slide.alt}
                  width={640}
                  height={1138}
                  widths={[320, 480, 640]}
                  sizes="(max-width: 640px) 64vw, 248px"
                  quality={80}
                  fit="cover"
                  loading={priorityFirst && i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={priorityFirst && i === 0 ? 'high' : undefined}
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className={bleed ? 'shell' : ''}>
        <div className="mt-4 h-px w-full bg-line" aria-hidden="true">
          <div
            className="h-px w-full origin-left bg-ink transition-transform duration-200"
            style={{ transform: `scaleX(${Math.max(0.08, progress)})` }}
          />
        </div>
      </div>

      {open !== null && (
        <Lightbox
          slides={slides}
          index={open}
          onIndex={setOpen}
          onClose={() => setOpen(null)}
          label={label}
        />
      )}
    </div>
  );
}

function SliderButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-ink transition-colors hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function Lightbox({
  slides,
  index,
  onIndex,
  onClose,
  label,
}: {
  slides: (SlideItem & { safe: string })[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement | null>(null);
  const slide = slides[index];

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const move = (dir: -1 | 1) => onIndex((index + dir + slides.length) % slides.length);

  return (
    <dialog
      ref={ref}
      aria-label={`${label}: ${slide.title}`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current?.close();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') move(1);
        if (e.key === 'ArrowLeft') move(-1);
      }}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-[rgb(var(--scrim)/0.86)] backdrop:backdrop-blur-sm"
    >
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-4 sm:p-8">
        <div className="flex w-full max-w-[min(28rem,90vw)] items-center justify-between gap-4 text-on-scrim">
          <p className="min-w-0 text-sm text-on-scrim/80">
            <span className="font-mono text-xs tabular-nums">
              {index + 1} / {slides.length}
            </span>
            <span className="ml-3">{slide.title}</span>
          </p>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-on-scrim/10 transition-colors hover:bg-on-scrim/20"
            aria-label="Close"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <img
          src={slide.safe}
          alt={slide.alt}
          className="max-h-[78dvh] w-auto max-w-[90vw] rounded-[1.25rem] object-contain"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => move(-1)}
            className="grid h-11 w-11 place-items-center rounded-full bg-on-scrim/10 text-on-scrim transition-colors hover:bg-on-scrim/20"
            aria-label="Previous screenshot"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            className="grid h-11 w-11 place-items-center rounded-full bg-on-scrim/10 text-on-scrim transition-colors hover:bg-on-scrim/20"
            aria-label="Next screenshot"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </dialog>
  );
}
