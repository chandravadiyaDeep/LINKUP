# LINKUP Realtime Server

Node.js 20+ / Express / Socket.IO room service. **All room and score state is volatile process memory.** No database, Redis or persistent adapter is used.

## Run

```bash
npm install
npm run dev
```

Health check: `GET http://localhost:4000/health`.

## Events

Client → server:
- `room:create` { gameId, nickname }
- `room:join` { code, nickname }
- `game:start`
- `game:answer` { choice? , answer? }
- `game:next`
- `room:leave`

Server → client:
- `session:ready`
- `room:created` / `room:joined`
- `room:state`
- `game:round`
- `game:answer:received`
- `game:reveal` / `game:finished`
- `server:error`

## Current server milestone limitations

This is an early server foundation, not yet a hardened public launch:
- Two Truths, One Lie currently uses a curated statement pack and a single lie-choice submission path; storyteller authoring and peer voting remain to be completed.
- Session reconnection tokens are generated but reconnect flow is not yet implemented.
- Host handover is in-memory only; host token authorization and abuse-rate controls need further hardening.
- Client integration and end-to-end multi-device tests are still required.
- Set `ALLOWED_ORIGINS` to the exact deployed frontend origin(s) before production. Wildcard is only a development default.
- A process restart intentionally clears active rooms.
