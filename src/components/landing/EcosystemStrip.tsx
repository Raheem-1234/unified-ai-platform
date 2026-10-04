import type { ReactNode } from 'react';
import { LANDING_ECOSYSTEM } from '@/lib/constants';

/** Minimal brand marks — muted geometric glyphs + wordmarks */
const MARKS: Record<string, ReactNode> = {
  Vercel: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M7 1.5L13 12.5H1L7 1.5Z" fill="currentColor" />
    </svg>
  ),
  'Hugging Face': (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
      <circle cx="7.5" cy="7.5" r="6.25" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="5.2" cy="6.6" r="0.9" fill="currentColor" />
      <circle cx="9.8" cy="6.6" r="0.9" fill="currentColor" />
      <path
        d="M5.2 9.4c.7.9 1.6 1.35 2.3 1.35s1.6-.45 2.3-1.35"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  ),
  Replicate: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M3 3h5.5a2.5 2.5 0 010 5H6.5v3H3V3zm3.5 2.2v1.6H8.5a.8.8 0 000-1.6H6.5z"
        fill="currentColor"
      />
    </svg>
  ),
  Cloudflare: (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="none" aria-hidden>
      <path
        d="M11.2 8.6c.2-.65.1-1.25-.35-1.7-.4-.4-.95-.55-1.55-.45l-6.3.9c-.15-.55.05-1.15.5-1.5.45-.35 1.05-.4 1.55-.15l.25.15.35-.7-.3-.2C4.5 4.4 3.5 4.5 2.8 5.15c-.75.7-1 1.8-.55 2.75.1.2.2.35.35.5H11c.05 0 .1 0 .15-.05.35-.1.6-.4.7-.75h-.65z"
        fill="currentColor"
      />
      <path
        d="M13.6 7.55c-.05-.15-.1-.25-.2-.35-.5-.55-1.25-.5-1.55-.45l-.15.05c.15.35.15.75.05 1.1-.05.15-.1.3-.2.4h2.05c.3 0 .55-.2.55-.5 0-.1 0-.15-.05-.25h-.5z"
        fill="currentColor"
      />
    </svg>
  ),
  Supabase: (
    <svg width="13" height="14" viewBox="0 0 13 14" fill="none" aria-hidden>
      <path d="M7.2 1L1 8.4h5.2L5.8 13 12 5.6H6.8L7.2 1z" fill="currentColor" />
    </svg>
  ),
  Sentry: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M8.6 2.2L12.5 9a2.2 2.2 0 01-1.9 3.3H3.4A2.2 2.2 0 011.5 9l1.8-3.15L5 7.6 3.7 9.8c-.1.2 0 .4.2.5h6.6c.2 0 .35-.2.25-.4L7.4 3.55c-.1-.15 0-.35.2-.35h.15c.3 0 .55.15.7.4l.15.25z"
        fill="currentColor"
      />
    </svg>
  ),
};

/**
 * Partner strip — marks + labels centered in the same page-shell frame
 * so the bottom rule aligns with the feature strip above.
 */
export function EcosystemStrip() {
  return (
    <section className="bg-[#050606]" aria-label="Ecosystem integrations">
      <div className="page-shell">
        <div className="py-9 flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-12 lg:gap-16 border-b border-white/[0.07]">
          <p className="shrink-0 text-[10px] font-medium tracking-[0.22em] uppercase text-[#70747C]">
            Trusted by creators
          </p>
          <ul className="flex flex-wrap items-center gap-x-9 gap-y-4 sm:gap-x-11 list-none m-0 p-0">
            {LANDING_ECOSYSTEM.map((name) => (
              <li key={name}>
                <span className="inline-flex items-center gap-2 text-[13px] font-medium tracking-tight text-white/25 select-none transition-colors duration-200 hover:text-white/45">
                  <span className="opacity-80">{MARKS[name]}</span>
                  {name}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="sr-only">
        Prototype ecosystem labels for visual reference only. Not an endorsement.
      </p>
    </section>
  );
}
