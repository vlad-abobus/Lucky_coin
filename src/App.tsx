import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Coins, Zap, TrendingUp, Award, Trophy } from 'lucide-react';
import { useGameState } from './hooks/useGameState';
import { Navigation } from './components/Navigation';
import { Coin } from './components/Coin';
import { UpgradeCard } from './components/UpgradeCard';
import { UPGRADES } from './constants';
import { LeaderboardUser } from './types';
import { getTelegramInitData, getTelegramUser } from './telegram';

export default function App() {
  const [activeTab, setActiveTab] = useState('game');
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [currentUserRank, setCurrentUserRank] = useState<LeaderboardUser | null>(null);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const { 
    stats, 
    tapPower, 
    passiveIncome, 
    currentTier, 
    handleTap, 
    buyUpgrade, 
    handlePrestige 
  } = useGameState();

  const formattedCoins = Math.floor(stats.coins).toLocaleString();
  const prestigeBonusAvailable = Math.floor(Math.sqrt(stats.totalEarned / 1000000) * 10) / 100;

  useEffect(() => {
    if (activeTab !== 'leaderboard') return;

    const telegramUser = getTelegramUser();
    const initData = getTelegramInitData();
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

    const loadLeaderboard = async () => {
      try {
        setLeaderboardLoading(true);
        const params = new URLSearchParams({ limit: '30' });
        if (initData) {
          params.set('init_data', initData);
        } else if (telegramUser?.id) {
          // Local fallback when Telegram initData is unavailable.
          params.set('user_id', telegramUser.id);
        }

        const response = await fetch(
          `${apiBaseUrl}/api/telegram/leaderboard?${params.toString()}`
        );
        const data = await response.json();
        if (data.ok) {
          setLeaderboard(data.leaderboard || []);
          setCurrentUserRank(data.currentUser || null);
        }
      } catch (error) {
        console.warn('Leaderboard fetch failed:', error);
      } finally {
        setLeaderboardLoading(false);
      }
    };

    loadLeaderboard();
    const timer = setInterval(loadLeaderboard, 8000);
    return () => clearInterval(timer);
  }, [activeTab]);

  return (
    <div className="min-h-screen w-full">
      <div className="phone-frame relative w-full h-[100dvh] overflow-hidden rounded-none border-0 shadow-none">
        <div className="flex flex-col h-full relative px-6 pt-8 pb-24 overflow-hidden game-surface">
      {/* Header Info */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-2 bg-game-card px-4 py-2 rounded-full border border-white/5 shadow-xl">
          <Award size={18} className="text-game-gold" style={{ color: currentTier.color }} />
          <span className="text-xs font-bold uppercase tracking-widest">{currentTier.name} Лига</span>
        </div>
        <div className="flex items-center gap-2 bg-game-card px-4 py-2 rounded-full border border-white/5">
          <Zap size={16} className="text-game-accent fill-game-accent/20" />
          <span className="text-xs font-mono font-bold">x{stats.prestigeMultiplier.toFixed(2)}</span>
        </div>
      </div>

      <div className="text-center mb-6">
        <motion.div 
          key={formattedCoins}
          initial={{ scale: 0.95 }}
          animate={{ scale: 1 }}
          className="flex items-center justify-center gap-3 dopamine-counter"
        >
          <Coins size={32} className="text-game-gold" />
          <h1 className="text-5xl font-black font-mono tracking-tight text-white mb-1">
            {formattedCoins}
          </h1>
        </motion.div>
        <p className="text-sm text-gray-500 font-medium">+{(passiveIncome).toFixed(1)} / секунда</p>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'game' && (
          <motion.div
            key="game"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="flex-1 flex flex-col items-center justify-center -mt-12"
          >
            <Coin onTap={handleTap} tapPower={tapPower} tier={currentTier} />
            
            <div className="mt-12 w-full grid grid-cols-2 gap-4">
              <div className="bg-game-card p-4 rounded-3xl border border-white/5 shadow-inner">
                <p className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-1">Tap Power</p>
                <div className="flex items-center gap-2 text-white">
                  <span className="text-xl font-black font-mono">{Math.floor(tapPower)}</span>
                  <Zap size={14} className="text-game-accent" />
                </div>
              </div>
              <div className="bg-game-card p-4 rounded-3xl border border-white/5 shadow-inner">
                <p className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-1">Доход/сек</p>
                <div className="flex items-center gap-2 text-white">
                  <span className="text-xl font-black font-mono">{Math.floor(passiveIncome)}</span>
                  <TrendingUp size={14} className="text-green-500" />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'shop' && (
          <motion.div
            key="shop"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 overflow-y-auto pb-10 space-y-4 pr-1 scrollbar-hide"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-black uppercase tracking-tight">Магазин</h2>
              <div className="bg-white/5 px-3 py-1 rounded-lg text-[10px] font-bold text-gray-400">
                {UPGRADES.length} ITEMS AVAILABLE
              </div>
            </div>

            <div className="space-y-3">
              {UPGRADES.map(upgrade => (
                <UpgradeCard
                  key={upgrade.id}
                  upgrade={upgrade}
                  level={stats.upgrades[upgrade.id] || 0}
                  coins={stats.coins}
                  onBuy={buyUpgrade}
                />
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === 'stats' && (
          <motion.div
            key="stats"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 space-y-4"
          >
            <h2 className="text-2xl font-black uppercase tracking-tight mb-6">Статистика командира</h2>
            
            <div className="bg-game-card p-6 rounded-3xl border border-white/5 space-y-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <span className="text-gray-400 text-sm">Общее количество лаки коинов</span>
                <span className="font-mono font-bold text-white">{Math.floor(stats.totalEarned).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <span className="text-gray-400 text-sm">Уровень престижа</span>
                <span className="font-mono font-bold text-game-accent">{(stats.prestigeMultiplier * 100).toFixed(0)}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">Улучшения</span>
                <span className="font-mono font-bold text-white">
                  {Object.values(stats.upgrades).reduce((a: number, b: number) => a + b, 0)}
                </span>
              </div>
            </div>

            {/* Prestige Section */}
            <div className="bg-game-accent/10 border border-game-accent/20 p-6 rounded-3xl mt-8">
              <div className="flex items-center gap-3 mb-4 text-game-accent">
                < TrendingUp size={24} />
                <h3 className="font-black text-lg uppercase tracking-tight">Prestige Reset</h3>
              </div>
              <p className="text-sm text-gray-400 mb-6 leading-relaxed">
               Надо 1 лям манетки чтобы сбросить престиж
              </p>
              
              <div className="flex items-center justify-between bg-black/30 p-4 rounded-2xl mb-6 border border-white/5">
                <span className="text-xs text-gray-500 font-bold uppercase">Бонус за сброс</span>
                <span className="text-xl font-black text-green-400">+{prestigeBonusAvailable.toFixed(2)}x</span>
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handlePrestige}
                disabled={prestigeBonusAvailable <= 0}
                className={`w-full py-4 rounded-2xl font-black tracking-widest uppercase shadow-lg transition-all ${
                  prestigeBonusAvailable > 0 
                  ? 'bg-game-accent text-white shadow-game-accent/20' 
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                }`}
              >
                Сброс для силы!
              </motion.button>
            </div>
          </motion.div>
        )}

        {activeTab === 'leaderboard' && (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 overflow-y-auto pb-10 space-y-4 pr-1 scrollbar-hide"
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-black uppercase tracking-tight">Лидерборд</h2>
              <div className="bg-white/5 px-3 py-1 rounded-lg text-[10px] font-bold text-gray-400">
                TELEGRAM TOP
              </div>
            </div>

            {leaderboardLoading ? (
              <div className="text-sm text-gray-400">Загрузка рейтинга...</div>
            ) : (
              <div className="space-y-3">
                {leaderboard.map((player) => (
                  <div
                    key={player.user_id}
                    className={`p-4 rounded-2xl flex items-center gap-4 border border-white/5 ${
                      currentUserRank?.user_id === player.user_id
                        ? 'bg-game-accent/20 border-game-accent/40'
                        : 'bg-game-card'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-base border border-white/10 bg-black/20">
                      #{player.rank}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-white flex items-center gap-2">
                        <Trophy size={14} className="text-game-gold" />
                        @{player.telegram_username}
                      </p>
                      <p className="text-xs text-gray-500">Тапов: {Number(player.total_taps).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black font-mono text-game-gold">
                        {Number(player.balance).toLocaleString()}
                      </p>
                      <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tighter">Coins</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {currentUserRank && (
              <div className="mt-6 p-4 rounded-2xl border border-game-accent/30 bg-game-accent/10">
                <p className="text-xs text-gray-400 mb-1 uppercase font-bold">Твоя позиция</p>
                <p className="font-bold text-white">
                  #{currentUserRank.rank} - @{currentUserRank.telegram_username}
                </p>
                <p className="text-sm text-gray-300">
                  Баланс: {Number(currentUserRank.balance).toLocaleString()}
                </p>
              </div>
            )}
          </motion.div>
        )}

      </AnimatePresence>

      <Navigation currentTab={activeTab} setTab={setActiveTab} />
      
      {/* Background Decor */}
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[30%] bg-blue-600/20 blur-[120px] pointer-events-none pulse-light" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[30%] bg-amber-600/20 blur-[120px] pointer-events-none pulse-light" />
        </div>
      </div>
    </div>
  );
}
