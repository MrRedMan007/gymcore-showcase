import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/**
 * Interactive Liquid Glass Magnetic Cursor + Ambient Viewport Spotlight.
 * Follows the mouse smoothly with spring physics and expands over interactive elements.
 */
export const LiquidCursor: React.FC = () => {
  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);

  const ringX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.5 });
  const ringY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.5 });
  const glowX = useSpring(mouseX, { stiffness: 90, damping: 26, mass: 1 });
  const glowY = useSpring(mouseY, { stiffness: 90, damping: 26, mass: 1 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      const target = e.target as HTMLElement | null;
      setHovering(Boolean(target?.closest('a, button, [data-magnetic]')));
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [mouseX, mouseY]);

  return (
    <div className="pointer-events-none fixed inset-0 z-50 hidden md:block overflow-hidden" aria-hidden="true">
      {/* Large soft brand aurora spotlight following cursor */}
      <motion.div
        style={{
          x: glowX,
          y: glowY,
          translateX: '-50%',
          translateY: '-50%',
          background: 'radial-gradient(circle, color-mix(in srgb, var(--primary) 26%, transparent), transparent 65%)',
        }}
        className="w-[460px] h-[460px] rounded-full blur-3xl opacity-70"
      />
      {/* Crisp Liquid Glass cursor ring */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: pressed ? 24 : hovering ? 52 : 30,
          height: pressed ? 24 : hovering ? 52 : 30,
          borderColor: hovering ? 'var(--primary)' : 'rgba(255,255,255,0.45)',
          backgroundColor: hovering ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.02)',
        }}
        transition={{ type: 'spring', stiffness: 450, damping: 28 }}
        className="fixed top-0 left-0 rounded-full border backdrop-blur-[2px]"
      />
    </div>
  );
};
