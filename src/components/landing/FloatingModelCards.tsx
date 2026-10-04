import { motion } from 'framer-motion';
import {
  MessageSquare,
  Image,
  AudioLines,
  Monitor,
  ArrowUpRight,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  MessageSquare,
  Image,
  AudioLines,
  Monitor,
};

const CARD_W = 248;
const CARD_H = 64;

/* ──────────────────────────────────────────────
 * Orbital Widget System
 *
 * Each widget is positioned at a GLOWING NODE on an orbital ring.
 * A thin connector line runs from the node to the card.
 * The card, connector, and node move as ONE unit (float + parallax).
 *
 * Structure per widget:
 *   ● Glowing node (sits ON the orbital ring path)
 *   │ Thin connector (1.5px, low opacity)
 *   ┌──────────────┐
 *   │  Glass Card   │
 *   └──────────────┘
 *
 * Upper nodes: cards hang BELOW the node
 * Lower nodes: cards sit ABOVE the node
 * ────────────────────────────────────────────── */

const WIDGETS = [
  {
    id: 'llm',
    title: 'LLM Models',
    subtitle: 'Qwen · Llama · Mistral',
    icon: 'MessageSquare',
    href: '#models',
    className: 'hidden lg:block',
    // Node on upper-left orbital ring arc
    nodePos: { left: '55%', top: '19%' },
    // Card hangs below, slightly left of node
    cardOffset: { dx: -70, dy: 34 },
    float: { y: [-3, 3], duration: 6.5 },
    parallaxStrength: 14,
  },
  {
    id: 'image',
    title: 'Image Models',
    subtitle: 'SDXL · Flux · SD3',
    icon: 'Image',
    href: '#models',
    className: 'hidden sm:block',
    // Node on upper-right orbital ring arc
    nodePos: { left: '77%', top: '13%' },
    // Card hangs below, centered under node
    cardOffset: { dx: -(CARD_W / 2), dy: 30 },
    float: { y: [2, -2], duration: 7.2 },
    parallaxStrength: 16,
  },
  {
    id: 'audio',
    title: 'Audio Models',
    subtitle: 'TTS · Speech · MusicGen',
    icon: 'AudioLines',
    href: '#models',
    className: 'hidden md:block',
    // Node on right-side orbital ring
    nodePos: { left: '80%', top: '43%' },
    // Card hangs to the RIGHT of the node
    cardOffset: { dx: 14, dy: 30 },
    float: { y: [-3, 3], duration: 5.8 },
    parallaxStrength: 12,
  },
  {
    id: 'local',
    title: 'Run Locally',
    subtitle: 'Your hardware',
    icon: 'Monitor',
    href: '#runtime',
    className: 'hidden lg:block',
    // Node on lower-left orbital ring arc
    nodePos: { left: '53%', top: '67%' },
    // Card sits ABOVE the node
    cardOffset: { dx: -40, dy: -(CARD_H + 32) },
    float: { y: [3, -3], duration: 7.8 },
    parallaxStrength: 10,
  },
  {
    id: 'guide',
    title: 'Run Locally Guide',
    subtitle: 'Instructions for your PC',
    icon: 'Monitor',
    href: '#runtime',
    className: 'hidden sm:block',
    // Node on lower-right orbital ring arc
    nodePos: { left: '75%', top: '74%' },
    // Card sits ABOVE the node
    cardOffset: { dx: -80, dy: -(CARD_H + 28) },
    float: { y: [-3, 3], duration: 6.2 },
    parallaxStrength: 15,
  },
];

interface FloatingModelCardsProps {
  registerParallax: (el: HTMLElement | null, strength: number) => void;
}

export function FloatingModelCards({
  registerParallax,
}: FloatingModelCardsProps) {
  return (
    <div className="absolute inset-0 z-[5] pointer-events-none">
      {WIDGETS.map((w, i) => {
        const Icon = ICONS[w.icon] ?? MessageSquare;

        /* Calculate connector endpoint on the card edge.
         * For cards below the node → connect to card's top-center.
         * For cards above the node → connect to card's bottom-center. */
        const isBelow = w.cardOffset.dy > 0;
        const connEnd = {
          x: w.cardOffset.dx + CARD_W / 2,
          y: isBelow ? w.cardOffset.dy : w.cardOffset.dy + CARD_H,
        };

        return (
          <motion.div
            key={w.id}
            ref={(el) => registerParallax(el, w.parallaxStrength)}
            initial={{ opacity: 0, y: 8 }}
            animate={{
              opacity: 1,
              y: w.float.y,
            }}
            transition={{
              opacity: {
                delay: 0.5 + i * 0.08,
                duration: 0.6,
                ease: [0.16, 1, 0.3, 1],
              },
              y: {
                delay: 1.4 + i * 0.12,
                duration: w.float.duration,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
              },
            }}
            className={`absolute ${w.className} pointer-events-none`}
            style={w.nodePos}
          >
            {/* ── Glowing orbital node ──
                 Small luminous dot that sits ON the orbital ring.
                 ~7px diameter, bright center, extremely subtle glow. */}
            <div
              aria-hidden
              style={{
                position: 'absolute',
                width: 7,
                height: 7,
                left: -3.5,
                top: -3.5,
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, rgba(255,255,255,0.9) 20%, rgba(255,255,255,0.4) 50%, transparent 100%)',
                boxShadow: '0 0 5px 1px rgba(255,255,255,0.10)',
                zIndex: 3,
              }}
            />

            {/* ── Connector line from node to card edge ──
                 1.5px, low opacity, same visual language as orbital rings. */}
            <svg
              aria-hidden
              style={{
                position: 'absolute',
                overflow: 'visible',
                width: 1,
                height: 1,
                left: 0,
                top: 0,
                zIndex: 1,
              }}
            >
              <line
                x1={0}
                y1={0}
                x2={connEnd.x}
                y2={connEnd.y}
                stroke="rgba(255,255,255,0.10)"
                strokeWidth={1}
              />
            </svg>

            {/* ── Glass card — identical to previous design ── */}
            <a
              href={w.href}
              className="pointer-events-auto group absolute"
              style={{
                left: w.cardOffset.dx,
                top: w.cardOffset.dy,
                zIndex: 2,
              }}
              aria-label={`${w.title}: ${w.subtitle}`}
            >
              <div
                className="flex items-center gap-3 px-3.5 rounded-[15px] border border-white/[0.08] shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-[16px] transition-[border-color,transform,box-shadow] duration-250 group-hover:border-white/[0.16] group-hover:-translate-y-0.5 group-hover:shadow-[0_14px_38px_rgba(0,0,0,0.55)]"
                style={{
                  width: CARD_W,
                  height: CARD_H,
                  background: 'rgba(12,13,15,0.82)',
                }}
              >
                <div className="w-8 h-8 rounded-[9px] border border-white/[0.08] bg-white/[0.04] flex items-center justify-center shrink-0">
                  <Icon
                    className="w-4 h-4 text-[#F4F4F5]/88"
                    strokeWidth={1.5}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-medium text-[#F5F5F5] leading-none tracking-tight truncate">
                    {w.title}
                  </div>
                  <div className="text-[11.5px] text-[#70747C] leading-none mt-1.5 truncate">
                    {w.subtitle}
                  </div>
                </div>
                <ArrowUpRight
                  className="w-3.5 h-3.5 text-white/28 shrink-0 transition-colors duration-200 group-hover:text-white/50"
                  strokeWidth={1.5}
                />
              </div>
            </a>
          </motion.div>
        );
      })}
    </div>
  );
}
