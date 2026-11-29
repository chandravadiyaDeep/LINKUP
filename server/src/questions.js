// Curated, non-user-generated starter prompts for LINKUP.
export const questionBanks = {
  emoji: [
    { clue: "🦁 + 👑", answer: "The Lion King", options: ["The Lion King", "Madagascar", "Jungle Book", "Mufasa"] },
    { clue: "🕷️ + 👨", answer: "Spider-Man", options: ["Ant-Man", "Spider-Man", "Batman", "Superman"] },
    { clue: "❄️ + 👸", answer: "Frozen", options: ["Tangled", "Moana", "Frozen", "Brave"] },
    { clue: "🐼 + 🥋", answer: "Kung Fu Panda", options: ["Kung Fu Panda", "Madagascar", "Mulan", "Dumbo"] }
  ],
  word: [
    { answer: "PLANET", scramble: "T N A P E L" },
    { answer: "PUZZLE", scramble: "Z U P Z L E" },
    { answer: "GALAXY", scramble: "X A G Y L A" },
    { answer: "FRIEND", scramble: "N D R I E F" }
  ],
  majority: [
    { prompt: "Best midnight snack?", options: ["Pizza 🍕", "Maggi 🍜", "Chips 🍟", "Ice cream 🍦"] },
    { prompt: "Pick one superpower", options: ["Fly 🦅", "Time travel ⏳", "Invisible 👻", "Read minds 🧠"] },
    { prompt: "Best weekend plan?", options: ["Movie night 🎬", "Road trip 🚗", "Gaming 🎮", "Sleep 😴"] }
  ],
  lie: [
    { statements: ["Octopuses have three hearts.", "Bananas are berries.", "Goldfish have a 3-second memory."], lieIndex: 2 },
    { statements: ["A day on Venus is longer than its year.", "Sharks are older than trees.", "Humans have four lungs."], lieIndex: 2 }
  ]
};

export const gameConfig = {
  emoji: { minPlayers: 2, maxPlayers: 8, rounds: 5, answerMs: 20000 },
  lie: { minPlayers: 3, maxPlayers: 8, rounds: 5, answerMs: 30000 },
  word: { minPlayers: 2, maxPlayers: 8, rounds: 5, answerMs: 20000 },
  majority: { minPlayers: 2, maxPlayers: 8, rounds: 5, answerMs: 20000 }
};