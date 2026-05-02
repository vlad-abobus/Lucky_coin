import { motion } from 'motion/react';
import { Home, ShoppingCart, BarChart3, Trophy } from 'lucide-react';

interface NavigationProps {
  currentTab: string;
  setTab: (tab: string) => void;
}

export function Navigation({ currentTab, setTab }: NavigationProps) {
  const tabs = [
    { id: 'game', icon: Home, label: 'Game' },
    { id: 'shop', icon: ShoppingCart, label: 'Shop' },
    { id: 'stats', icon: BarChart3, label: 'Stats' },
    { id: 'leaderboard', icon: Trophy, label: 'Top' },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 h-20 bg-game-card/80 backdrop-blur-md border-t border-white/5 flex items-center justify-around px-2 pb-2 z-30">
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => setTab(tab.id)}
          className={`flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-xl transition-all ${
            currentTab === tab.id ? 'text-game-accent scale-110' : 'text-gray-500'
          }`}
        >
          <tab.icon size={22} className={currentTab === tab.id ? 'fill-game-accent/20' : ''} />
          <span className="text-[10px] font-bold uppercase tracking-wider">{tab.label}</span>
          {currentTab === tab.id && (
            <motion.div
              layoutId="nav-pill"
              className="absolute -top-1 w-1 h-1 bg-game-accent rounded-full shadow-[0_0_8px_#3b82f6]"
            />
          )}
        </button>
      ))}
    </div>
  );
}
