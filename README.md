<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/c5b79724-a84a-44cb-beb7-012bd8c0b7bf

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
4. On Windows, you can run everything with one file: `start-all.bat`

## Telegram tap backend

Run API server:

`npm run server`

Endpoints:

- `GET /api/health` - server healthcheck
- `POST /api/telegram/tap` - apply tap for user and persist to PostgreSQL
- `GET /api/telegram/leaderboard?limit=20&init_data=<Telegram.WebApp.initData>` - leaderboard from DB with rank

Request body:

`{ "user_id": "123456", "telegram_username": "my_telegram", "amount": 1, "init_data": "<Telegram.WebApp.initData>" }`

Response example:

`{ "ok": true, "user": { "user_id": "123456", "balance": 42, "total_taps": 10, "updated_at": "..." } }`

Required env for backend:

- `DATABASE_URL` - PostgreSQL connection string
- `PG_SSL=true` if your provider requires SSL
- `VITE_API_BASE_URL` - frontend API URL (example: `http://localhost:8080`)
- `TELEGRAM_BOT_TOKEN` - required to verify Telegram WebApp `initData` signature
- `ALLOW_INSECURE_LOCAL=true` - optional local-only bypass for non-Telegram browser tests

## Custom coin and upgrade images

You can replace visual assets with your own PNG files:

- Coins: `public/images/coins/coin_bronze.png`, `coin_silver.png`, `coin_gold.png`, `coin_diamond.png`, `coin_grandmaster.png`
- Upgrades: `public/images/upgrades/strong_finger.png`, `heavy_hammer.png`, `power_drill.png`, `small_mine.png`, `farm.png`, `factory.png`, `bank.png`

If an image is missing, the UI automatically falls back to emoji/icon rendering.
