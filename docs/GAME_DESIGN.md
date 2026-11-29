# LINKUP — Game Design

All games share room creation, guest identity, host controls, server-owned round timers, score broadcasts and a rematch flow. Use curated prompts for the first release; do not launch unrestricted player-authored prompts.

## Shared match format

- Target 2–8 players unless the game has a stricter minimum.
- Recommended default: 5 rounds; 15–30 seconds to answer per round.
- Show a clear phase: lobby → countdown → input → reveal → scoreboard → next round/results.
- Never reveal another player's private input before the round ends.
- Provide a skip/timeout behavior so one disconnected player cannot stall the room.
- The room leaderboard is visible to all players.

## 1. Emoji Decode

**Players:** 2–8  
**Loop:** show an emoji clue → players select or submit a guess → reveal answer → score.

MVP questions should have a curated answer and accepted variants. Use multiple-choice first to avoid spelling disputes; add free-text mode later. Award speed bonus only after correctness is established by the server.

## 2. Two Truths, One Lie

**Players:** 3–8  
**Loop:** active storyteller submits three short statements and privately marks one as the lie → other players vote → reveal → award points.

The first release should use curated or host-selected statement packs. If custom statements are added, apply strict length limits, report controls and moderation. No open chat is required. Rotate the storyteller each round.

## 3. Word Chaos

**Players:** 2–8  
**Loop:** server chooses a word → scrambled letters shown to everyone → fastest correct answer earns the round points → reveal and scoreboard.

Normalize answers on the server (trim, case-fold, normalize Unicode and remove harmless spacing). Do not trust client-reported answer time; compare server receipt timestamps.

## 4. Majority Mind

**Players:** 2–8  
**Loop:** show a fun prompt and 3–4 options → everyone privately chooses → reveal together → players who chose the most popular option score.

Handle ties explicitly: all tied majority options count as the winning group. Use neutral everyday questions and avoid sensitive personal topics.

## UX principles

- Explain rules in one sentence before the first round.
- Make current phase and remaining time obvious.
- Use large tap targets and avoid hover-only controls.
- Give reduced-motion users a calm experience.
- Show accessible text with emoji clues; emoji alone must not carry essential instructions.
- Use concise celebratory feedback and a visible “leave room” control.


## Eight mini-game preview catalogue
- Emoji Decode: solve visual title clues.
- Two Truths, One Lie: identify the false statement.
- Word Chaos: solve anagrams.
- Majority Mind: compare with a sample crowd answer (solo preview only).
- Quick Draw: quick recognition prompts.
- Brain Burst: compact trivia.
- Who's Most Likely?: select an answer for a group prompt (solo preview only).
- Sketch & Guess: choose a drawing prompt; a shared canvas is not implemented yet.

Each follows a short loop: prompt → answer lock → feedback/reveal → next round → score summary. The newer entries are lightweight previews, not complete multiplayer formats.

## Shareable invites
Room creation generates a six-character code and a URL using `?room=...` and `&game=...`. Hosts can copy the code, copy the link, or invoke native device sharing. This is a shareable invite payload only: it does not reserve a live room or connect separate browsers. PeerJS/WebRTC networking remains a separate integration.
