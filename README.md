# Krikbuzz Live

A mobile-first live cricket match centre featuring real-time ball-by-ball scores, predictions, leaderboard, fan chat and AI-powered match assistance.

**Live Demo:** https://krikbuzz-live-7ndp.onrender.com

## Stack

- React and Vite
- Node.js and Express
- WebSocket (`ws`)
- MongoDB Atlas and Mongoose
- JWT authentication and role-based access
- Firebase configuration
- Gemini API
- Render

## Features

- Live cricket match simulation and scoreboard
- Persistent ball-by-ball delivery history
- Real-time WebSocket updates and reconnect replay
- Over-based predictions and leaderboard
- Fan chat with rate limiting and moderation
- AI-generated cricket commentary
- Ask the Match for data-backed answers
- Responsive mobile and desktop interface

## Setup

Requirements: Node.js 20.19+ and a MongoDB connection string.

1. Clone the repository:

   `git clone https://github.com/Ayush-Ku-Mishra/krikbuzz-live`

2. Enter the project directory:

   `cd krikbuzz-live`

3. Copy `server/.env.example` to `server/.env`.

4. Copy `client/.env.example` to `client/.env`.

5. Fill in the required environment variables.

6. Install dependencies and build the application:

   `npm run build`

7. Start the application:

   `npm start`

The application runs on port 5000 by default.

For frontend development, keep the backend running and execute:

`npm run dev --prefix client`

## Tests

Run backend tests from the server directory:

`node --test`

The live integration tests require a running backend and database.

**Load test (live link):** `node server/scripts/loadtest.mjs`.

In two runs, 50 of 50 clients received every ball in order, the worst gap between clients was 310 ms, and replay of 20 missed balls was correct.

## Scaling

**Scaling (Redis pub/sub):** Set `REDIS_URL`, run one instance normally and a second with `PORT=5001 RUN_SIMULATOR=false`. The live deployment runs one instance without Redis. Rate limits are still counted per instance.

## Feature Status

| Feature                                  | Status           |
| ---------------------------------------- | ---------------- |
| Email/password authentication and roles  | Done             |
| Google login                             | Not yet verified |
| Ball storage and scoreboard              | Done             |
| WebSocket live feed and reconnect replay | Done             |
| Over predictions and leaderboard         | Done             |
| Chat rate limiting and moderation        | Done             |
| AI commentary                            | Done             |
| Ask the Match                            | Done             |
| Responsive interface                     | Done             |
| Redis scaling (Pub/Sub)                  | Done             |
| AI innings summary                       | Not built        |
| Push notifications and PWA               | Not built        |
| Voice-based Ask the Match                | Not built        |

## AI Usage

The project uses AI assistance during development for architecture planning, implementation guidance, debugging and code review.

The developer's contributions include choosing the project direction and stack, integrating components, testing functionality, reviewing changes and making implementation decisions.

The application uses Google's Gemini API for cricket commentary, question classification and chat moderation.

## Deployment

The application is deployed as a single Render Web Service. It serves the built React frontend, Express APIs and WebSocket connection.

Live URL: https://krikbuzz-live-7ndp.onrender.com
