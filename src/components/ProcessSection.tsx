import { useStudioData } from '../context/StudioDataContext';

export function ProcessSection() {
  const { content } = useStudioData();
  const processSteps = content.processSteps;

  return (
    <section
      id="process"
      className="py-20 sm:py-28 border-t border-[#E2E2DC] dark:border-[#232327]"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 space-y-12">
        <div className="mx-auto max-w-3xl text-center space-y-3">
          <p className="font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
            How We Work
          </p>
          <h2 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#111111] dark:text-[#F5F5F2] balance-text">
            Four steps from first call to code handover
          </h2>
        </div>

        {/* Hairline 4-Column Divided Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#E2E2DC] dark:border-[#232327] bg-white dark:bg-[#141417] rounded-[4px] overflow-hidden">
          {processSteps.map((item) => (
            <article
              key={item.id || item.step}
              className="p-7 flex flex-col justify-between gap-8 border-r border-b border-[#E2E2DC] dark:border-[#232327]"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between font-mono text-xs text-[#666660] dark:text-[#8E8E88]">
                  <span>{item.step}</span>
                  <span>{item.duration}</span>
                </div>
                <h3 className="font-display text-xl font-medium text-[#111111] dark:text-[#F5F5F2]">
                  {item.title}
                </h3>
                <p className="text-sm leading-[1.65] text-[#555550] dark:text-[#A0A09A]">
                  {item.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E2E2DC] dark:border-[#232327]">
                <p className="font-mono text-[11px] text-[#666660] dark:text-[#8E8E88]">Output</p>
                <p className="text-xs font-medium text-[#111111] dark:text-[#F5F5F2] mt-1">
                  {item.artifact}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
