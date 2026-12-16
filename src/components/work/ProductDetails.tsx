import { useState } from 'react';
import { GITAVERSE_SPEC_TABS, GITAVERSE_VERSE_SAMPLE, VOFFICE_SPEC_TABS } from '../../data/virekData';

type Layer = 'sanskrit' | 'transliteration' | 'hindi' | 'english';
const LAYERS: Layer[] = ['sanskrit', 'transliteration', 'hindi', 'english'];

/** Try-it-here version of the GitaVerse reader: layers on and off, tap a word for its meaning. */
export function VerseDemo() {
  const verse = GITAVERSE_VERSE_SAMPLE;
  const [layers, setLayers] = useState<Record<Layer, boolean>>({
    sanskrit: true,
    transliteration: true,
    hindi: true,
    english: true,
  });
  const [wordId, setWordId] = useState<string>(verse.sanskritWords[0].id);
  const word = verse.sanskritWords.find((w) => w.id === wordId) ?? verse.sanskritWords[0];

  return (
    <div className="overflow-hidden rounded-[1.1rem] border border-line bg-raised">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4 sm:px-8">
        <p className="text-[0.8125rem] text-ink-3">{verse.reference}</p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Reading layers">
          {LAYERS.map((layer) => (
            <button
              key={layer}
              type="button"
              aria-pressed={layers[layer]}
              onClick={() => setLayers((prev) => ({ ...prev, [layer]: !prev[layer] }))}
              className={`min-h-11 rounded-full border px-4 text-sm capitalize transition-colors ${
                layers[layer] ? 'border-ink bg-ink text-paper' : 'border-line text-ink-3 hover:border-line-strong'
              }`}
            >
              {layer}
            </button>
          ))}
        </div>
      </div>
      <div className="grid lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6 p-6 sm:p-8">
          {layers.sanskrit && (
            <div className="flex flex-wrap gap-2" aria-label="Tap a Sanskrit word">
              {verse.sanskritWords.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === word.id}
                  onClick={() => setWordId(item.id)}
                  className={`min-h-11 rounded-lg border px-3 py-1 text-lg transition-colors ${
                    item.id === word.id
                      ? 'border-accent bg-accent-soft text-ink'
                      : 'border-line text-ink hover:border-line-strong'
                  }`}
                >
                  {item.word}
                </button>
              ))}
            </div>
          )}
          {layers.transliteration && (
            <p className="text-xl leading-snug text-ink-2">{verse.transliteration}</p>
          )}
          {layers.hindi && <p className="text-lg leading-relaxed text-ink">{verse.hindi}</p>}
          {layers.english && <p className="text-base leading-relaxed text-ink-2">{verse.english}</p>}
          {!Object.values(layers).some(Boolean) && (
            <p className="text-sm text-ink-3">Turn on a layer to read the verse.</p>
          )}
        </div>
        <div className="flex flex-col justify-between gap-6 border-t border-line bg-sunken p-6 sm:p-8 lg:border-l lg:border-t-0" aria-live="polite">
          <p className="meta-label">Word meaning</p>
          <p className="text-[3rem] leading-none text-ink">{word.word}</p>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-t border-line pt-3">
              <dt className="text-ink-3">English</dt>
              <dd className="text-right text-ink">{word.en}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-line pt-3">
              <dt className="text-ink-3">Hindi</dt>
              <dd className="text-right text-ink">{word.hi}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}

type SpecTab = { id: string; label: string; title: string; items: readonly string[]; codeSnippet?: string };

/** True when a product has spec tabs to show. */
export function hasSpecTabs(productId: string) {
  return productId === 'voffice' || productId === 'gitaverse';
}

export function SpecTabs({ productId, exclude = [] }: { productId: string; exclude?: readonly string[] }) {
  const source: readonly SpecTab[] =
    productId === 'voffice' ? VOFFICE_SPEC_TABS : productId === 'gitaverse' ? GITAVERSE_SPEC_TABS : [];
  const hidden = new Set(['screens', 'reader', ...exclude]);
  const tabs = source.filter((t) => !hidden.has(t.id));
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? '');
  if (tabs.length === 0) return null;
  const active = tabs.find((t) => t.id === activeId) ?? tabs[0];

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div role="tablist" aria-label="Product details" className="flex gap-2 overflow-x-auto lg:col-span-4 lg:flex-col">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`spec-tab-${tab.id}`}
            aria-selected={tab.id === active.id}
            aria-controls={`spec-panel-${tab.id}`}
            onClick={() => setActiveId(tab.id)}
            className={`min-h-11 shrink-0 rounded-full border px-4 py-2.5 text-left text-sm transition-colors lg:rounded-[1.1rem] lg:px-5 lg:py-4 ${
              tab.id === active.id ? 'border-ink bg-ink text-paper' : 'border-line bg-raised text-ink hover:border-line-strong'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`spec-panel-${active.id}`}
        aria-labelledby={`spec-tab-${active.id}`}
        className="space-y-6 rounded-[1.1rem] border border-line bg-raised p-7 sm:p-9 lg:col-span-8"
      >
        <p key={active.id} className="display-md text-ink [animation:fade-in_0.5s_var(--ease-out-quint)]">
          {active.title}
        </p>
        <ul className="divide-y divide-line border-y border-line">
          {active.items.map((item) => (
            <li key={item} className="py-3.5 text-[0.9375rem] leading-relaxed text-ink-2">
              {item}
            </li>
          ))}
        </ul>
        {active.codeSnippet && (
          <pre className="overflow-x-auto rounded-xl bg-ink p-5 font-mono text-xs leading-relaxed text-paper/85">
            <code>{active.codeSnippet}</code>
          </pre>
        )}
      </div>
    </div>
  );
}
