/* LINKUP starter client: ephemeral demo lobby and local game previews. */
(() => {
  "use strict";

  // Keep guest identity and demo room data in memory only; nothing is persisted.
  const adjectives = ["Meme", "Turbo", "Sleepy", "Waffle", "Cosmic", "Chaos", "Sneaky", "Pixel", "Disco", "Noodle"];
  const nouns = ["Panda", "Potato", "Ninja", "Pickle", "Penguin", "Goblin", "Mango", "Wizard", "Duck", "Legend"];
  const gameNames = { emoji: "Emoji Decode", lie: "Two Truths, One Lie", word: "Word Chaos", majority: "Majority Mind" };
  const gameIcons = { emoji: "🤯", lie: "🤥", word: "🔤", majority: "🧠" };
  const state = { nickname: randomName(), selectedGame: "emoji", roomCode: null, score: 0, round: 1 };
  const $ = (id) => document.getElementById(id);

  function randomName() {
    return adjectives[Math.floor(Math.random() * adjectives.length)] + " " + nouns[Math.floor(Math.random() * nouns.length)];
  }
  function syncNickname() {
    $("nicknameLabel").textContent = state.nickname;
    $("avatarInitial").textContent = state.nickname.charAt(0).toUpperCase();
  }
  function openModal({ icon = "🎉", eyebrow = "LET'S GET THIS PARTY STARTED", title, description = "", content }) {
    $("modalIcon").textContent = icon;
    $("modalEyebrow").textContent = eyebrow;
    $("modalTitle").textContent = title;
    $("modalDescription").textContent = description;
    $("modalContent").innerHTML = content;
    $("modalBackdrop").classList.remove("hidden");
  }
  function closeModal() { $("modalBackdrop").classList.add("hidden"); }
  function toast(message) {
    const node = $("toast");
    node.textContent = message;
    node.classList.add("show");
    window.setTimeout(() => node.classList.remove("show"), 2200);
  }
  function nicknameModal() {
    openModal({ icon: "😎", eyebrow: "YOUR PARTY PERSONA", title: "What's your name?", description: "Pick a name your friends will remember. It only lives in this tab for now.", content:
      '<label class="field-label" for="nicknameInput">YOUR NICKNAME</label><input class="text-field" id="nicknameInput" maxlength="20" value="' + escapeHtml(state.nickname) + '" placeholder="e.g. Waffle Wizard"><button class="button button-primary modal-submit" id="saveNickname">Save my name ↗</button><button class="play-link" style="margin-top:13px" id="randomNickname">🎲 Give me a random name</button>'
    });
    $("saveNickname").addEventListener("click", () => {
      const value = $("nicknameInput").value.trim();
      if (!value) return toast("Your nickname can't be empty.");
      state.nickname = value.slice(0, 20); syncNickname(); closeModal();
    });
    $("randomNickname").addEventListener("click", () => { state.nickname = randomName(); syncNickname(); $("nicknameInput").value = state.nickname; });
  }
  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }
  function createRoom(game) {
    state.selectedGame = game || state.selectedGame;
    openModal({ icon: gameIcons[state.selectedGame], eyebrow: "HOST MODE: ON", title: "Create your room", description: "Choose your game. Your friends can join with the room code.", content:
      '<label class="field-label" for="gameSelect">CHOOSE A GAME</label><select class="select-field" id="gameSelect">' + Object.entries(gameNames).map(([key, name]) => '<option value="' + key + '"' + (key === state.selectedGame ? " selected" : "") + '>' + gameIcons[key] + ' ' + name + '</option>').join("") + '</select><label class="field-label" for="hostName">PLAYING AS</label><input class="text-field" id="hostName" maxlength="20" value="' + escapeHtml(state.nickname) + '"><button class="button button-primary modal-submit" id="makeRoom">Create room ↗</button><p class="modal-note">Demo mode: this room is local to this browser. Real multi-device rooms will be enabled by the WebSocket server.</p>'
    });
    $("makeRoom").addEventListener("click", () => {
      state.nickname = $("hostName").value.trim().slice(0, 20) || state.nickname;
      state.selectedGame = $("gameSelect").value; syncNickname();
      state.roomCode = Math.random().toString(36).slice(2, 6).toUpperCase();
      showRoom();
    });
  }
  function showRoom() {
    openModal({ icon: "🎉", eyebrow: "ROOM CREATED · DEMO MODE", title: "You're the host!", description: gameNames[state.selectedGame] + " is ready. Invite your people with this code.", content:
      '<div class="room-code">' + state.roomCode + '</div><button class="button button-quiet" id="copyCode" style="width:100%">Copy room code</button><div class="room-status" style="margin-top:13px">🟢 ' + escapeHtml(state.nickname) + ' · Host<br>Waiting for players. This preview does not connect separate devices yet.</div><button class="button button-primary modal-submit" id="startGame">Start game preview ↗</button>'
    });
    $("copyCode").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(state.roomCode); toast("Room code copied!"); }
      catch { toast("Your room code is " + state.roomCode); }
    });
    $("startGame").addEventListener("click", () => startGame());
  }
  function joinRoom() {
    openModal({ icon: "🔑", eyebrow: "SOMEONE INVITED YOU?", title: "Join the party", description: "Enter the room code your friend shared with you.", content:
      '<label class="field-label" for="joinCode">ROOM CODE</label><input class="text-field" id="joinCode" maxlength="6" placeholder="E.G. FUN8" style="text-transform:uppercase;letter-spacing:5px;text-align:center;font-weight:800"><button class="button button-primary modal-submit" id="joinNow">Join room ↗</button><p class="modal-note">Cross-device joining becomes available when the realtime server is deployed. This preview validates the room-code flow only.</p>'
    });
    $("joinNow").addEventListener("click", () => {
      const code = $("joinCode").value.trim().toUpperCase();
      if (code.length < 4) return toast("Enter a valid room code.");
      toast("Room lookup needs the live multiplayer server.");
    });
  }
  const questions = {
    emoji: [{ clue: "🦁 + 👑", answer: "The Lion King", options: ["The Lion King", "Madagascar", "Jungle Book", "Mufasa"] }, { clue: "🕷️ + 👨", answer: "Spider-Man", options: ["Ant-Man", "Spider-Man", "Batman", "Superman"] }, { clue: "❄️ + 👸", answer: "Frozen", options: ["Tangled", "Moana", "Frozen", "Brave"] }],
    word: [{ clue: "Unscramble this word", answer: "PLANET", scramble: "T N A P E L" }, { clue: "Unscramble this word", answer: "PUZZLE", scramble: "Z U P Z L E" }, { clue: "Unscramble this word", answer: "GALAXY", scramble: "X A G Y L A" }],
    majority: [{ clue: "Best midnight snack?", options: ["Pizza 🍕", "Maggi 🍜", "Chips 🍟", "Ice cream 🍦"], answer: "Maggi 🍜" }, { clue: "Pick one superpower", options: ["Fly 🦅", "Time travel ⏳", "Invisible 👻", "Read minds 🧠"], answer: "Fly 🦅" }],
    lie: [{ clue: "Choose which statement is the lie", statements: ["Octopuses have three hearts.", "Bananas are berries.", "Goldfish have a 3-second memory."], lie: 2 }]
  };
  function startGame() {
    state.round = 0; state.score = 0; renderRound();
  }
  function renderRound() {
    const deck = questions[state.selectedGame];
    if (state.round >= deck.length) return showResults();
    const round = deck[state.round];
    const count = state.round + 1;
    let body = '<div class="room-status">ROUND ' + count + ' OF ' + deck.length + ' · SCORE ' + state.score + '</div><h3 style="font:700 22px Space Grotesk;text-align:center;margin:23px 0">';
    if (state.selectedGame === "emoji") body += round.clue + '</h3><div class="choice-grid">' + round.options.map((option, i) => '<button class="choice answer-choice" data-answer="' + i + '">' + option + '</button>').join("") + '</div>';
    if (state.selectedGame === "word") body += round.clue + '</h3><div class="room-code" style="letter-spacing:4px;font-size:24px">' + round.scramble + '</div><input id="wordAnswer" class="text-field" placeholder="Type your answer" style="text-transform:uppercase;text-align:center"><button id="submitWord" class="button button-primary modal-submit">Lock it in ↗</button>';
    if (state.selectedGame === "majority") body += round.clue + '</h3><div class="choice-grid">' + round.options.map((option, i) => '<button class="choice answer-choice" data-answer="' + i + '">' + option + '</button>').join("") + '</div><p class="modal-note">Demo scoring: the sample crowd answer is hidden until reveal.</p>';
    if (state.selectedGame === "lie") body += round.clue + '</h3><div style="display:grid;gap:9px">' + round.statements.map((option, i) => '<button class="choice answer-choice" data-answer="' + i + '">' + (i + 1) + '. ' + option + '</button>').join("") + '</div>';
    openModal({ icon: gameIcons[state.selectedGame], eyebrow: gameNames[state.selectedGame].toUpperCase(), title: "Think fast!", description: "One browser, one player — local preview mode.", content: body });
    document.querySelectorAll(".answer-choice").forEach((button) => button.addEventListener("click", () => {
      const choice = Number(button.dataset.answer);
      let correct = false;
      if (state.selectedGame === "emoji") correct = round.options[choice] === round.answer;
      if (state.selectedGame === "majority") correct = round.options[choice] === round.answer;
      if (state.selectedGame === "lie") correct = choice === round.lie;
      submitAnswer(correct);
    }));
    if (state.selectedGame === "word") $("submitWord").addEventListener("click", () => submitAnswer($("wordAnswer").value.trim().toUpperCase() === round.answer));
  }
  function submitAnswer(correct) {
    if (correct) state.score += state.selectedGame === "majority" ? 150 : 100;
    state.round++;
    toast(correct ? "Nailed it! +" + (state.selectedGame === "majority" ? 150 : 100) + " points" : "Oof. Next round!");
    renderRound();
  }
  function showResults() {
    openModal({ icon: "🏆", eyebrow: "GAME COMPLETE", title: "Main character energy!", description: state.nickname + ", you scored " + state.score + " points.", content:
      '<div class="room-code" style="letter-spacing:1px">🏆 ' + state.score + ' PTS</div><div class="room-status">You finished ' + questions[state.selectedGame].length + ' demo rounds of ' + gameNames[state.selectedGame] + '.</div><button class="button button-primary modal-submit" id="playAgain">Play again ↻</button><button class="button button-quiet modal-submit" id="backHome">Back to games</button>'
    });
    $("playAgain").addEventListener("click", startGame);
    $("backHome").addEventListener("click", closeModal);
  }

  $("nicknameButton").addEventListener("click", nicknameModal);
  $("createRoomButton").addEventListener("click", () => createRoom());
  $("bannerCreate").addEventListener("click", () => createRoom());
  $("joinRoomButton").addEventListener("click", joinRoom);
  document.querySelectorAll("[data-play]").forEach((button) => button.addEventListener("click", () => createRoom(button.dataset.play)));
  $("modalClose").addEventListener("click", closeModal);
  $("modalBackdrop").addEventListener("click", (event) => { if (event.target === $("modalBackdrop")) closeModal(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });
  syncNickname();
})();