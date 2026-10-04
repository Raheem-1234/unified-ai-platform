import { Box, Layers, SlidersHorizontal, Lock, type LucideIcon } from 'lucide-react';
import { LANDING_FEATURE_STRIP } from '@/lib/constants';
import { cn } from '@/lib/utils';

const ICONS: Record<string, LucideIcon> = {
  Box,
  Layers,
  SlidersHorizontal,
  Lock,
};

interface FeatureStripProps {
  compact?: boolean;
}

/**
 * Four equal columns inside page-shell.
 * Horizontal rules stay within the content frame (no full-bleed trail).
 * Vertical dividers are inset hairlines centered between columns.
 */
export function FeatureStrip({ compact = false }: FeatureStripProps) {
  return (
    <section id="capabilities" className="relative bg-[#050606]" aria-label="Platform capabilities">
      <div className="page-shell">
        <div className="border-t border-b border-white/[0.07]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {LANDING_FEATURE_STRIP.map((feature, i) => {
              const Icon = ICONS[feature.icon] ?? Box;

              return (
                <article
                  key={feature.title}
                  className={cn(
                    'relative',
                    compact ? 'py-5 lg:py-[22px]' : 'py-10',
                    'px-0 sm:px-7 lg:px-8',
                    i > 0 && 'border-t border-white/[0.06] sm:border-t-0',
                  )}
                >
                  {/* sm 2×2 vertical divider */}
                  {i % 2 === 1 && (
                    <span
                      className="pointer-events-none absolute left-0 top-[16%] bottom-[16%] w-px bg-white/[0.08] hidden sm:block lg:hidden"
                      aria-hidden
                    />
                  )}
                  {/* lg 1×4 vertical divider */}
                  {i > 0 && (
                    <span
                      className="pointer-events-none absolute left-0 top-[16%] bottom-[16%] w-px bg-white/[0.08] hidden lg:block"
                      aria-hidden
                    />
                  )}

                  <Icon
                    className="w-4 h-4 text-[#F4F4F5]/85 mb-3"
                    strokeWidth={1.5}
                    aria-hidden
                  />
                  <h3 className="text-[14.5px] font-medium text-[#F4F4F5] tracking-tight mb-1.5">
                    {feature.title}
                  </h3>
                  <p className="text-[12.5px] text-[#A1A5AC] leading-[1.45] max-w-[240px]">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
