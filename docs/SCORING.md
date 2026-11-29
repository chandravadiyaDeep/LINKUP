# LINKUP — Scoring and Competitive Loop

Scores are scoped to the current volatile room. There is no global ranking or persistent player record.

## Suggested initial scoring

| Action | Points |
|---|---:|
| Correct Emoji Decode answer | 100 |
| Correct answer, first valid submission | +0 to 40 speed bonus |
| Correct Word Chaos answer | 100 |
| Word Chaos fastest correct answer | +30 |
| Majority Mind, chose a tied/sole majority | 150 |
| Two Truths: correct lie vote | 100 |
| Storyteller: fooled at least one player | 50 per fooled player, capped at 150 |

Tune points with playtests. The server calculates all points; clients only display them. Avoid making a player's score depend on an action not available to everyone in that round.

## Leaderboard

Sort by total score descending. Tie-breakers:
1. More round wins.
2. More correct answers.
3. Shared rank if still tied.

Show top three as champion, runner-up and third place, then the rest of the room. The full ordered leaderboard remains accessible to everyone.

## Motivation features

- Win streak: consecutive round wins.
- Comeback: largest position climb since the previous scoreboard.
- Perfect round: all available points in a round.
- Funny session titles: “Clutch Genius”, “Chaos Magnet”, “Certified Mind Reader”.
- Rematch button and “switch game” action after results.

Do not use manipulative streak loss messaging or penalize players for leaving. Never imply room achievements persist beyond the room.
