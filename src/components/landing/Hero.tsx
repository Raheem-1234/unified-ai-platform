import { useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { HeroCopy } from './HeroCopy';
import { FloatingModelCards } from './FloatingModelCards';
import { FeatureStrip } from './FeatureStrip';
import heroArtwork from '@/assets/hero-bg-hd.jpg';

/* ──────────────────────────────────────────────
 * Performant mouse-parallax hook.
 * Uses refs + rAF — zero React re-renders.
 * ────────────────────────────────────────────── */
function useMouseParallax() {
  const mouse = useRef({ x: 0.5, y: 0.5 });
  const current = useRef({ x: 0.5, y: 0.5 });
  const frameRef = useRef<number>(0);
  const layersRef = useRef<{ el: HTMLElement; strength: number }[]>([]);

  const registerLayer = useCallback(
    (el: HTMLElement | null, strength: number) => {
      if (!el) return;
      // avoid duplicates
      if (layersRef.current.some((l) => l.el === el)) return;
      layersRef.current.push({ el, strength });
    },
    [],
  );

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReduced) return;

    const onMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX / window.innerWidth;
      mouse.current.y = e.clientY / window.innerHeight;
    };

    const tick = () => {
      // lerp toward target
      current.current.x += (mouse.current.x - current.current.x) * 0.06;
      current.current.y += (mouse.current.y - current.current.y) * 0.06;

      const dx = (current.current.x - 0.5) * 2; // -1 → 1
      const dy = (current.current.y - 0.5) * 2;

      for (const layer of layersRef.current) {
        const tx = dx * layer.strength;
        const ty = dy * layer.strength;
        layer.el.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }

      frameRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    frameRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return registerLayer;
}

/* ──────────────────────────────────────────────
 * Hero section
 * ────────────────────────────────────────────── */
export function Hero() {
  const registerLayer = useMouseParallax();

  return (
    <>
      <section
        className="relative isolate overflow-hidden"
        style={{
          height: 'clamp(620px, 48vw, 710px)',
          maxHeight: '710px',
          background: '#050606',
        }}
        aria-label="Hero"
      >
        {/* ── Layer 0: Ambient glow behind the orb ── */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          aria-hidden
          style={{
            background:
              'radial-gradient(ellipse 50% 55% at 70% 46%, rgba(140,150,170,0.045) 0%, transparent 70%)',
          }}
        />

        {/* ── Layer 1: High-res artwork — <img> for sharpness ── */}
        <motion.div
          ref={(el) => registerLayer(el, 6)}
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 z-[1]"
          aria-hidden
        >
          <img
            src={heroArtwork}
            alt=""
            draggable={false}
            className="hero-artwork"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: '72% center',
              imageRendering: 'auto',
              willChange: 'transform',
            }}
          />

          {/* Subtle orb breathing glow — separate from artwork */}
          <div
            className="hero-orb-glow"
            style={{
              position: 'absolute',
              top: '15%',
              left: '48%',
              width: '50%',
              height: '70%',
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(200,210,230,0.025) 0%, transparent 60%)',
              pointerEvents: 'none',
            }}
          />
        </motion.div>

        {/* ── Layer 2: Subtle edge vignette ── */}
        <div
          className="absolute inset-0 z-[2] pointer-events-none"
          aria-hidden
          style={{
            background:
              'linear-gradient(to right, #050606 0%, transparent 42%), linear-gradient(to top, #050606 0%, transparent 16%)',
          }}
        />

        {/* ── Layer 3: Hero text content ── */}
        <div className="relative z-[6] flex h-full items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.75,
              delay: 0.15,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="page-shell w-full pt-[56px]"
          >
            <div className="lg:pl-12">
              <HeroCopy />
            </div>
          </motion.div>
        </div>

        {/* ── Layer 4: Floating HTML cards ── */}
        <FloatingModelCards registerParallax={registerLayer} />
      </section>

      <FeatureStrip compact />
    </>
  );
}
