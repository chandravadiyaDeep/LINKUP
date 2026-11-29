# LINKUP — Security and Privacy

## Data minimization
No account is required. Nicknames are temporary display labels, not verified identities. Avoid collecting names, emails, phone numbers or other personal data.

## Current browser preview
The preview stores game state in JavaScript memory. It clears on refresh/close and is not synchronized across devices.

## Planned peer-to-peer rooms
WebRTC data channels will carry game messages directly between peers. PeerJS signaling helps establish connections; it does not make the app server authoritative. Some networks may require TURN relay. A host browser is not a trusted server and can manipulate its own game state.

## Input handling
- Trim and cap nicknames at 20 characters.
- Treat nicknames and player text as plain text, never HTML.
- Validate event names, payload shapes, lengths and round phases.
- Reject duplicate submissions and late answers.
- Use high-entropy room identifiers; do not rely on short numeric codes as secrets.
- No open anonymous chat in the first release.

## Advertising
Clearly separate ads from answer controls. Never reward ad clicks. Review ad-provider policies and privacy/consent obligations before launch, especially for an audience that may include minors.
