import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { SPRING_SNAPPY } from './MotionPrimitives';

interface FloatingAiLauncherProps {
  onClick: () => void;
  elevatedMobile?: boolean;
}

export const FloatingAiLauncher: React.FC<FloatingAiLauncherProps> = ({
  onClick,
  elevatedMobile = false,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.78, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: 12 }}
      transition={SPRING_SNAPPY}
      className={`fixed right-4 sm:right-6 z-40 ${
        elevatedMobile ? 'bottom-32 lg:bottom-6' : 'bottom-20 lg:bottom-6'
      }`}
    >
      {/* Subtle breathing pulse halo */}
      <span
        aria-hidden="true"
        className="ai-launcher-halo pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-r from-[#E06D22]/45 via-[#0E76BD]/40 to-[#0D8A7E]/45 blur-md"
      />
      <motion.button
        type="button"
        onClick={onClick}
        aria-label="Ask Kaamify AI Assistant"
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.94 }}
        transition={SPRING_SNAPPY}
        className="btn-3d-navy cta-shimmer no-css-lift group relative inline-flex items-center justify-center sm:gap-2.5 w-12 h-12 sm:w-auto sm:h-auto sm:px-4 sm:py-3 rounded-2xl text-white text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E06D22] whitespace-nowrap cursor-pointer"
      >
        <span className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg bg-[#E06D22] text-white flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
        </span>
        <span className="hidden sm:inline">Ask Kaamify AI</span>
      </motion.button>
    </motion.div>
  );
};

