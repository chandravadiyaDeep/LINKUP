# LINKUP — Delivery Roadmap

## Phase 0 — GitHub Pages foundation
- Responsive static lobby and local game previews.
- Browser-generated guest nickname.
- Automatic GitHub Pages deployment workflow.
- Database-free architecture documentation.

## Phase 1 — Browser-to-browser rooms
- Integrate PeerJS/WebRTC into the static client.
- Host creates a high-entropy room peer ID and shareable invite URL.
- Guests connect directly to host browser.
- Host keeps temporary room/player state in memory.
- Connection status, disconnect handling and host-left behavior.
- Test direct connections and TURN-relayed connections across networks.

## Phase 2 — Four synchronized games
- Emoji Decode: private answers and simultaneous reveal.
- Majority Mind: simultaneous choices and majority/tie scoring.
- Word Chaos: timed answers and host-received ordering.
- Two Truths, One Lie: storyteller rotation, private lie selection, peer voting and reveal.
- Validate payloads, duplicate submissions and round phases.

## Phase 3 — Competitive experience
- Live room leaderboard, champion, runner-up and third place.
- Streaks, comeback moments and final results.
- Rematch and switch-game flows.
- Reconnect grace period while host room remains alive.
- Responsive mobile/tablet/desktop QA.

## Phase 4 — Launch checks
- Verify GitHub Pages deployment.
- Test 2–8 devices and browsers.
- Test restrictive NATs and TURN fallback.
- Accessibility, privacy and moderation review.
- Review ad-provider policies before monetization.

## Release gate
Do not call multiplayer complete until separate devices can join one room and finish all four synchronized games. The current preview is local-only.
