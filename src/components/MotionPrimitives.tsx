import React, { useEffect, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion';
import { Check } from 'lucide-react';

export const EASE_OUT_SNAPPY = [0.16, 1, 0.3, 1] as const;

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 430,
  damping: 29,
  mass: 0.7,
};

export const SPRING_MODAL = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 30,
  mass: 0.8,
};

interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  children,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10, scale: 0.994 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.996 }}
      transition={{ duration: prefersReduced ? 0.08 : 0.24, ease: EASE_OUT_SNAPPY }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delay = 0,
  y = 18,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: 0.38,
        delay,
        ease: EASE_OUT_SNAPPY,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface AnimatedCounterProps {
  target: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  target,
  prefix = '',
  suffix = '',
  duration = 0.95,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const motionVal = useMotionValue(prefersReduced || target === 0 ? target : 0);
  const [display, setDisplay] = useState<number>(
    prefersReduced || target === 0 ? target : 0
  );

  useEffect(() => {
    if (prefersReduced || target === 0) {
      setDisplay(target);
      return;
    }
    const controls = animate(motionVal, target, {
      duration,
      ease: EASE_OUT_SNAPPY,
      onUpdate: (latest) => {
        setDisplay(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [target, duration, prefersReduced, motionVal]);

  return (
    <span className={className}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
};

const CONFETTI_PARTICLES: {
  angle: number;
  distance: number;
  size: number;
  color: string;
  delay: number;
  shape: 'circle' | 'rect';
  rotate: number;
}[] = [
  { angle: -90, distance: 56, size: 7, color: '#0D8A7E', delay: 0.04, shape: 'circle', rotate: 0 },
  { angle: -65, distance: 64, size: 8, color: '#0E76BD', delay: 0.02, shape: 'rect', rotate: 45 },
  { angle: -42, distance: 52, size: 6, color: '#E06D22', delay: 0.05, shape: 'circle', rotate: 0 },
  { angle: -18, distance: 66, size: 8, color: '#F59E0B', delay: 0.01, shape: 'rect', rotate: -35 },
  { angle: 8, distance: 54, size: 7, color: '#10B981', delay: 0.06, shape: 'circle', rotate: 0 },
  { angle: 34, distance: 62, size: 8, color: '#0879D9', delay: 0.03, shape: 'rect', rotate: 70 },
  { angle: 62, distance: 48, size: 6, color: '#EC4899', delay: 0.07, shape: 'circle', rotate: 0 },
  { angle: 90, distance: 50, size: 7, color: '#0B9B9A', delay: 0.05, shape: 'rect', rotate: 25 },
  { angle: 118, distance: 58, size: 6, color: '#FF851B', delay: 0.04, shape: 'circle', rotate: 0 },
  { angle: 145, distance: 62, size: 8, color: '#6366F1', delay: 0.02, shape: 'rect', rotate: -55 },
  { angle: 170, distance: 52, size: 6, color: '#0D8A7E', delay: 0.06, shape: 'circle', rotate: 0 },
  { angle: -162, distance: 64, size: 8, color: '#E06D22', delay: 0.03, shape: 'rect', rotate: 40 },
  { angle: -138, distance: 58, size: 7, color: '#10B981', delay: 0.05, shape: 'circle', rotate: 0 },
  { angle: -114, distance: 66, size: 8, color: '#0E76BD', delay: 0.01, shape: 'rect', rotate: -25 },
  { angle: -78, distance: 42, size: 5, color: '#F59E0B', delay: 0.08, shape: 'circle', rotate: 0 },
  { angle: 48, distance: 40, size: 5, color: '#4CC3B7', delay: 0.09, shape: 'circle', rotate: 0 },
];

export const CelebrationBurst: React.FC = () => {
  const prefersReduced = useReducedMotion();

  return (
    <div
      className="relative w-16 h-16 flex items-center justify-center mb-5"
      aria-hidden="true"
    >
      {/* Expanding halo ring */}
      {!prefersReduced && (
        <motion.span
          initial={{ scale: 0.55, opacity: 0.7 }}
          animate={{ scale: 1.9, opacity: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT_SNAPPY }}
          className="absolute inset-0 rounded-2xl border-2 border-[#0D8A7E]"
        />
      )}

      {/* GPU-accelerated confetti particles */}
      {!prefersReduced &&
        CONFETTI_PARTICLES.map((p, idx) => {
          const rad = (p.angle * Math.PI) / 180;
          const x = Math.cos(rad) * p.distance;
          const y = Math.sin(rad) * p.distance;
          return (
            <motion.span
              key={idx}
              initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
              animate={{
                x,
                y,
                scale: [0.3, 1.15, 0.7],
                opacity: [1, 1, 0],
                rotate: p.rotate,
              }}
              transition={{
                duration: 0.78,
                delay: p.delay,
                ease: EASE_OUT_SNAPPY,
              }}
              className={`pointer-events-none absolute ${
                p.shape === 'circle' ? 'rounded-full' : 'rounded-[2px]'
              }`}
              style={{
                width: p.size,
                height: p.shape === 'circle' ? p.size : Math.max(4, p.size - 3),
                backgroundColor: p.color,
              }}
            />
          );
        })}

      {/* Checkmark badge pop */}
      <motion.div
        initial={prefersReduced ? false : { scale: 0.35, rotate: -18, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{
          type: 'spring',
          stiffness: 480,
          damping: 20,
          mass: 0.75,
        }}
        className="relative z-10 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0D8A7E] to-[#0879D9] text-white shadow-lg shadow-[#0D8A7E]/30 flex items-center justify-center"
      >
        <Check className="w-7 h-7 stroke-[2.8]" />
      </motion.div>
    </div>
  );
};
