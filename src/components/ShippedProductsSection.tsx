import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, ChevronDown, ChevronUp, Smartphone, Globe } from 'lucide-react';
import { useStudioData } from '../context/StudioDataContext';
import {
  GITAVERSE_SPEC_TABS,
  GITAVERSE_VERSE_SAMPLE,
  VOFFICE_SPEC_TABS,
} from '../data/virekData';
import { toSafeDisplayImageUrl, toSafeExternalHttpUrl } from '../utils/securityValidation';
import { OptimizedImage } from './OptimizedImage';

export function ShippedProductsSection() {
  const { content } = useStudioData();
  const projects = content.projects;
  const [vofficeOpen, setVofficeOpen] = useState(false);
  const [activeVofficeTab, setActiveVofficeTab] = useState<(typeof VOFFICE_SPEC_TABS)[number]['id']>('editors');

  const [gitaverseOpen, setGitaverseOpen] = useState(false);
  const [activeGitaverseTab, setActiveGitaverseTab] =
    useState<(typeof GITAVERSE_SPEC_TABS)[number]['id']>('reader');
  const [gitaLayers, setGitaLayers] = useState({
    sanskrit: true,
    transliteration: true,
    hindi: true,
    english: true,
  });
  const [gitaMeaningLang, setGitaMeaningLang] = useState<'en' | 'hi' | 'both'>('both');
  const [selectedWordId, setSelectedWordId] = useState<string>(
    GITAVERSE_VERSE_SAMPLE.sanskritWords[0].id
  );

  if (projects.length === 0) return null;

  const currentSpec = VOFFICE_SPEC_TABS.find((t) => t.id === activeVofficeTab) ?? VOFFICE_SPEC_TABS[0];
  const currentGitaSpec =
    GITAVERSE_SPEC_TABS.find((t) => t.id === activeGitaverseTab) ?? GITAVERSE_SPEC_TABS[0];
  const selectedWord =
    GITAVERSE_VERSE_SAMPLE.sanskritWords.find((w) => w.id === selectedWordId) ??
    GITAVERSE_VERSE_SAMPLE.sanskritWords[0];

  const leadProduct = projects.find((p) => p.isFeatured) ?? projects[0];
  const secondaryProducts = projects.filter((p) => p.id !== leadProduct.id);

  const toggleGitaLayer = (key: keyof typeof gitaLayers) => {
    setGitaLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const leadImageUrl = toSafeDisplayImageUrl(leadProduct.image);
  const leadUrl = toSafeExternalHttpUrl(leadProduct.url);

  const renderSpecDrawer = (product: (typeof projects)[number]) => {
    if (product.id === 'voffice' && vofficeOpen) {
      return (
        <div className="border-t border-[#E2E2DC] dark:border-[#232327] bg-[#F7F7F5] dark:bg-[#0D0D0F] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E2DC] dark:border-[#232327] pb-4">
            <div>
              <h4 className="font-display text-lg font-medium text-[#111111] dark:text-[#F5F5F2]">
                Voffice Technical Specification
              </h4>
              <p className="text-xs text-[#666660] dark:text-[#8E8E88] mt-1">
                Free · Android 10+ · Version 2.3.0 · Apache-2.0 · Kotlin, Jetpack Compose, and Rust core
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Voffice technical details"
              className="flex flex-wrap items-center gap-1 p-1 max-w-full rounded-[4px] bg-[#E8E8E3] dark:bg-[#1A1A1E]"
            >
              {VOFFICE_SPEC_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeVofficeTab === tab.id}
                  onClick={() => setActiveVofficeTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-[3px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeVofficeTab === tab.id
                      ? 'bg-[#111111] text-[#F7F7F5] dark:bg-[#F5F5F2] dark:text-[#0D0D0F]'
                      : 'text-[#555550] dark:text-[#A0A09A] hover:text-[#111111] dark:hover:text-[#F5F5F2]'
                  }`}
                >
                  {tab.id === 'screens' ? `Screenshots (${product.screenshots.length})` : tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <p className="font-medium text-sm sm:text-base text-[#111111] dark:text-[#F5F5F2]">
              {currentSpec.title}
            </p>

            {activeVofficeTab === 'screens' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {product.screenshots.map((screen) => (
                  <figure
                    key={screen.id}
                    className="rounded-[4px] border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] overflow-hidden"
                  >
                    <div className="aspect-[9/16] w-full bg-[#EFECE5] dark:bg-[#18181B]">
                      <OptimizedImage
                        src={screen.src}
                        alt={screen.alt}
                        width={480}
                        widths={[320, 640]}
                        sizes="(max-width: 640px) 50vw, 25vw"
                        fit="scale-down"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <figcaption className="px-2.5 py-2 text-[11px] font-medium text-[#333330] dark:text-[#D4D4CE] text-center">
                      {screen.title}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}

            {'codeSnippet' in currentSpec && currentSpec.codeSnippet && (
              <pre className="p-4 rounded-[4px] border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] font-mono text-xs overflow-x-auto text-[#111111] dark:text-[#D4D4CE]">
                {currentSpec.codeSnippet}
              </pre>
            )}

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {currentSpec.items.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-2.5 text-sm text-[#333330] dark:text-[#D4D4CE]"
                >
                  <Check className="w-4 h-4 mt-0.5 text-[#111111] dark:text-[#F5F5F2] shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    if (product.id === 'gitaverse' && gitaverseOpen) {
      return (
        <div className="border-t border-[#E2E2DC] dark:border-[#232327] bg-[#F7F7F5] dark:bg-[#0D0D0F] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E2DC] dark:border-[#232327] pb-4">
            <div>
              <h4 className="font-display text-lg font-medium text-[#111111] dark:text-[#F5F5F2]">
                GitaVerse Specification
              </h4>
              <p className="text-xs text-[#666660] dark:text-[#8E8E88] mt-1">
                Free · Android 8.0+ · Version 2.0.1 · 18 chapters, 700 verses · GPL v3+
              </p>
            </div>

            <div
              role="tablist"
              aria-label="GitaVerse technical details"
              className="flex flex-wrap items-center gap-1 p-1 max-w-full rounded-[4px] bg-[#E8E8E3] dark:bg-[#1A1A1E]"
            >
              {GITAVERSE_SPEC_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeGitaverseTab === tab.id}
                  onClick={() => setActiveGitaverseTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-[3px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeGitaverseTab === tab.id
                      ? 'bg-[#111111] text-[#F7F7F5] dark:bg-[#F5F5F2] dark:text-[#0D0D0F]'
                      : 'text-[#555550] dark:text-[#A0A09A] hover:text-[#111111] dark:hover:text-[#F5F5F2]'
                  }`}
                >
                  {tab.id === 'screens' ? `Screenshots (${product.screenshots.length})` : tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <p className="font-medium text-sm sm:text-base text-[#111111] dark:text-[#F5F5F2]">
              {currentGitaSpec.title}
            </p>

            {activeGitaverseTab === 'reader' && (
              <div className="rounded-[4px] border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E2DC] dark:border-[#232327] pb-3">
                  <span className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
                    Interactive Preview · {GITAVERSE_VERSE_SAMPLE.reference}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['sanskrit', 'transliteration', 'hindi', 'english'] as const).map(
                      (layerKey) => (
                        <button
                          key={layerKey}
                          type="button"
                          aria-pressed={gitaLayers[layerKey]}
                          onClick={() => toggleGitaLayer(layerKey)}
                          className={`px-2.5 py-1 text-[11px] font-medium rounded-[3px] border transition-colors cursor-pointer capitalize ${
                            gitaLayers[layerKey]
                              ? 'border-[#111111] bg-[#111111] text-[#F7F7F5] dark:border-[#F5F5F2] dark:bg-[#F5F5F2] dark:text-[#0D0D0F]'
                              : 'border-[#D4D4CE] dark:border-[#2E2E33] text-[#666660] dark:text-[#8E8E88]'
                          }`}
                        >
                          {layerKey}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  {gitaLayers.sanskrit && (
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-mono text-[#666660] dark:text-[#8E8E88]">
                        Tap a Sanskrit word to inspect its meaning:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {GITAVERSE_VERSE_SAMPLE.sanskritWords.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedWordId(item.id)}
                            aria-pressed={selectedWord.id === item.id}
                            className={`px-2.5 py-1 text-sm rounded-[3px] border transition-colors cursor-pointer ${
                              selectedWord.id === item.id
                                ? 'border-[#111111] bg-[#EFEFEA] text-[#111111] dark:border-[#F5F5F2] dark:bg-[#232329] dark:text-[#F5F5F2] font-medium'
                                : 'border-[#E2E2DC] dark:border-[#27272C] text-[#222220] dark:text-[#D4D4CE] hover:border-[#8E8E88]'
                            }`}
                          >
                            {item.word}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {gitaLayers.transliteration && (
                    <p className="text-xs sm:text-sm italic text-[#555550] dark:text-[#A0A09A]">
                      {GITAVERSE_VERSE_SAMPLE.transliteration}
                    </p>
                  )}

                  {gitaLayers.hindi && (
                    <p className="text-sm text-[#222220] dark:text-[#D4D4CE]">
                      {GITAVERSE_VERSE_SAMPLE.hindi}
                    </p>
                  )}

                  {gitaLayers.english && (
                    <p className="text-sm leading-relaxed text-[#333330] dark:text-[#C8C8C2]">
                      {GITAVERSE_VERSE_SAMPLE.english}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-[#E2E2DC] dark:border-[#232327] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <span className="font-medium text-[#111111] dark:text-[#F5F5F2]">
                      {selectedWord.word}
                    </span>
                    <span className="text-[#555550] dark:text-[#A0A09A]">
                      {' - '}
                      {gitaMeaningLang === 'en' && selectedWord.en}
                      {gitaMeaningLang === 'hi' && selectedWord.hi}
                      {gitaMeaningLang === 'both' &&
                        `${selectedWord.en} · ${selectedWord.hi}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: 'en', label: 'English' },
                        { id: 'hi', label: 'हिन्दी' },
                        { id: 'both', label: 'Both' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setGitaMeaningLang(opt.id)}
                        className={`px-2 py-1 text-[11px] rounded-[3px] cursor-pointer ${
                          gitaMeaningLang === opt.id
                            ? 'bg-[#111111] text-[#F7F7F5] dark:bg-[#F5F5F2] dark:text-[#0D0D0F]'
                            : 'text-[#666660] dark:text-[#8E8E88] hover:text-[#111111] dark:hover:text-[#F5F5F2]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeGitaverseTab === 'screens' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {product.screenshots.map((screen) => (
                  <figure
                    key={screen.id}
                    className="rounded-[4px] border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] overflow-hidden"
                  >
                    <div className="aspect-[9/16] w-full bg-[#101A3B]">
                      <OptimizedImage
                        src={screen.src}
                        alt={screen.alt}
                        width={480}
                        widths={[320, 640]}
                        sizes="(max-width: 640px) 50vw, 25vw"
                        fit="scale-down"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <figcaption className="px-2.5 py-2 text-[11px] font-medium text-[#333330] dark:text-[#D4D4CE] text-center">
                      {screen.title}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}

            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {currentGitaSpec.items.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-2.5 text-sm text-[#333330] dark:text-[#D4D4CE]"
                >
                  <Check className="w-4 h-4 mt-0.5 text-[#111111] dark:text-[#F5F5F2] shrink-0" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            {activeGitaverseTab === 'source' && (
              <div className="pt-2">
                <a
                  href="https://github.com/vishesh0x/gitaverse"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] underline underline-offset-4"
                >
                  View GPL v3+ Source on GitHub
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      );
    }

    return null;
  };

  const renderSpecToggle = (productId: string) => {
    if (productId === 'voffice') {
      return (
        <button
          type="button"
          onClick={() => setVofficeOpen((prev) => !prev)}
          aria-expanded={vofficeOpen}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
        >
          {vofficeOpen ? 'Hide Specs' : 'Open Specs'}
          {vofficeOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      );
    }
    if (productId === 'gitaverse') {
      return (
        <button
          type="button"
          onClick={() => setGitaverseOpen((prev) => !prev)}
          aria-expanded={gitaverseOpen}
          className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
        >
          {gitaverseOpen ? 'Hide Specs' : 'Open Specs'}
          {gitaverseOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      );
    }
    return null;
  };

  return (
    <section
      id="work"
      className="py-20 sm:py-28 border-t border-[#E2E2DC] dark:border-[#232327]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-14">
        <div className="mx-auto max-w-3xl text-center space-y-3">
          <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
            Shipped Software
          </p>
          <h2 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#111111] dark:text-[#F5F5F2] balance-text">
            Software platforms and apps we operate directly
          </h2>
          <p className="text-sm text-[#555550] dark:text-[#A0A09A]">
            Open any product link to inspect our live software.
          </p>
        </div>

        {/* Lead Exhibition Spread */}
        <article className="border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div
              className={`lg:col-span-7 border-b lg:border-b-0 lg:border-r border-[#E2E2DC] dark:border-[#232327] ${
                leadProduct.id === 'voffice'
                  ? 'bg-[#F7F5F0] p-4 sm:p-6'
                  : leadProduct.id === 'gitaverse'
                  ? 'bg-[linear-gradient(180deg,#2B5CDD_0%,#ABC6FF_100%)] p-4 sm:p-6'
                  : 'bg-white dark:bg-[#18181B]'
              }`}
            >
              <OptimizedImage
                src={leadImageUrl}
                alt={leadProduct.imageAlt}
                width={960}
                widths={[480, 960]}
                sizes="(max-width: 1024px) 100vw, 58vw"
                fit={leadProduct.id === 'voffice' || leadProduct.id === 'gitaverse' ? 'scale-down' : 'cover'}
                className={`w-full h-72 sm:h-96 lg:h-[460px] ${
                  leadProduct.id === 'voffice' || leadProduct.id === 'gitaverse'
                    ? 'object-contain'
                    : 'object-cover object-top'
                }`}
                fallback={
                  <div className="w-full h-72 sm:h-96 lg:h-full flex flex-col items-center justify-center gap-2 text-[#666660]">
                    <Smartphone className="w-7 h-7" />
                    <span className="font-mono text-xs">{leadProduct.name}</span>
                  </div>
                }
              />
            </div>

            <div className="lg:col-span-5 min-w-0 p-6 sm:p-10 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#666660] dark:text-[#8E8E88]">
                  <span>{leadProduct.category}</span>
                </div>

                <h3 className="font-display text-3xl font-medium tracking-[-0.025em] text-[#111111] dark:text-[#F5F5F2]">
                  {leadProduct.name}
                </h3>

                <p className="text-base font-medium text-[#111111] dark:text-[#F5F5F2]">
                  {leadProduct.headline}
                </p>

                <p className="text-sm leading-[1.65] text-[#555550] dark:text-[#A0A09A]">
                  {leadProduct.summary}
                </p>

                <ul className="space-y-2.5 pt-4 border-t border-[#E2E2DC] dark:border-[#232327]">
                  {leadProduct.highlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed text-[#333330] dark:text-[#D4D4CE]"
                    >
                      <Check className="w-3.5 h-3.5 mt-0.5 text-[#111111] dark:text-[#F5F5F2] shrink-0" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-[#E2E2DC] dark:border-[#232327] flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#666660] dark:text-[#8E8E88] min-w-0">
                  {leadProduct.availability}
                </span>
                <div className="flex items-center gap-4 shrink-0">
                  {renderSpecToggle(leadProduct.id)}
                  <Link to={`/work/${leadProduct.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] hover:underline underline-offset-4 whitespace-nowrap">Case study <ArrowUpRight className="w-3.5 h-3.5" /></Link>
                  <a
                    href={leadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] hover:underline underline-offset-4 whitespace-nowrap"
                  >
                    Open Site
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {renderSpecDrawer(leadProduct)}
        </article>

        {/* Secondary Spread */}
        {secondaryProducts.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {secondaryProducts.map((product) => {
              const isWeb = product.category.toLowerCase().includes('web');
              const isGitaverse = product.id === 'gitaverse';
              const isExpanded =
                (product.id === 'gitaverse' && gitaverseOpen) ||
                (product.id === 'voffice' && vofficeOpen);
              const safeImg = toSafeDisplayImageUrl(product.image);
              const safeHref = toSafeExternalHttpUrl(product.url);
              return (
                <article
                  key={product.id}
                  className={`border border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] overflow-hidden flex flex-col justify-between ${
                    isExpanded ? 'lg:col-span-2' : ''
                  }`}
                >
                  <div>
                    <div
                      className={`w-full overflow-hidden border-b border-[#E2E2DC] dark:border-[#232327] ${
                        isGitaverse
                          ? 'bg-[linear-gradient(180deg,#2B5CDD_0%,#ABC6FF_100%)] p-2.5'
                          : product.id === 'voffice'
                          ? 'bg-[#F7F5F0] p-2.5'
                          : 'bg-white dark:bg-[#18181B]'
                      } ${
                        isExpanded
                          ? 'aspect-[16/10] sm:aspect-[21/9] sm:max-h-80'
                          : 'aspect-[16/10]'
                      }`}
                    >
                      <OptimizedImage
                        src={safeImg}
                        alt={product.imageAlt}
                        width={800}
                        widths={[400, 800]}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        fit={isGitaverse || product.id === 'voffice' ? 'scale-down' : 'cover'}
                        className={`w-full h-full ${
                          isGitaverse || product.id === 'voffice'
                            ? 'object-contain'
                            : 'object-cover object-top'
                        }`}
                        fallback={
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#666660]">
                            {isWeb ? <Globe className="w-7 h-7" /> : <Smartphone className="w-7 h-7" />}
                            <span className="font-mono text-xs">{product.name}</span>
                          </div>
                        }
                      />
                    </div>

                    <div className="p-6 sm:p-7 space-y-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#666660] dark:text-[#8E8E88]">
                        <span>{product.category}</span>
                      </div>

                      <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#111111] dark:text-[#F5F5F2]">
                        {product.name}
                      </h3>

                      <p className="text-sm font-medium text-[#111111] dark:text-[#F5F5F2]">
                        {product.headline}
                      </p>

                      <p className="text-sm leading-[1.65] text-[#555550] dark:text-[#A0A09A]">
                        {product.summary}
                      </p>

                      <ul className="space-y-2 pt-3 border-t border-[#E2E2DC] dark:border-[#232327]">
                        {product.highlights.map((point) => (
                          <li
                            key={point}
                            className="flex items-start gap-2 text-xs sm:text-[13px] leading-relaxed text-[#333330] dark:text-[#D4D4CE]"
                          >
                            <Check className="w-3.5 h-3.5 mt-0.5 text-[#111111] dark:text-[#F5F5F2] shrink-0" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {renderSpecDrawer(product)}

                  <div className="px-6 sm:px-7 py-4 border-t border-[#E2E2DC] dark:border-[#232327] flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#666660] dark:text-[#8E8E88] min-w-0">
                      {product.availability}
                    </span>
                    <div className="flex items-center gap-4 shrink-0">
                      {renderSpecToggle(product.id)}
                      <Link to={`/work/${product.id}`} className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] hover:underline underline-offset-4 whitespace-nowrap shrink-0">Case study <ArrowUpRight className="w-3.5 h-3.5" /></Link>
                      <a
                        href={safeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] dark:text-[#F5F5F2] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                      >
                        Open Site
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
