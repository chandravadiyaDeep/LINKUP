# LINKUP — GitHub Pages / Database-Free Architecture

## Hosting constraint
GitHub Pages serves static HTML, CSS, JavaScript and assets. It cannot execute Node.js, Socket.IO, WebSocket application servers or in-memory server processes. The published site must work as a static client.

## Current implementation
- Static client: `index.html`, `styles.css`, `app.js`.
- Browser-generated temporary nickname.
- Local preview room and game rounds.
- Session state held in JavaScript memory only.
- No database or durable player data.
- GitHub Actions publishes the static root to GitHub Pages.

## Planned cross-device multiplayer: WebRTC + PeerJS
1. Host browser creates a PeerJS peer with a high-entropy room identifier.
2. Invite link carries the identifier guests need to connect.
3. PeerJS Cloud (or a separately hosted PeerServer) brokers initial discovery/signaling.
4. Gameplay messages then flow over WebRTC data channels directly between browsers; TURN may relay traffic on restrictive networks.
5. Host browser temporarily coordinates room state, rounds, timer and scores in RAM.
6. Guests submit private answers to the host; host broadcasts reveal and leaderboard updates.
7. Closing/reloading the host ends the room. No persistent recovery or database is involved.

This is database-free, not infrastructure-free. Signaling and sometimes TURN are external network dependencies. The shared PeerJS Cloud is not a production reliability guarantee.

## Trust and security
A browser-hosted room is not a trusted server. The host can manipulate its own state, so scores are suitable for casual private rooms only. Validate messages, cap payload sizes, reject duplicate/late actions, render nicknames as text, and never reveal private answers early. Do not use host-computed scores for prizes or high-stakes rankings.

## Temporary data
Keep nickname, answers, scores, room state and connections in memory only. No localStorage, IndexedDB, cookies or analytics identity is required for the core game.

## Deployment
The workflow at `.github/workflows/pages.yml` deploys the repository root. In repository Settings → Pages, select **GitHub Actions** as the source.

## Explicit non-goals
No database, login, permanent profiles, global leaderboard, durable match history, server-side room persistence or room restoration after host closure.
