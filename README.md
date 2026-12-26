# Krikbuzz Live

A mobile-first live cricket match centre with ball-by-ball scores, predictions, leaderboard, fan chat and AI.

**Live:** https://krikbuzz-live-7ndp.onrender.com

## Test logins

| Role  | Email               | Password |
| ----- | ------------------- | -------- |
| Fan   | FILL                | FILL     |
| Admin | admin@krikbuzz.test | FILL     |

## Stack

React (Vite), Tailwind CSS, Node.js, Express, WebSocket (`ws`), MongoDB Atlas (Mongoose), JWT, Firebase Authentication (Google login), Gemini API, Redis (optional), Render.

## Setup

Requires Node.js 20.19+ and a MongoDB connection string.

1. `git clone https://github.com/Ayush-Ku-Mishra/krikbuzz-live`
2. `cd krikbuzz-live`
3. Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`, then fill them in. `REDIS_URL` is optional.
4. `npm run build`
5. `npm start` (port 5000 by default)

For frontend development, keep the backend running and use `npm run dev --prefix client`.

## Tests

Run `node --test` inside `server`. The live tests need a running server and database.

**Load test (live link):** `node server/scripts/loadtest.mjs`. In two runs, 50 of 50 clients received every ball in order, the worst gap between clients was 310 ms, and replay of 20 missed balls was correct.

## Scaling with Redis

Set `REDIS_URL`, run one instance normally and a second with `PORT=5001 RUN_SIMULATOR=false`. The live deployment runs one instance without Redis. Rate limits are counted per instance.

## Feature status

| Feature                                      | Status                    |
| -------------------------------------------- | ------------------------- |
| Email/password auth with fan and admin roles | Done                      |
| Google login                                 | Done                      |
| Ball storage and scoreboard                  | Done                      |
| WebSocket live feed and reconnect replay     | Done                      |
| Over predictions and leaderboard             | Done                      |
| Chat rate limiting and moderation            | Done                      |
| AI commentary and Ask the match              | Done                      |
| Responsive interface                         | Done                      |
| AI innings summary                           | Done                      |
| Redis pub/sub across 2 instances             | Done (tested locally)     |
| Offline scorecard (PWA)                      | Done                      |
| Voice "Ask the match"                        | Done (supported browsers) |
| Push notifications                           | Not built                 |

## AI usage log

| Area                      | How AI (Claude) was used            | My part                                                              |
| ------------------------- | ----------------------------------- | -------------------------------------------------------------------- |
| Architecture              | Planned the structure               | Chose the stack, reviewed the plan                                   |
| Backend and frontend code | Wrote first versions of much of it  | Integrated, tested and changed it                                    |
| UI design                 | Wrote components from my references | Directed the design, adjusted layouts                                |
| Debugging                 | Helped diagnose errors              | Reproduced and verified fixes                                        |
| Review                    | Fixed issues I raised               | Raised byes/leg-byes, 3 s timing, multiple instances, state snapshot |

The app uses Gemini for commentary, innings summaries, question classification and chat moderation.
