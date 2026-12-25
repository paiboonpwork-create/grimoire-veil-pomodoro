import React, { useEffect, useRef } from 'react';
import { getHeroSpriteSheet } from '../services/pixel32Assets';
import type { ClassRank, MageClassId } from '../types/game';

interface HeroSprite32AvatarProps {
  classId: MageClassId;
  rank: ClassRank;
  size?: number;
  action?: 'idle' | 'walk' | 'cast';
  auraColor?: string;
}

export const HeroSprite32Avatar: React.FC<HeroSprite32AvatarProps> = ({
  classId,
  rank,
  size = 64,
  action = 'idle',
  auraColor,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let tick = 0;
    const row = action === 'walk' ? 1 : action === 'cast' ? 2 : 0;

    const render = () => {
      tick += 1;
      const sheet = getHeroSpriteSheet(classId, rank);
      ctx.clearRect(0, 0, 64, 64);
      ctx.imageSmoothingEnabled = false;
      if (sheet) {
        const frame = Math.floor(tick / 10) % 6;
        ctx.drawImage(sheet, frame * 32, row * 32, 32, 32, 0, 0, 64, 64);
      }
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [classId, rank, action]);

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.24),
        background: auraColor
          ? `radial-gradient(circle at 50% 60%, ${auraColor}40 0%, rgba(16, 14, 28, 0.92) 78%)`
          : 'rgba(18, 16, 30, 0.88)',
        border: `1.5px solid ${auraColor || 'var(--border-gold)'}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        flexShrink: 0,
      }}
    >
      <canvas
        ref={canvasRef}
        width={64}
        height={64}
        style={{
          width: size,
          height: size,
          display: 'block',
          imageRendering: 'pixelated',
        }}
      />
    </div>
  );
};
