import { motion } from 'motion/react';
import * as Icons from 'lucide-react';
import { Upgrade, UpgradeType } from '../types';
import { PRICE_GROWTH_FACTOR } from '../constants';

interface UpgradeCardProps {
  upgrade: Upgrade;
  level: number;
  coins: number;
  onBuy: (id: string) => void;
  key?: string;
}

export function UpgradeCard({ upgrade, level, coins, onBuy }: UpgradeCardProps) {
  const Icon = (Icons as any)[upgrade.icon] || Icons.HelpCircle;
  const price = Math.floor(upgrade.basePrice * Math.pow(PRICE_GROWTH_FACTOR, level));
  const canAfford = coins >= price;
  const showImage = Boolean(upgrade.image);

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onBuy(upgrade.id)}
      disabled={!canAfford}
      className={`w-full p-4 rounded-2xl flex items-center gap-4 transition-all border ${
        canAfford
          ? 'bg-game-card hover:bg-opacity-80 border-white/10 hover:border-game-gold/40 hover:shadow-[0_0_18px_rgba(251,191,36,0.18)]'
          : 'bg-gray-800 opacity-50 border-white/5'
      }`}
    >
      <div className="w-12 h-12 rounded-xl bg-game-accent/20 flex items-center justify-center text-game-accent overflow-hidden">
        {showImage ? (
          <img
            src={upgrade.image}
            alt={upgrade.name}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={(e) => {
              const target = e.currentTarget;
              target.style.display = 'none';
              const sibling = target.nextElementSibling as HTMLElement | null;
              if (sibling) sibling.style.display = 'block';
            }}
          />
        ) : null}
        <span style={{ display: showImage ? 'none' : 'block' }}>
          <Icon size={24} />
        </span>
      </div>
      
      <div className="flex-1 text-left">
        <h3 className="font-bold text-sm">{upgrade.name}</h3>
        <p className="text-xs text-gray-400 leading-tight">{upgrade.description}</p>
        <div className="flex items-center gap-4 mt-1">
          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white/5 uppercase">
            Lvl {level}
          </span>
          <span className="text-xs text-game-gold font-bold flex items-center gap-1">
            <Icons.Zap size={10} className="fill-game-gold" />
            +{upgrade.baseValue} {upgrade.type === UpgradeType.PASSIVE ? '/s' : '/tap'}
          </span>
        </div>
      </div>

      <div className="text-right">
        <div className="flex items-center justify-end gap-1 text-game-gold font-bold">
          <Icons.Coins size={14} />
          <span className="text-sm font-mono">{price > 1000000 ? `${(price/1000000).toFixed(1)}M` : price.toLocaleString()}</span>
        </div>
      </div>
    </motion.button>
  );
}
