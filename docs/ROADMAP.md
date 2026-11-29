# LINKUP — Delivery Roadmap

## Phase 0 — Clean foundation (current)

- Replace legacy repository contents with LINKUP.
- Establish responsive visual system and game-selection lobby.
- Add temporary guest nickname flow and sample local game previews.
- Document architecture, game loops, scoring and privacy rules.

## Phase 1 — Real room engine

- Build Node.js + Socket.IO server.
- Volatile in-memory room and player manager.
- Create/join/leave, host controls, room codes and invite links.
- Reconnect grace period and cleanup.
- Add schema validation, capacity checks and rate limiting.

## Phase 2 — Complete game engines

- Emoji Decode: curated prompt bank, simultaneous submissions and reveal.
- Majority Mind: private choices, majority/tie calculation and scoring.
- Word Chaos: server-authoritative word scramble and fastest-correct scoring.
- Two Truths, One Lie: storyteller rotation, private lie selection, voting and reveal.
- Unit tests for all scoring and phase transitions.

## Phase 3 — Competitive UX

- Live leaderboard and ranking transitions.
- Champion, runner-up, streaks, comeback moments and end-of-match screen.
- Switch game, rematch and host handover.
- Sound and motion preferences; reduced-motion support.

## Phase 4 — QA and launch

- Test on small mobile, large mobile, tablet and desktop viewports.
- Test 2–8 clients, reconnects, duplicate submissions, timeouts and malicious payloads.
- Load-test room creation and event throughput.
- Configure static frontend and WebSocket server hosting.
- Add basic aggregate operational metrics without persistent player identifiers.
- Review privacy, accessibility and ad-provider requirements before monetization.

## Release gate

Do not call the product multiplayer-ready until separate devices can create/join the same room and complete all four games with server-authoritative scoring. The current local preview is intentionally not represented as live multiplayer.
