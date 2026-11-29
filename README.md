# LINKUP

**One link. Everyone plays.** A responsive, no-login party-game platform for quick multiplayer games with friends.

## Product scope

LINKUP brings four social mini-games into one game lobby:

1. **Emoji Decode** — decode emoji clues.
2. **Two Truths, One Lie** — identify the false statement and, in multiplayer rounds, bluff your friends.
3. **Word Chaos** — solve scrambled words before the timer runs out.
4. **Majority Mind** — predict the answer most players will choose.

The experience is designed for mobile, tablet and desktop. Players get temporary funny nicknames, create or join rooms, compete on a shared room leaderboard, earn points and play rematches.

## Permanent architecture: database-free multiplayer

- No login, registration, user profiles or database.
- The browser creates a temporary guest identity and nickname.
- A Node.js server using Socket.IO manages rooms and game state in RAM.
- The server is the authority for round transitions, timers and scores.
- Room data disappears when rooms expire or the server restarts.
- No persistent player history or global leaderboard.
- Clients reconnect with a short-lived room/session token while the room is alive.

**Important:** browser memory by itself cannot synchronize players on different devices. The production multiplayer build therefore needs a small WebSocket server. It is not a database and must not write room/player state to persistent storage. A server restart intentionally ends active rooms.

## Repository structure

```text
LINKUP/
├── index.html                 # Responsive game lobby shell
├── styles.css                 # Mobile/tablet/desktop styling
├── app.js                     # Guest identity and local gameplay preview
├── server/
│   ├── package.json
│   └── src/
│       ├── index.js            # Socket.IO server and room lifecycle
│       ├── rooms.js            # In-memory room manager
│       ├── games.js            # Game rules and scoring
│       └── questions.js        # Curated question bank
├── docs/
│   ├── ARCHITECTURE.md
│   ├── GAME_DESIGN.md
│   ├── SCORING.md
│   ├── SECURITY_AND_PRIVACY.md
│   └── ROADMAP.md
└── .gitignore
```

## Current implementation status

The root page is a responsive front-end foundation with nickname editing, game selection, a local room-code preview and sample single-browser rounds for the four game types. It is **not yet a production multiplayer release**. The room UI explicitly identifies the current preview as local-only. The next milestone is the Socket.IO server and real synchronized game sessions.

## Run the current front-end preview

You can open `index.html` directly, or use any static web server:

```bash
# From the repository root
python -m http.server 5500
```

Open http://localhost:5500.

## Planned multiplayer server

```bash
cd server
npm install
npm run dev
```

The server is being designed for Node.js 20+ and uses only volatile in-memory state. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) before deployment.

## Deployment

- Static client: GitHub Pages or any static host.
- Realtime server: a Node.js host that supports long-lived WebSocket connections (for example Render or Railway).
- Do not deploy the Socket.IO server as a static GitHub Pages site.
- Configure the frontend's realtime endpoint only after the server is deployed.
- Do not add a database, persistent room store or permanent identity system.

## Guiding principles

- A player can understand how to start within seconds.
- No registration friction.
- Mobile-first controls with accessible touch targets.
- Funny, friendly competition; no open anonymous chat.
- A clear room leaderboard with champion, runner-up, streaks and comeback moments.
- Ads, if introduced later, must never masquerade as game controls or incentivize ad clicks.
