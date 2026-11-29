import { questionBanks, gameConfig } from "./questions.js";

function pickRound(gameId, roundIndex) {
  const bank = questionBanks[gameId];
  return bank[roundIndex % bank.length];
}

export function startMatch(room) {
  const config = gameConfig[room.gameId];
  if (!config) throw new Error("Unknown game");
  if (room.players.size < config.minPlayers) throw new Error(`Need at least ${config.minPlayers} players`);
  room.phase = "answering";
  room.round = 1;
  room.players.forEach((player) => { player.score = 0; player.roundWins = 0; });
  return beginRound(room);
}

export function beginRound(room) {
  const config = gameConfig[room.gameId];
  const prompt = pickRound(room.gameId, room.round - 1);
  const deadline = Date.now() + config.answerMs;
  room.currentRound = {
    index: room.round,
    deadline,
    prompt,
    submissions: new Map(),
    revealed: false
  };
  return {
    gameId: room.gameId,
    round: room.round,
    totalRounds: config.rounds,
    deadline,
    prompt: clientPrompt(room.gameId, prompt)
  };
}

function clientPrompt(gameId, prompt) {
  // Never reveal answer keys or the lie index before the round is resolved.
  if (gameId === "emoji") return { clue: prompt.clue, options: prompt.options };
  if (gameId === "word") return { scramble: prompt.scramble };
  if (gameId === "majority") return { prompt: prompt.prompt, options: prompt.options };
  if (gameId === "lie") return { statements: prompt.statements };
  return {};
}

export function submitAnswer(room, playerId, payload) {
  const round = room.currentRound;
  const player = room.players.get(playerId);
  if (!player || room.phase !== "answering" || !round || round.revealed) throw new Error("Round is not accepting answers");
  if (Date.now() > round.deadline) throw new Error("Time is up");
  if (round.submissions.has(playerId)) throw new Error("Answer already submitted");
  if (!payload || typeof payload !== "object") throw new Error("Invalid answer");

  const answer = typeof payload.answer === "string" ? payload.answer.slice(0, 120) : "";
  const choice = Number.isInteger(payload.choice) ? payload.choice : null;
  if (!answer && choice === null) throw new Error("Answer is required");

  if (room.gameId === "word" && !answer) throw new Error("A word answer is required");
  if (room.gameId !== "word" && (choice === null || choice < 0 || choice >= optionCount(round.prompt))) {
    throw new Error("Choose a valid option");
  }

  round.submissions.set(playerId, { answer, choice, receivedAt: Date.now() });
  return round.submissions.size === connectedPlayerCount(room);
}

function optionCount(prompt) {
  return prompt.options?.length ?? prompt.statements?.length ?? 0;
}
function connectedPlayerCount(room) {
  return [...room.players.values()].filter((player) => player.connected).length;
}

export function resolveRound(room) {
  const round = room.currentRound;
  if (!round || round.revealed) throw new Error("No round to resolve");
  round.revealed = true;

  const gameId = room.gameId;
  const results = [];
  if (gameId === "emoji") {
    for (const [id, submission] of round.submissions) {
      const correct = round.prompt.options[submission.choice] === round.prompt.answer;
      const points = correct ? 100 : 0;
      const player = room.players.get(id);
      player.score += points;
      if (correct) player.roundWins += 1;
      results.push({ playerId: id, correct, points });
    }
  } else if (gameId === "word") {
    const correct = [...round.submissions.entries()]
      .filter(([, value]) => normalize(value.answer) === normalize(round.prompt.answer))
      .sort((a, b) => a[1].receivedAt - b[1].receivedAt);
    correct.forEach(([id], index) => {
      const points = Math.max(60, 100 - index * 20);
      room.players.get(id).score += points;
      room.players.get(id).roundWins += 1;
      results.push({ playerId: id, correct: true, points });
    });
    for (const [id] of round.submissions) {
      if (!results.some((result) => result.playerId === id)) results.push({ playerId: id, correct: false, points: 0 });
    }
  } else if (gameId === "majority") {
    const counts = new Map();
    round.submissions.forEach((entry) => counts.set(entry.choice, (counts.get(entry.choice) || 0) + 1));
    const max = Math.max(0, ...counts.values());
    const winningChoices = [...counts.entries()].filter(([, count]) => count === max && max > 0).map(([choice]) => choice);
    for (const [id, submission] of round.submissions) {
      const correct = winningChoices.includes(submission.choice);
      const points = correct ? 150 : 0;
      const player = room.players.get(id);
      player.score += points;
      if (correct) player.roundWins += 1;
      results.push({ playerId: id, correct, points });
    }
  } else if (gameId === "lie") {
    const correct = [...round.submissions.entries()].filter(([, value]) => value.choice === round.prompt.lieIndex);
    for (const [id] of correct) {
      room.players.get(id).score += 100;
      room.players.get(id).roundWins += 1;
      results.push({ playerId: id, correct: true, points: 100 });
    }
    for (const [id] of round.submissions) {
      if (!results.some((result) => result.playerId === id)) results.push({ playerId: id, correct: false, points: 0 });
    }
  }

  const leaderboard = [...room.players.values()]
    .sort((a, b) => b.score - a.score || b.roundWins - a.roundWins || a.nickname.localeCompare(b.nickname))
    .map((player, index) => ({
      rank: index + 1,
      playerId: player.id,
      nickname: player.nickname,
      score: player.score,
      roundWins: player.roundWins
    }));

  const answer = gameId === "emoji" || gameId === "word"
    ? round.prompt.answer
    : gameId === "majority"
      ? majorityAnswer(round)
      : { statements: round.prompt.statements, lieIndex: round.prompt.lieIndex };
  return { answer, results, leaderboard };
}

function majorityAnswer(round) {
  const counts = new Map();
  round.submissions.forEach((entry) => counts.set(entry.choice, (counts.get(entry.choice) || 0) + 1));
  const max = Math.max(0, ...counts.values());
  return [...counts.entries()]
    .filter(([, count]) => count === max && max > 0)
    .map(([choice]) => round.prompt.options[choice]);
}
function normalize(value) {
  return String(value).normalize("NFKC").toLocaleUpperCase().replace(/[^\\p{L}\\p{N}]/gu, "");
}
export function matchFinished(room) {
  return room.round >= gameConfig[room.gameId].rounds;
}
export function revealPayload(room, resolved) {
  return {
    round: room.round,
    answer: resolved.answer,
    results: resolved.results,
    leaderboard: resolved.leaderboard,
    final: matchFinished(room)
  };
}
