// Static regression checks for LINKUP's no-build multiplayer client.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const css = fs.readFileSync("styles.css", "utf8");

test("homepage wires the join and create controls to the client", () => {
  assert.match(html, /id="joinRoomButton"[^>]*onclick="window\.LINKUP_JOIN/);
  assert.match(html, /id="createRoomButton"/);
  assert.match(html, /src="\.\/app\.js\?v=join-code-fix-20261129" defer/);
});

test("PeerJS is loaded on demand with multiple CDN fallbacks", () => {
  assert.match(app, /function loadPeerLibrary\(\)/);
  assert.match(app, /cdn\.jsdelivr\.net\/npm\/peerjs@1\.5\.5/);
  assert.match(app, /cdnjs\.cloudflare\.com\/ajax\/libs\/peerjs\/1\.5\.5/);
  assert.match(app, /unpkg\.com\/peerjs@1\.5\.5/);
  assert.doesNotMatch(html, /peerjs\.min\.js/);
});

test("joining provides progress, timeout, errors, and retry", () => {
  assert.match(app, /function joinRoom\(prefillCode\)/);\n  assert.match(app, /window\.LINKUP_JOIN = \(\) =>/);\n  assert.match(app, /joinCode\.addEventListener\("keydown"/);\n  assert.match(app, /joinNow\.disabled = true/);
  assert.match(app, /async function connectToRoom\(code\)/);
  assert.match(app, /Finding your room/);
  assert.match(app, /No active host responded/);
  assert.match(app, /tryJoinAgain/);
});

test("lobby enforces player cap, minimum players, and host readiness", () => {
  assert.match(app, /network\.players\.length >= 8/);
  assert.match(app, /players\.length >= 2/);
  assert.match(app, /function toggleReady\(\)/);
  assert.match(app, /function startMultiplayerGame\(\)/);
  assert.match(app, /id="leaveRoom"/);
});

test("the obsolete silent lookup path is removed", () => {
  assert.doesNotMatch(app, /Room lookup needs live multiplayer networking/);
  assert.match(css, /\.connection-progress/);
  assert.match(css, /\.connection-error/);
});
