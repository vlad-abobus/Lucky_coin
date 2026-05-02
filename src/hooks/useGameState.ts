import { useState, useEffect, useCallback, useMemo } from 'react';
import { UserStats, GameState, UpgradeType } from '../types';
import { UPGRADES, COIN_TIERS, PRICE_GROWTH_FACTOR } from '../constants';
import { getTelegramInitData, getTelegramUser } from '../telegram';

const INITIAL_STATS: UserStats = {
  coins: 0,
  totalEarned: 0,
  tapLevel: 1,
  upgrades: {},
  lastOnline: Date.now(),
  prestigeMultiplier: 1,
};

export function useGameState() {
  const [stats, setStats] = useState<UserStats>(() => {
    const saved = localStorage.getItem('coin_empire_stats');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Calculate offline earnings
        const now = Date.now();
        return { ...parsed, lastOnline: now };
      } catch (e) {
        return INITIAL_STATS;
      }
    }
    return INITIAL_STATS;
  });

  const tapPower = useMemo(() => {
    let power = 1;
    UPGRADES.forEach(u => {
      if (u.type === UpgradeType.TAP) {
        const level = stats.upgrades[u.id] || 0;
        power += level * u.baseValue;
      }
    });
    return power * stats.prestigeMultiplier;
  }, [stats.upgrades, stats.prestigeMultiplier]);

  const passiveIncome = useMemo(() => {
    let income = 0;
    UPGRADES.forEach(u => {
      if (u.type === UpgradeType.PASSIVE) {
        const level = stats.upgrades[u.id] || 0;
        income += level * u.baseValue;
      }
    });
    return income * stats.prestigeMultiplier;
  }, [stats.upgrades, stats.prestigeMultiplier]);

  const currentTier = useMemo(() => {
    return [...COIN_TIERS].reverse().find(t => stats.totalEarned >= t.threshold) || COIN_TIERS[0];
  }, [stats.totalEarned]);

  const handleTap = useCallback(() => {
    const telegramUser = getTelegramUser();
    const initData = getTelegramInitData();

    setStats(prev => ({
      ...prev,
      coins: prev.coins + tapPower,
      totalEarned: prev.totalEarned + tapPower,
    }));

    if (telegramUser) {
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
      fetch(`${apiBaseUrl}/api/telegram/tap`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: telegramUser.id,
          telegram_username: telegramUser.username,
          amount: Math.floor(tapPower),
          init_data: initData,
        }),
      }).catch((error) => {
        console.warn('Tap sync failed:', error);
      });
    }
  }, [tapPower]);

  const buyUpgrade = useCallback((upgradeId: string) => {
    const upgrade = UPGRADES.find(u => u.id === upgradeId);
    if (!upgrade) return;

    const level = stats.upgrades[upgradeId] || 0;
    const price = Math.floor(upgrade.basePrice * Math.pow(PRICE_GROWTH_FACTOR, level));

    if (stats.coins >= price) {
      setStats(prev => ({
        ...prev,
        coins: prev.coins - price,
        upgrades: {
          ...prev.upgrades,
          [upgradeId]: level + 1,
        },
      }));
    }
  }, [stats.coins, stats.upgrades]);

  const handlePrestige = useCallback(() => {
    const bonus = Math.floor(Math.sqrt(stats.totalEarned / 1000000) * 10) / 100;
    if (bonus <= 0) return;

    setStats(prev => ({
      ...INITIAL_STATS,
      totalEarned: prev.totalEarned, // Keep total record
      prestigeMultiplier: prev.prestigeMultiplier + bonus,
    }));
  }, [stats.totalEarned]);

  // Passive Income Timer
  useEffect(() => {
    const interval = setInterval(() => {
      if (passiveIncome > 0) {
        setStats(prev => ({
          ...prev,
          coins: prev.coins + passiveIncome / 10, // Update every 100ms for smoothness
          totalEarned: prev.totalEarned + passiveIncome / 10,
        }));
      }
    }, 100);
    return () => clearInterval(interval);
  }, [passiveIncome]);

  // Persistence
  useEffect(() => {
    localStorage.setItem('coin_empire_stats', JSON.stringify({
      ...stats,
      lastOnline: Date.now()
    }));
  }, [stats]);

  return {
    stats,
    tapPower,
    passiveIncome,
    currentTier,
    handleTap,
    buyUpgrade,
    handlePrestige
  };
}
