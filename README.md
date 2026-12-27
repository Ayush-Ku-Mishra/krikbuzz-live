# 🏏 Krikbuzz Live

A mobile-first live cricket match centre featuring ball-by-ball scores, match predictions, leaderboards, fan chat and AI-powered cricket insights.

🔗 **Live Demo:** https://krikbuzz-live-7ndp.onrender.com

## Test Accounts

| Role  | Email               | Password     |
| ----- | ------------------- | ------------ |
| Fan   | fan@krikbuzz.test   | FanDemo@2026 |
| Admin | admin@krikbuzz.test | Ram@123      |

## 🛠️ Tech Stack

| Category       | Technologies                                                         |
| -------------- | -------------------------------------------------------------------- |
| Frontend       | React, Vite, Tailwind CSS                                            |
| Backend        | Node.js, Express.js                                                  |
| Real-time      | WebSocket (`ws`)                                                     |
| Database       | MongoDB Atlas, Mongoose                                              |
| Authentication | JWT, bcrypt password hashing, Firebase Authentication (Google Login) |
| AI             | Google Gemini API                                                    |
| Pub/Sub        | Redis (optional)                                                     |
| Deployment     | Render                                                               |

## 🚀 Getting Started

### Prerequisites

- Node.js 20.19 or later
- A MongoDB connection string
- Git

### Installation

1. Clone the repository and enter it:

   ```bash
   git clone https://github.com/Ayush-Ku-Mishra/krikbuzz-live.git
   cd krikbuzz-live
   ```

2. Copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`, then fill in the values. Redis is optional.

3. Install dependencies and build the frontend:

   ```bash
   npm run build
   ```

4. Start the application (port 5000 by default):

   ```bash
   npm start
   ```

### Frontend Development

Keep the backend running and execute:

```bash
npm run dev --prefix client
```

## 🧪 Testing

```bash
cd server
node --test
```

**Contract test (live link):** `node server/scripts/contract.mjs` checks the required endpoints. All 11 checks passed. It creates a test user, prediction and chat message on each run.

The live integration tests need a running server and database.

### Load Testing

Run from the project root against the deployed application:

```bash
node server/scripts/loadtest.mjs
```

Results from two runs:

- 50 of 50 clients received every ball in the correct order
- Worst observed gap between clients: 310 ms
- Replay of 20 missed balls was correct

## ⚡ Scaling with Redis

Redis Pub/Sub connects multiple server instances. Set `REDIS_URL` for both, run the first normally, and start the second without the simulator (PowerShell, inside `server`):

```powershell
$env:PORT="5001"; $env:RUN_SIMULATOR="false"; node src/server.js
```

The live deployment runs a single instance without Redis. Rate limits are kept per instance.

## 📋 Feature Status

| Feature                                                | Status                       |
| ------------------------------------------------------ | ---------------------------- |
| Email/password authentication with fan and admin roles | ✅ Done                      |
| Google authentication                                  | ✅ Done                      |
| Ball storage and live scoreboard                       | ✅ Done                      |
| WebSocket live feed and reconnect replay               | ✅ Done                      |
| Over predictions and leaderboard                       | ✅ Done                      |
| Chat rate limiting and moderation                      | ✅ Done                      |
| AI commentary and Ask the Match                        | ✅ Done                      |
| Responsive mobile-first interface                      | ✅ Done                      |
| AI innings summary                                     | ✅ Done                      |
| Redis Pub/Sub across two instances                     | ✅ Done (tested locally)     |
| Offline scorecard (PWA)                                | ✅ Done                      |
| Voice "Ask the Match"                                  | ✅ Done (supported browsers) |
| Push notifications                                     | ⏳ Not built                 |

## ⚠️ Known Limitations

The app uses Gemini's free tier. If the first model reaches its limit, it switches to a fallback model (Gemini 3.1 Flash Lite). Daily limits reset at midnight Pacific time (1:30 PM IST in December).

If both models are unavailable:

- Commentary and innings summaries use templates
- Chat moderation uses the word list only, so some abusive messages may get through
- Ask the Match answers common questions by rules and refuses the rest

Live scores, reconnect replay, predictions and the leaderboard do not depend on Gemini.

## 🤖 AI Usage and Contributions

AI tools (including Claude) were used as development assistants throughout the project.

| Area                 | AI assistance                            | My contribution                                                                   |
| -------------------- | ---------------------------------------- | --------------------------------------------------------------------------------- |
| Architecture         | Planned the application structure        | Selected the stack and reviewed the plan                                          |
| Backend and frontend | Wrote first versions of much of the code | Integrated, tested, modified and refined it                                       |
| UI/UX design         | Built components from my references      | Directed the design and refined layouts                                           |
| Debugging            | Helped diagnose errors                   | Reproduced issues and verified fixes                                              |
| Code review          | Addressed the issues I raised            | Raised byes and leg-byes, 3-second timing, multiple instances and state snapshots |

The application itself uses Gemini for commentary, innings summaries, question classification and chat moderation.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the design.
