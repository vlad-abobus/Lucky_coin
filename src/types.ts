export enum UpgradeType {
  TAP = 'TAP',
  PASSIVE = 'PASSIVE',
}

export interface Upgrade {
  id: string;
  name: string;
  description: string;
  type: UpgradeType;
  basePrice: number;
  baseValue: number; // Value added per level
  icon: string;
  image?: string;
}

export interface UserStats {
  coins: number;
  totalEarned: number;
  tapLevel: number;
  upgrades: Record<string, number>;
  lastOnline: number;
  prestigeMultiplier: number;
}

export interface GameState extends UserStats {
  tapPower: number;
  passiveIncome: number;
  currentTier: CoinTier;
}

export interface CoinTier {
  name: string;
  threshold: number;
  color: string;
  label: string;
  image?: string;
}

export interface LeaderboardUser {
  user_id: string;
  telegram_username: string;
  balance: number;
  total_taps: number;
  rank: number;
}
