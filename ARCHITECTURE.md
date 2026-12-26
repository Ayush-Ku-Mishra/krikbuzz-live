# Architecture

## System Diagram

```mermaid
flowchart LR
  C[React Client] -->|REST API| A[Express API]
  C <-->|WebSocket| H[WebSocket Hub]
  S[Match Simulator] --> D[(MongoDB)]
  S --> H
  A --> D
  H --> D
  A --> G[Gemini API]
  S --> G
```

One Node.js service runs the Express API, WebSocket hub and match simulator. It also serves the built React client.

## Data Model

| Collection   | Purpose                                    | Unique Index                               |
| ------------ | ------------------------------------------ | ------------------------------------------ |
| matches      | Match ID and title                         | matchId                                    |
| balls        | Deliveries, scores, wickets and commentary | matchId + seq                              |
| users        | User details, password hash and role       | email                                      |
| predictions  | User predictions and awarded points        | userId + matchId + gameNo + innings + over |
| chatmessages | Fan messages and user information          | No unique index                            |

## Key Flows

### Live Match Simulation

The simulator generates deliveries, calculates the updated match state, stores each ball in MongoDB and broadcasts it to connected clients.

### WebSocket Reconnection

The client reconnects using its last received sequence number (`seq`).

The server loads missed deliveries from MongoDB, sends them in sequence order and then flushes newly received live deliveries.

A per-socket sequence check prevents duplicate delivery messages.

### Predictions

Users predict the total runs in an upcoming over:

- 0-5 runs
- 6-10 runs
- 11+ runs

The server controls which over is open for predictions and prevents duplicate predictions.

After an over ends, points are calculated:

- Correct bucket: 10 points
- Adjacent bucket: 3 points
- Incorrect bucket: 0 points

### Ask the Match

Gemini classifies supported cricket questions. Application code calculates answers using stored match data.

Unsupported questions are refused rather than answered using invented statistics.

### AI Commentary

Deliveries are grouped into batches for Gemini commentary generation.

Commentary is saved against the corresponding ball and broadcast separately from the live ball event, so AI generation does not need to block the live feed.

A template fallback is used when AI commentary is unavailable.

### Chat Moderation

Chat messages are rate-limited and checked by the moderation service.

Messages rejected by moderation return HTTP 422.

## Trade-offs

- No email verification; signup returns an authentication token immediately.
- Authentication tokens are stored in localStorage.
- Login limiting and prediction state use in-memory data.
- The current deployment is designed around one application instance.
- Batched AI commentary can arrive a few seconds after the delivery.
- Gemini availability and quota limits can affect AI functionality.
- Moderation has a word-list fallback when Gemini is unavailable.

## Scaling to 100,000 Fans

The single Node.js process and its WebSocket connections would become an early scaling limitation.

Possible improvements:

1. Run multiple application instances.
2. Introduce Redis Pub/Sub for cross-instance event broadcasting.
3. Cache recent match deliveries.
4. Optimize MongoDB indexes and reconnect queries.
5. Add horizontal scaling and load balancing.
