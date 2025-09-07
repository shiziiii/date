import React, { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  emoji: string;
}

interface ParticleEffectProps {
  isActive: boolean;
  duration?: number;
}

const emojis = ['🎉', '✨', '🌟', '💫', '🎊', '💖', '🎈', '🎆', '🌈', '⭐'];

export const ParticleEffect: React.FC<ParticleEffectProps> = ({ 
  isActive, 
  duration = 2000 
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!isActive) {
      setParticles([]);
      return;
    }

    const createParticle = (id: number): Particle => ({
      id,
      x: Math.random() * 100,
      y: Math.random() * 100,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      life: 1,
      emoji: emojis[Math.floor(Math.random() * emojis.length)]
    });

    // 初始粒子
    const initialParticles = Array.from({ length: 12 }, (_, i) => createParticle(i));
    setParticles(initialParticles);

    // 动画循环
    const animationInterval = setInterval(() => {
      setParticles(prevParticles => 
        prevParticles.map(particle => ({
          ...particle,
          x: particle.x + particle.vx,
          y: particle.y + particle.vy,
          life: particle.life - 0.02
        })).filter(particle => particle.life > 0)
      );
    }, 16);

    // 清理
    const cleanup = setTimeout(() => {
      clearInterval(animationInterval);
      setParticles([]);
    }, duration);

    return () => {
      clearInterval(animationInterval);
      clearTimeout(cleanup);
    };
  }, [isActive, duration]);

  if (!isActive || particles.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute text-lg animate-pulse"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            opacity: particle.life,
            transform: `scale(${particle.life})`,
            transition: 'all 0.1s ease-out'
          }}
        >
          {particle.emoji}
        </div>
      ))}
    </div>
  );
};