import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, Image, AudioLines, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const studioOptions = [
  {
    id: 'chat',
    label: 'Chat',
    description: 'Conversational AI and text generation',
    icon: MessageSquare,
    href: '/app/studio/chat',
    gradient: 'from-white/[0.03] to-transparent',
  },
  {
    id: 'image',
    label: 'Image',
    description: 'Visual content generation from text',
    icon: Image,
    href: '/app/studio/image',
    gradient: 'from-white/[0.03] to-transparent',
  },
  {
    id: 'audio',
    label: 'Audio',
    description: 'Speech synthesis and sound generation',
    icon: AudioLines,
    href: '/app/studio/audio',
    gradient: 'from-white/[0.03] to-transparent',
  },
];

export function StudioPage() {
  return (
    <div className="min-h-full flex flex-col items-center justify-center px-6 py-20">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-14"
      >
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-text-primary mb-3">
          What do you want to create?
        </h1>
        <p className="text-text-secondary max-w-md mx-auto">
          Select a modality to begin. Each studio provides specialized tools and model selection for your task.
        </p>
      </motion.div>

      <div className="grid sm:grid-cols-3 gap-4 max-w-3xl w-full">
        {studioOptions.map((option, i) => (
          <motion.div
            key={option.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
          >
            <Link
              to={option.href}
              className={cn(
                'group block rounded-2xl bg-surface-1 border border-border p-8 text-center',
                'hover:border-border-strong hover:bg-surface-2 transition-all duration-300',
                'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent',
              )}
            >
              <div className={cn(
                'w-14 h-14 rounded-xl bg-gradient-to-br border border-border flex items-center justify-center mx-auto mb-5',
                'group-hover:border-border-strong transition-colors',
                option.gradient,
              )}>
                <option.icon className="w-6 h-6 text-text-secondary group-hover:text-text-primary transition-colors" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary mb-2">{option.label}</h3>
              <p className="text-xs text-text-muted mb-4 leading-relaxed">{option.description}</p>
              <div className="flex items-center justify-center gap-1 text-xs text-text-muted group-hover:text-text-secondary transition-colors">
                Open studio
                <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
