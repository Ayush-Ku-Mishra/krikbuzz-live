# Architecture

## System diagram

```mermaid
flowchart LR
  C[React client] -->|REST /api| A[Express API]
  C <-->|WebSocket /ws| H[WebSocket hub]
  S[Match simulator] --> D[(MongoDB)]
  S --> H
  A --> D
  A --> H
  H --> D
  A --> G[Gemini API]
  S --> G
  H <-.->|optional pub/sub| R[(Redis)]
```

One Node.js service runs the Express API, WebSocket hub and match simulator, and serves the built React client.

## Data model

| Collection   | Holds                                          | Unique index                               |
| ------------ | ---------------------------------------------- | ------------------------------------------ |
| matches      | Match id, title, latest innings summary        | matchId                                    |
| balls        | Deliveries, running score, wickets, commentary | matchId + seq                              |
| users        | Name, email, password hash, Google id, role    | email                                      |
| predictions  | Chosen bucket and awarded points               | userId + matchId + gameNo + innings + over |
| chatmessages | User, name, message text                       | none                                       |

## Key flows

### Live match

The simulator bowls a ball about every 2 seconds, calculates the new match state, stores the ball in MongoDB and then broadcasts it. Only legal deliveries count towards overs.

### Reconnection

The client reconnects with the last `seq` it received. The server holds new live balls in a buffer, loads the missed balls from MongoDB, sends them in order, then sends the buffer. A per-socket last `seq` removes duplicates. The client also reconnects if it sees a gap or hears nothing for 8 seconds.

### Authentication

Users sign in with email and password or with Google. The server verifies the Google (Firebase) ID token and issues its own JWT. Roles are read from the database, never from the request.

### Predictions

Fans predict the runs in the next over: 0-5, 6-10 or 11+. The server locks an over before saving its first ball, and a unique index allows one prediction per fan per over. When the over ends: 10 points for the right bucket, 3 for an adjacent one, otherwise 0. Unscored predictions are recovered after a restart.

### Ask the match

Common questions are matched by rules. Others are classified by Gemini. In both cases code calculates the answer from stored balls, so the model never produces a number. Unsupported questions are refused. Voice input uses the browser's speech recognition and the same endpoint.

### AI commentary

Balls are sent first, and commentary follows separately, so AI never delays the feed. Balls are batched in tens, with a daily call limit to protect the quota. Lines containing numbers outside player names are rejected. A template is used when AI is unavailable.

### Innings summary

When an innings ends, code calculates three highlights from stored balls. Gemini writes a short text without numbers, with a template fallback.

### Chat moderation

Messages are rate limited to 5 per 10 seconds per user, checked against a word list and then by Gemini. Blocked messages return HTTP 422.

### Multiple instances

With `REDIS_URL` set, live events, the open prediction over and viewer presence are shared between instances through Redis pub/sub. Only one instance runs the simulator. Without Redis, events are delivered directly.

### Offline scorecard

A service worker caches the app, and the last scorecard and leaderboard are saved in the browser. Chat, predictions and Ask need a connection.

## Trade-offs

- No email verification, so signup returns a token immediately.
- The token is kept in localStorage: simple, but exposed if there is an XSS flaw.
- Rate limits are kept in memory, so they are counted per instance.
- The live deployment runs one instance without Redis.
- Batched commentary arrives some seconds after the ball.
- Gemini quota limits affect AI features.
- If Gemini is unavailable, moderation relies on the word list, which misses some abuse.

## Scaling to 100,000 fans

The single Node.js process holding every socket would break first, followed by database load when many fans reconnect at once. Redis pub/sub is already supported. Further steps:

1. Run several instances behind a load balancer.
2. Cache recent balls so reconnects don't all hit MongoDB.
3. Move rate limits into Redis.
4. Add failover for the single simulator.
