import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui';
import { Navbar } from '@/components/navigation/Navbar';
import { Hero } from '@/components/landing/Hero';
import { EcosystemStrip } from '@/components/landing/EcosystemStrip';
import { MOCK_MODELS } from '@/mocks/data';
import { MANAGED_TIERS } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils';

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' as const, amount: 0.2 as const },
  transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const },
};

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#050606] text-[#F4F4F5]">
      <Navbar />
      <Hero />
      <EcosystemStrip />

      {/* ============ MODEL ECOSYSTEM ============ */}
      <section id="models" className="pt-[88px] pb-[120px]">
        <div className="page-shell">
          {/* Centered as one unit — fixes the split left/right annotation */}
          <motion.div {...reveal} className="text-center mx-auto max-w-[760px] mb-14">
            <h2 className="section-heading mb-5">Choose the right model</h2>
            <p className="section-sub mx-auto">
              Browse models across tasks, compare capabilities, and check hardware
              compatibility — all in one place.
            </p>
          </motion.div>

          <motion.div
            {...reveal}
            transition={{ ...reveal.transition, delay: 0.05 }}
            className="rounded-[22px] border border-white/[0.08] bg-[rgba(16,17,19,0.55)] overflow-hidden"
          >
            <div className="hidden sm:grid grid-cols-[1fr_100px_100px_120px] gap-4 px-7 py-3.5 border-b border-white/[0.06] bg-white/[0.015] text-[11px] font-medium text-[#70747C] uppercase tracking-wider">
              <span>Model</span>
              <span>Task</span>
              <span>Size</span>
              <span>Runtime</span>
            </div>
            {MOCK_MODELS.map((model) => (
              <div
                key={model.id}
                className="grid sm:grid-cols-[1fr_100px_100px_120px] gap-2 sm:gap-4 px-7 py-4 border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors duration-200"
              >
                <div>
                  <span className="text-[14px] font-medium text-[#F4F4F5]">{model.name}</span>
                  <p className="text-[12px] text-[#70747C] mt-0.5">{model.shortDescription}</p>
                </div>
                <span className="text-[13px] text-[#A1A5AC] capitalize self-center">{model.task}</span>
                <span className="text-[13px] text-[#A1A5AC] self-center">{model.parameterSize}</span>
                <div className="flex gap-1.5 self-center">
                  {model.supportedRuntimes.map((r) => (
                    <span
                      key={r}
                      className="px-1.5 py-0.5 rounded-[6px] text-[10px] bg-white/[0.04] text-[#70747C] capitalize"
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ============ COMPUTE TIERS ============ */}
      <div className="section-rule" aria-hidden>
        <div className="section-rule-line" />
      </div>
      <section id="pricing" className="pt-[100px] pb-[120px]">
        <div className="page-shell">
          <motion.div {...reveal} className="text-center mx-auto max-w-[760px] mb-14">
            <h2 className="section-heading mb-5">Premium compute</h2>
            <p className="section-sub mx-auto">
              Choose the right GPU tier for your workload. Scale up when you need power,
              scale down to save.
            </p>
          </motion.div>

          <motion.div
            {...reveal}
            transition={{ ...reveal.transition, delay: 0.05 }}
            className="grid sm:grid-cols-3 gap-6"
          >
            {MANAGED_TIERS.map((tier) => (
              <div key={tier.value} className="premium-card flex flex-col p-8 min-h-[190px]">
                <h3 className="text-[17px] font-medium text-[#F4F4F5] tracking-tight mb-1.5">
                  {tier.label}
                </h3>
                <p className="text-[13px] text-[#70747C] mb-10">
                  {tier.gpu} · {tier.vram}
                </p>
                <div className="mt-auto">
                  <span className="text-[26px] font-semibold text-[#F4F4F5] tracking-tight">
                    {formatCurrency(tier.pricePerHour)}
                  </span>
                  <span className="text-[13px] text-[#70747C] ml-1.5">/ hour</span>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ============ FINAL CTA ============ */}
      <div className="section-rule" aria-hidden>
        <div className="section-rule-line" />
      </div>
      <section id="company" className="pt-[100px] pb-[120px]">
        <div className="page-shell text-center">
          <motion.div {...reveal}>
            <h2 className="section-heading mb-5">Ready to create?</h2>
            <p className="section-sub mx-auto mb-10 max-w-md">
              Choose the intelligence. Choose where it runs. Create.
            </p>
            <Link to="/auth/signup">
              <Button
                size="lg"
                className="group h-12 px-8 rounded-full text-[14px] transition-all duration-200 hover:-translate-y-px shadow-[0_0_28px_rgba(255,255,255,0.08)]"
              >
                Get started
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <div className="section-rule" aria-hidden>
        <div className="section-rule-line" />
      </div>
      <footer className="py-10">
        <div className="page-shell flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="relative w-[14px] h-[14px] flex items-center justify-center" aria-hidden>
              <span className="absolute inset-0 rounded-full border border-white/60" />
              <span className="w-[4px] h-[4px] rounded-full bg-white/60" />
            </span>
            <span className="text-[12px] tracking-[0.12em] uppercase text-[#70747C]">NEXORA AI</span>
          </div>
          <div className="flex gap-6 text-[12px] text-[#70747C]">
            <a href="#" className="hover:text-[#A1A5AC] transition-opacity duration-200">Privacy</a>
            <a href="#" className="hover:text-[#A1A5AC] transition-opacity duration-200">Terms</a>
            <a href="#" className="hover:text-[#A1A5AC] transition-opacity duration-200">Documentation</a>
            <a href="#" className="hover:text-[#A1A5AC] transition-opacity duration-200">Status</a>
          </div>
          <p className="text-[11px] text-[#44484F]">
            © {new Date().getFullYear()} NEXORA AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
