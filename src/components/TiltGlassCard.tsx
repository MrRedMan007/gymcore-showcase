import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface Props {
  children: React.ReactNode;
  className?: string;
}

/**
 * VisionOS 3D Perspective Tilt + Cursor-Tracking Specular Glass Spotlight Card.
 */
export const TiltGlassCard: React.FC<Props> = ({ children, className = '' }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 50, sy: 50, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 11,
      ry: (px - 0.5) * 11,
      sx: px * 100,
      sy: py * 100,
      active: true,
    });
  };

  return (
    <motion.div
      data-magnetic
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, sx: 50, sy: 50, active: false })}
      animate={{
        rotateX: tilt.rx,
        rotateY: tilt.ry,
        scale: tilt.active ? 1.02 : 1,
      }}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      style={{ transformStyle: 'preserve-3d', perspective: 900 }}
      className={`glass-panel rounded-3xl relative overflow-hidden ${className}`}
    >
      {/* Dynamic specular glass glare */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(340px circle at ${tilt.sx}% ${tilt.sy}%, rgba(255,255,255,0.22), transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
};
