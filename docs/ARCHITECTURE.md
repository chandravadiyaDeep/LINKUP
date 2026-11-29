# LINKUP — Permanent Architecture

## 1. Product identity

LINKUP is a responsive, browser-based social party-game platform. The promise is: **One link. Everyone plays.** The audience is broad; the experience must work well on phones, tablets and desktop browsers.

## 2. Hard constraints

- No login or registration.
- No database of any kind.
- No permanent player profiles or score history.
- Guest nicknames are generated in the browser and editable.
- Room state, answers, timers, presence and scores are volatile.
- A server restart clears every active room. This is expected behavior, not a recovery incident.

## 3. System topology

```text
Mobile / Tablet / Desktop browsers
          │ Socket.IO over WebSocket
          ▼
LINKUP Node.js realtime server
          │
          ├── In-memory room Map
          ├── In-memory player Map per room
          ├── Authoritative round/game state
          ├── Server timers and scoring
          └── Room expiry / cleanup
```

The browser handles rendering, local nickname generation and input collection. The server validates every action and owns the authoritative room state. There is no persistent storage adapter, database, Redis, filesystem state store or analytics identity store in the core game architecture.

## 4. Volatile room model

A room exists only in process memory:

- room code: random, non-sequential code with collision checks.
- room secret: cryptographically random token for host/session authorization.
- host socket id and temporary host token.
- game id, phase, round number and settings.
- players: ephemeral session id, nickname, socket id, score, presence, ready state.
- round inputs and reveal state.
- creation and last-activity timestamps.

Do not log full room tokens, submitted answers, or personal information. Use an in-memory expiry timer and a periodic sweep as a backstop. Empty rooms expire quickly; all rooms have an absolute maximum lifetime. Restarting the server clears the Map.

## 5. Multiplayer lifecycle

1. Client connects and requests room creation.
2. Server validates nickname and selected game, generates code and host token, creates volatile room.
3. Host shares URL containing the room code or shares the code manually.
4. Guest connects, requests to join, and server validates capacity, phase and room expiry.
5. Server broadcasts a sanitized player roster.
6. Host starts the selected game when minimum player requirements are met.
7. Players submit one action per round. Server checks phase, deadline, payload size and duplicate submissions.
8. When all active players submit or the timer expires, server reveals results and calculates scores.
9. Server broadcasts the ordered room leaderboard.
10. Host starts next round or rematch. Room is removed on leave/expiry.

## 6. Reconnection

A short-lived random player token is issued on joining. The client may retain that token in session memory (or sessionStorage only if explicitly approved later) to reconnect after a transient network interruption. Tokens are room-scoped, expire with the room and are never used as a permanent identity. The server must prevent two concurrent active sockets from controlling one player.

## 7. Security and abuse controls

- Validate every event against a strict schema.
- Enforce server-side room capacity and game-specific minimum player counts.
- Rate-limit room creation, joining and submissions by socket/IP safeguards.
- Use cryptographically secure room codes/tokens; do not treat a short code as authentication.
- Host actions require host authorization.
- Clamp nickname length and strip control characters; render as text, never HTML.
- Do not accept arbitrary HTML or unrestricted user-generated questions in the initial release.
- Set payload and event frequency limits.
- Use heartbeat/ping and disconnect grace periods.
- Avoid open anonymous chat.

## 8. Hosting

The static client may use GitHub Pages or another static host. The Socket.IO service requires a long-lived Node.js process on a WebSocket-capable host. GitHub Pages cannot run the realtime server. Configure the client endpoint per environment; never embed secrets in frontend code.

## 9. Explicit non-goals

No database, SQL/NoSQL storage, durable leaderboards, user accounts, global rankings, persistent chat, permanent match history, or recovery of active rooms after a server restart.
