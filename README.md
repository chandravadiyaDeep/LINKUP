# LINKUP

**One link. Everyone plays.** A responsive, no-login party-game website designed to run as a static site on GitHub Pages.

## Games
- Emoji Decode
- Two Truths, One Lie
- Word Chaos
- Majority Mind

## Live site

**Website:** https://chandravadiyadeep.github.io/LINKUP/

The repository's configured GitHub Pages homepage points to the URL above. The latest Pages deployment workflow completed successfully.

## Publish with GitHub Pages
1. Open repository **Settings → Pages**.
2. Set **Build and deployment → Source** to **GitHub Actions**.
3. Push changes to `main`. The workflow at `.github/workflows/pages.yml` deploys the static site.
4. Open the Pages URL shown in Settings → Pages.

GitHub Pages hosts static HTML/CSS/JavaScript. It does not run Node.js, Socket.IO or a persistent in-memory server.

## Database-free design
- No login or registration.
- Guest nickname is generated in the browser.
- Room membership, readiness, and host state live temporarily in the host browser.
- PeerJS Cloud is used only for signaling; lobby messages travel over WebRTC data channels.
- No database or persistent player profiles.
- The host must keep the tab open; closing it ends the room.

## Multiplayer architecture decision
Cross-device rooms require a communication path. The planned database-free option is WebRTC peer-to-peer using PeerJS:
- PeerJS signaling helps browsers discover and connect.
- Game messages travel over WebRTC data channels directly between browsers (or via TURN relay when required).
- The host browser temporarily coordinates lobby membership and readiness in RAM. Game answers and shared scoring are not yet synchronized.
- No application database or permanent match records are needed.

PeerJS documents its [peer-to-peer data channel model](https://peerjs.com/client/faq) and [shared cloud signaling service](https://peerjs.com/server/cloud). The public signaling service is shared, not a production availability guarantee; some networks need TURN.

**Current status:** the live lobby flow includes on-demand PeerJS loading with CDN fallback, room creation/joining, connection progress and timeout feedback, an eight-player roster, ready states, host-controlled launch, explicit leave-room behavior, and disconnect cleanup. Game rounds still run independently in each browser after launch; shared answers, authoritative scoring, synchronized round progression, real voting, and shared drawing are not implemented yet. Automated CI checks validate JavaScript syntax and key lobby wiring, but they are not a substitute for a real two-device WebRTC test. The host tab must remain open. PeerJS Cloud is shared infrastructure; some NAT/firewall combinations require a TURN relay.

## Run locally
Open `index.html` directly, or:
```bash
python -m http.server 5500
```
Open http://localhost:5500.

## Structure
```text
LINKUP/
├── .github/workflows/pages.yml
├── index.html
├── styles.css
├── app.js
├── docs/
└── server/                 # optional source; not executed by GitHub Pages
```
