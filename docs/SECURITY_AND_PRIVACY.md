# LINKUP — Security and Privacy

## Data minimization

LINKUP does not require names, email addresses, phone numbers or accounts. Nicknames are user-chosen display labels and must not be treated as verified identity.

## Volatile data

The server keeps only what is needed for the active match in RAM: room code, short-lived session tokens, nickname, socket/presence, game phase, inputs, timer metadata and score. Data disappears when the room expires or the server process restarts.

Do not add database persistence, Redis persistence, disk snapshots, durable logs of game inputs, or long-lived player identifiers without revisiting the product's no-database commitment.

## Input safety

- Nicknames: trim, normalize and cap at 20 characters; reject control characters.
- Treat all user input as text. Never insert nicknames/statements using innerHTML.
- Validate event shapes and maximum payload sizes.
- Rate-limit room creation, join attempts, answer submissions and host actions.
- Restrict Two Truths custom statements to short text and provide report/skip moderation before launching UGC.
- Do not launch open anonymous chat in the initial product.

## Operational considerations

The hosting provider may maintain infrastructure logs outside the application. Be transparent about that; “no database” does not mean “no network metadata exists anywhere.” Keep application logs minimal and never log session tokens or private answers. Use HTTPS/WSS in production.

## Advertising

If ads are added, separate them clearly from game controls and answer choices. Do not incentivize ad clicks. Review the selected ad provider's policies and applicable privacy/consent requirements before deployment, especially because the audience is broad and may include minors.
