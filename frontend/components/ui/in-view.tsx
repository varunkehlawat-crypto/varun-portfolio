'use client';

import { motion, useInView, type UseInViewOptions, type Variants, type Transition } from 'motion/react';
import { useRef } from 'react';

interface InViewProps {
  children: React.ReactNode;
  className?: string;
  variants?: Variants;
  transition?: Transition;
  viewOptions?: UseInViewOptions;
}

const DEFAULT_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const DEFAULT_TRANSITION: Transition = {
  duration: 0.55,
  ease: [0.16, 1, 0.3, 1],
};

export function InView({
  children,
  className,
  variants = DEFAULT_VARIANTS,
  transition = DEFAULT_TRANSITION,
  viewOptions = { once: true, margin: '-40px' },
}: InViewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, viewOptions);

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={variants}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}
