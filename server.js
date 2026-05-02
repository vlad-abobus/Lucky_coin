import express from 'express';
import dotenv from 'dotenv';
import pg from 'pg';
import cors from 'cors';
import crypto from 'crypto';

dotenv.config();

const { Pool } = pg;
const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN || '';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is required. Example: postgres://user:pass@host:5432/dbname');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PG_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

const app = express();
app.use(cors());
app.use(express.json());

function buildDataCheckString(params) {
  return [...params.entries()]
    .filter(([key]) => key !== 'hash')
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');
}

function parseInitDataUser(initData) {
  const params = new URLSearchParams(initData);
  const userRaw = params.get('user');
  if (!userRaw) return null;
  try {
    return JSON.parse(userRaw);
  } catch {
    return null;
  }
}

function validateTelegramInitData(initData) {
  if (!telegramBotToken) return false;
  if (!initData) return false;

  const params = new URLSearchParams(initData);
  const receivedHash = params.get('hash');
  if (!receivedHash) return false;

  const authDate = Number(params.get('auth_date') || 0);
  if (!Number.isFinite(authDate)) return false;

  const nowSeconds = Math.floor(Date.now() / 1000);
  const maxAgeSeconds = Number(process.env.TELEGRAM_INIT_DATA_MAX_AGE_SECONDS || 86400);
  if (authDate <= 0 || nowSeconds - authDate > maxAgeSeconds) return false;

  const dataCheckString = buildDataCheckString(params);
  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(telegramBotToken).digest();
  const computedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  const received = Buffer.from(receivedHash, 'hex');
  const computed = Buffer.from(computedHash, 'hex');
  if (received.length !== computed.length) return false;
  return crypto.timingSafeEqual(received, computed);
}

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      user_id TEXT PRIMARY KEY,
      telegram_username TEXT,
      balance BIGINT NOT NULL DEFAULT 0,
      total_taps BIGINT NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS telegram_username TEXT
  `);
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/telegram/tap', async (req, res) => {
  const {
    user_id: rawUserId,
    amount: rawAmount,
    telegram_username: rawTelegramUsername,
    init_data: rawInitData,
  } = req.body ?? {};

  const userId = String(rawUserId ?? '').trim();
  const amount = Number.isFinite(rawAmount) ? Math.max(1, Math.floor(rawAmount)) : 1;
  const telegramUsername = String(rawTelegramUsername ?? '').trim() || null;
  const initData = String(rawInitData ?? '').trim();

  if (!userId) {
    return res.status(400).json({
      ok: false,
      error: 'user_id is required',
    });
  }

  const isLocalDevUser = userId === 'local-dev-user';
  const allowLocalBypass = process.env.ALLOW_INSECURE_LOCAL === 'true';
  const initDataValid = validateTelegramInitData(initData);

  if (!initDataValid) {
    if (!(allowLocalBypass && isLocalDevUser)) {
      return res.status(401).json({
        ok: false,
        error: 'invalid_telegram_init_data',
      });
    }
  } else {
    const initDataUser = parseInitDataUser(initData);
    if (!initDataUser?.id || String(initDataUser.id) !== userId) {
      return res.status(401).json({
        ok: false,
        error: 'telegram_user_mismatch',
      });
    }
  }

  try {
    const result = await pool.query(
      `
      INSERT INTO users (user_id, telegram_username, balance, total_taps, created_at, updated_at)
      VALUES ($1, $2, $3, 1, NOW(), NOW())
      ON CONFLICT (user_id) DO UPDATE
      SET balance = users.balance + EXCLUDED.balance,
          total_taps = users.total_taps + 1,
          telegram_username = COALESCE(EXCLUDED.telegram_username, users.telegram_username),
          updated_at = NOW()
      RETURNING user_id, telegram_username, balance, total_taps, updated_at
      `,
      [userId, telegramUsername, amount]
    );

    return res.json({
      ok: true,
      user: result.rows[0],
    });
  } catch (error) {
    console.error('Tap query failed:', error.message);
    return res.status(500).json({ ok: false, error: 'db_query_failed' });
  }
});

app.get('/api/telegram/leaderboard', async (req, res) => {
  const rawLimit = Number(req.query.limit);
  const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(100, Math.floor(rawLimit))) : 20;
  const initData = String(req.query.init_data ?? '').trim();
  const initDataValid = validateTelegramInitData(initData);
  const initDataUser = initDataValid ? parseInitDataUser(initData) : null;

  let currentUserId = initDataUser?.id ? String(initDataUser.id) : null;

  if (!initDataValid) {
    const allowLocalBypass = process.env.ALLOW_INSECURE_LOCAL === 'true';
    const fallbackUserId = String(req.query.user_id ?? '').trim();
    const isLocalDevUser = fallbackUserId === 'local-dev-user';

    if (!(allowLocalBypass && isLocalDevUser)) {
      return res.status(401).json({
        ok: false,
        error: 'invalid_telegram_init_data',
      });
    }

    currentUserId = fallbackUserId || null;
  }

  try {
    const leaderboardResult = await pool.query(
      `
      SELECT
        user_id,
        COALESCE(NULLIF(telegram_username, ''), CONCAT('user_', user_id)) AS telegram_username,
        balance,
        total_taps,
        RANK() OVER (ORDER BY balance DESC, total_taps DESC, updated_at ASC) AS rank
      FROM users
      ORDER BY balance DESC, total_taps DESC, updated_at ASC
      LIMIT $1
      `,
      [limit]
    );

    let currentUser = null;

    if (currentUserId) {
      const currentUserResult = await pool.query(
        `
        SELECT *
        FROM (
          SELECT
            user_id,
            COALESCE(NULLIF(telegram_username, ''), CONCAT('user_', user_id)) AS telegram_username,
            balance,
            total_taps,
            RANK() OVER (ORDER BY balance DESC, total_taps DESC, updated_at ASC) AS rank
          FROM users
        ) ranked
        WHERE user_id = $1
        `,
        [currentUserId]
      );

      currentUser = currentUserResult.rows[0] ?? null;
    }

    return res.json({
      ok: true,
      leaderboard: leaderboardResult.rows,
      currentUser,
    });
  } catch (error) {
    console.error('Leaderboard query failed:', error.message);
    return res.status(500).json({ ok: false, error: 'db_leaderboard_failed' });
  }
});

const port = Number(process.env.PORT || 8080);
initDb()
  .then(() => {
    console.log('PostgreSQL connected and initialized');
    app.listen(port, () => {
      console.log(`API server running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('Failed to initialize PostgreSQL:', error.message);
    process.exit(1);
  });
