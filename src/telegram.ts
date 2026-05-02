export interface TelegramUser {
  id: string;
  username: string;
}

export function getTelegramInitData(): string | null {
  const telegram = (window as any)?.Telegram?.WebApp;
  const initData = telegram?.initData;
  return initData ? String(initData) : null;
}

export function getTelegramUser(): TelegramUser | null {
  const telegram = (window as any)?.Telegram?.WebApp;
  const user = telegram?.initDataUnsafe?.user;

  if (user?.id) {
    return {
      id: String(user.id),
      username: user.username ? String(user.username) : `user_${user.id}`,
    };
  }

  // Fallback for browser testing outside Telegram
  return {
    id: 'local-dev-user',
    username: 'local_dev',
  };
}

