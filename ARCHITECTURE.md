# 🏗️ Krikbuzz Live: Architecture

The system architecture, data model, core flows, trade-offs and scaling strategy.

## 1. System Architecture

```mermaid
flowchart LR
    C[React Client]
    A[Express API]
    H[WebSocket Hub]
    S[Match Simulator]
    D[(MongoDB)]
    G[Gemini API]
    R[(Redis - optional)]

    C -->|REST /api| A
    C <-->|WebSocket /ws| H
    S -->|Store deliveries| D
    S -->|Broadcast events| H
    A -->|Read and write| D
    A -->|Chat events| H
    H -->|Load missed balls| D
    A -->|Questions and moderation| G
    S -->|Commentary and summaries| G
    H <-.->|Pub/Sub| R
```

A single Node.js service hosts the REST API, the WebSocket hub, the match simulator and the built React frontend. MongoDB Atlas stores the data. Redis is optional and connects multiple instances.

## 2. Data Model

| Collection   | Description                                    | Unique index                               |
| ------------ | ---------------------------------------------- | ------------------------------------------ |
| matches      | Match id, title, latest innings summary        | matchId                                    |
| balls        | Deliveries, running score, wickets, commentary | matchId + seq                              |
| users        | Name, email, password hash, Google id, role    | email                                      |
| predictions  | Selected bucket and awarded points             | userId + matchId + gameNo + innings + over |
| chatmessages | User id, display name, message text            | None                                       |

## 3. Core Flows

### 3.1 Live Match Simulation

About every two seconds the simulator:

1. Picks the outcome of the ball
2. Updates the match state
3. Stores the delivery in MongoDB
4. Broadcasts it through the WebSocket hub

Only legal deliveries count towards the over.

### 3.2 Reconnection and Replay

1. The client reconnects with the last `seq` it received
2. The server buffers new live deliveries
3. It loads the missed deliveries from MongoDB
4. It sends them in sequence, then sends the buffered ones

A per-socket last-sequence check prevents duplicates. The client also reconnects if it detects a gap or receives nothing for eight seconds.

### 3.3 Authentication and Authorization

Users sign in with email and password, or with Google through Firebase. For Google, the server verifies the Firebase ID token. In both cases the server issues its own JWT. Roles are read from the database, never trusted from the client.

### 3.4 Predictions and Leaderboard

Fans predict the runs in the next over: **0-5**, **6-10** or **11+**.

- The server locks an over before saving its first delivery
- A unique index allows one prediction per fan per over
- Points after the over: 10 for the correct bucket, 3 for an adjacent one, otherwise 0
- Unscored predictions are recovered after a server restart

### 3.5 Ask the Match

1. Common questions are matched by rules
2. Other questions are classified by Gemini
3. The application calculates the answer from stored balls
4. Unsupported questions are refused

The model never calculates a statistic, so it cannot invent one. Voice input uses the browser's speech recognition and the same endpoint.

### 3.6 AI Commentary

Commentary is processed separately from ball delivery, so AI response time never delays the scoreboard.

- Generated in batches of ten deliveries
- A daily call limit protects the Gemini quota
- Lines containing numbers outside player names are rejected
- A template is used when Gemini is unavailable

### 3.7 Innings Summary

When an innings ends, the application calculates three highlights from stored deliveries and Gemini writes a short summary without numbers. A template is used if Gemini is unavailable.

### 3.8 Chat Moderation

1. Rate limit of five messages per ten seconds per user
2. Word list check
3. Gemini check

Blocked messages receive HTTP 422.

### 3.9 Multiple Instances with Redis

When `REDIS_URL` is set, live events, the open prediction over and viewer presence are shared through Redis Pub/Sub. Only one instance runs the simulator. Without Redis, events go directly to locally connected clients.

### 3.10 Offline Scorecard (PWA)

A service worker caches the application, and the latest scorecard and leaderboard are saved in local storage. Live updates, chat, predictions and Ask the Match need a connection.

## 4. Trade-offs and Limitations

| Area                | Trade-off                                              |
| ------------------- | ------------------------------------------------------ |
| Email verification  | Not implemented, so signup issues a token immediately  |
| Token storage       | JWT in localStorage is exposed if there is an XSS flaw |
| Rate limiting       | In memory, so counted separately per instance          |
| Deployment          | One instance without Redis                             |
| AI commentary       | Can arrive about 25 seconds after the ball             |
| Gemini quota        | Limits can temporarily affect AI features              |
| Moderation fallback | The word list alone cannot catch every kind of abuse   |

## 5. Scaling to 100,000 Fans

The single Node.js process holding every WebSocket connection would be the first bottleneck, followed by database load when many clients reconnect at once. Redis Pub/Sub support already provides a base for horizontal scaling.

1. **Horizontal scaling:** multiple instances behind a load balancer
2. **Reconnect optimization:** cache recent deliveries to reduce MongoDB queries
3. **Distributed rate limiting:** move counters into Redis
4. **Simulator availability:** leader election so exactly one simulator stays active
5. **Database optimization:** review indexes, queries and connection pooling
6. **Monitoring:** central logs, metrics and alerts
