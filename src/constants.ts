import { Upgrade, UpgradeType, CoinTier } from './types';

export const PRICE_GROWTH_FACTOR = 1.15;

export const UPGRADES: Upgrade[] = [
  // Tap Power
  {
    id: 'strong_finger',
    name: 'Граф. планшет',
    description: 'Помогает рисовать крутые арты +2 за уровень',
    type: UpgradeType.TAP,
    basePrice: 20,
    baseValue: 2,
    icon: 'MousePointer2',
    image: '/images/upgrades/strong_finger.png',
  },
  {
    id: 'heavy_hammer',
    name: 'PS Vita',
    description: 'Больше коинов для середины и конца игры +12 за уровень',
    type: UpgradeType.TAP,
    basePrice: 900,
    baseValue: 12,
    icon: 'Hammer',
    image: '/images/upgrades/heavy_hammer.png',
  },
  // Passive Income
  {
    id: 'small_mine',
    name: '/banana_island',
    description: 'Офлайн можно поиграть на сервере +4 за уровень',
    type: UpgradeType.PASSIVE,
    basePrice: 80,
    baseValue: 4,
    icon: 'Pickaxe',
    image: '/images/upgrades/small_mine.png',
  },
  {
    id: 'bank',
    name: 'PSP',
    description: 'Больше коинов для конца игры +220 за уровень',
    type: UpgradeType.PASSIVE,
    basePrice: 60000,
    baseValue: 220,
    icon: 'Landmark',
    image: '/images/upgrades/bank.png',
  },
];

export const COIN_TIERS: CoinTier[] = [
  { name: 'Bronze', threshold: 0, color: '#CD7F32', label: '🟤', image: '/images/coins/coin_bronze.png' },
  { name: 'Silver', threshold: 1000, color: '#C0C0C0', label: '⚪', image: '/images/coins/coin_silver.png' },
  { name: 'Gold', threshold: 50000, color: '#FFD700', label: '🟡', image: '/images/coins/coin_gold.png' },
  { name: 'Diamond', threshold: 1000000, color: '#B9F2FF', label: '💎', image: '/images/coins/coin_diamond.png' },
  { name: 'Grandmaster', threshold: 50000000, color: '#FF4500', label: '🔥', image: '/images/coins/coin_grandmaster.png' },
];
