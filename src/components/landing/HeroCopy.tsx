import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/**
 * Left-column hero copy — all elements share one left alignment axis.
 *
 * Headline structure guaranteed:
 *   Build with
 *   intelligence.
 *   Run anywhere.
 *
 * "Run anywhere." uses &nbsp; + whitespace-nowrap so it NEVER wraps.
 */
export function HeroCopy() {
  return (
    <div className="w-full max-w-[660px]">
      {/* Eyebrow — same left edge as headline */}
      <p
        className="text-[11px] font-medium uppercase text-[#737780]"
        style={{ letterSpacing: '0.2em', marginBottom: 24 }}
      >
        The Unified AI Platform
      </p>

      {/* Headline — 3 explicit lines, each block-level */}
      <h1
        className="font-semibold tracking-[-0.045em]"
        style={{
          fontSize: 'clamp(2.75rem, 5.1vw, 5.25rem)',
          lineHeight: 0.95,
          fontWeight: 600,
          marginBottom: 22,
        }}
      >
        <span className="block whitespace-nowrap text-[#F5F5F5]">
          Build with
        </span>
        <span className="block whitespace-nowrap text-[#F5F5F5]">
          intelligence.
        </span>
        <span className="block whitespace-nowrap text-[#969BA3]">
          Run&nbsp;anywhere.
        </span>
      </h1>

      {/* Description — same left edge, tight to headline */}
      <p
        className="text-[16px] sm:text-[17px] text-[#969AA2] leading-[1.45] max-w-[460px]"
        style={{ marginBottom: 30 }}
      >
        Select a model. Choose your compute.
        <br />
        Create without infrastructure.
      </p>

      {/* Buttons — same left edge, same baseline */}
      <div className="flex flex-nowrap items-center gap-[15px]">
        <Link
          to="/auth/signup"
          className="group inline-flex items-center justify-center gap-2 h-[52px] w-[216px] shrink-0 rounded-[13px] bg-[#F4F4F5] text-[#080909] text-[14px] font-medium transition-all duration-200 hover:bg-white hover:-translate-y-px hover:shadow-[0_4px_20px_rgba(255,255,255,0.12)]"
        >
          Start Creating
          <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </Link>
        <a
          href="#models"
          className="inline-flex items-center justify-center h-[52px] w-[200px] shrink-0 rounded-[13px] border border-white/[0.14] bg-transparent text-[#F5F5F5] text-[14px] font-medium transition-all duration-200 hover:bg-white/[0.04] hover:border-white/[0.22] hover:-translate-y-px"
        >
          Explore Models
        </a>
      </div>
    </div>
  );
}
