import { motion, AnimatePresence } from 'motion/react';
import React, { useState, useCallback } from 'react';
import { CoinTier } from '../types';

interface CoinProps {
  onTap: () => void;
  tapPower: number;
  tier: CoinTier;
}

interface TapEffect {
  id: number;
  x: number;
  y: number;
  value: number;
}

export function Coin({ onTap, tapPower, tier }: CoinProps) {
  const [effects, setEffects] = useState<TapEffect[]>([]);
  const [hasImageError, setHasImageError] = useState(false);

  const handleClick = (e: React.MouseEvent | React.TouchEvent) => {
    // Prevent double triggers
    if ('touches' in e) {
      const touch = e.touches[0];
      addEffect(touch.clientX, touch.clientY);
    } else {
      addEffect(e.clientX, e.clientY);
    }
    onTap();
  };

  const addEffect = useCallback((x: number, y: number) => {
    const id = Date.now();
    setEffects(prev => [...prev, { id, x, y, value: tapPower }]);
    setTimeout(() => {
      setEffects(prev => prev.filter(f => f.id !== id));
    }, 800);
  }, [tapPower]);

  return (
    <div className="relative w-64 h-64 mx-auto mt-20 flex items-center justify-center">
      {/* Glow Effect */}
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.2, 0.4, 0.2],
        }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute inset-0 rounded-full blur-3xl"
        style={{ backgroundColor: tier.color }}
      />

      {/* Main Coin Container */}
      <motion.button
        id="main-coin-button"
        whileTap={{ scale: 0.92, rotate: 2 }}
        onClick={handleClick}
        className="relative z-10 w-full h-full rounded-full flex items-center justify-center cursor-pointer active:outline-none focus:outline-none overflow-hidden"
        style={{
          boxShadow: `0 0 24px ${tier.color}66`
        }}
      >
        {tier.image && !hasImageError ? (
          <img
            src={tier.image}
            alt={`${tier.name} coin`}
            className="w-full h-full object-cover select-none pointer-events-none"
            draggable={false}
            onError={() => setHasImageError(true)}
          />
        ) : (
          <div
            className="w-full h-full rounded-full flex items-center justify-center"
            style={{ background: `radial-gradient(circle at 30% 30%, ${tier.color}66, ${tier.color}99)` }}
          >
            <span className="text-8xl filter drop-shadow-lg drop-shadow-white/20 select-none">
              {tier.label}
            </span>
          </div>
        )}
      </motion.button>

      {/* Floating Text Effects */}
      <AnimatePresence>
        {effects.map(effect => (
          <div
            key={effect.id}
            className="tap-effect fixed z-50 text-2xl font-bold text-white pointer-events-none drop-shadow-md font-mono"
            style={{ left: effect.x, top: effect.y }}
          >
            +{Math.floor(effect.value)}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
