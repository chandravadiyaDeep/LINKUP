/* LINKUP starter client: ephemeral demo lobby and local game previews. */
(() => {
  "use strict";

  // Keep guest identity and demo room data in memory only; nothing is persisted.
  const adjectives = ["Meme", "Turbo", "Sleepy", "Waffle", "Cosmic", "Chaos", "Sneaky", "Pixel", "Disco", "Noodle"];
  const nouns = ["Panda", "Potato", "Ninja", "Pickle", "Penguin", "Goblin", "Mango", "Wizard", "Duck", "Legend"];
  const gameNames = { emoji: "Emoji Decode", lie: "Two Truths, One Lie", word: "Word Chaos", majority: "Majority Mind", fast: "Quick Draw", trivia: "Brain Burst", vote: "Who’s Most Likely?", draw: "Sketch & Guess" };
  const gameIcons = { emoji: "🤯", lie: "🤥", word: "🔤", majority: "🧠", fast: "⚡", trivia: "🪄", vote: "🗳️", draw: "🎨" };
  const state = { nickname: randomName(), selectedGame: "emoji", roomCode: null, score: 0, round: 0, locked: false };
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
    openModal({ icon: gameIcons[state.selectedGame], eyebrow: "HOST MODE: ON", title: "Set up your party", description: "Choose a game and create an invite for your crew.", content:
      '<label class="field-label" for="gameSelect">CHOOSE A GAME</label><select class="select-field" id="gameSelect">' + Object.entries(gameNames).map(([key, name]) => '<option value="' + key + '"' + (key === state.selectedGame ? " selected" : "") + '>' + gameIcons[key] + ' ' + name + '</option>').join("") + '</select><label class="field-label" for="hostName">PLAYING AS</label><input class="text-field" id="hostName" maxlength="20" value="' + escapeHtml(state.nickname) + '"><button class="button button-primary modal-submit" id="makeRoom">Create invite ↗</button><p class="modal-note">Shareable invite preview. Live cross-device room sync is not connected yet.</p>'
    });
    $("makeRoom").addEventListener("click", () => {
      state.nickname = $("hostName").value.trim().slice(0, 20) || state.nickname;
      state.selectedGame = $("gameSelect").value; syncNickname();
      state.roomCode = randomCode();
      showRoom();
    });
  }
  function randomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let value = "";
    for (let i = 0; i < 6; i++) value += chars[Math.floor(Math.random() * chars.length)];
    return value;
  }
  function inviteUrl() {
    const url = new URL(window.location.href);
    url.searchParams.set("room", state.roomCode);
    url.searchParams.set("game", state.selectedGame);
    return url.toString();
  }
  function showRoom() {
    const link = inviteUrl();
    openModal({ icon: "🎉", eyebrow: "INVITE READY · PREVIEW ROOM", title: "Your party is ready!", description: gameNames[state.selectedGame] + " is selected. Share the invite with your crew.", content:
      '<div class="room-code">' + state.roomCode + '</div><div class="invite-link">' + escapeHtml(link) + '</div><div class="share-actions"><button class="button button-quiet" id="copyCode">Copy code</button><button class="button button-primary" id="copyInvite">Copy invite link ↗</button></div><button class="button button-quiet modal-submit" id="nativeShare">Share invite…</button><div class="room-status" style="margin-top:14px">🟢 ' + escapeHtml(state.nickname) + ' · Host<br>This invite is shareable, but it is not a live synchronized room yet.</div><button class="button button-primary modal-submit" id="startGame">Try game preview ↗</button>'
    });
    $("copyCode").addEventListener("click", () => copyText(state.roomCode));
    $("copyInvite").addEventListener("click", () => copyText(link));
    $("nativeShare").addEventListener("click", async () => {
      if (navigator.share) {
        try { await navigator.share({ title: "Join my LINKUP party", text: "Let's play " + gameNames[state.selectedGame] + "!", url: link }); }
        catch (error) { if (error.name !== "AbortError") toast("Sharing was cancelled."); }
      } else copyText(link);
    });
    $("startGame").addEventListener("click", startGame);
  }
  async function copyText(value) {
    try { await navigator.clipboard.writeText(value); toast("Copied to clipboard!"); }
    catch { toast("Clipboard unavailable — select the displayed text to copy."); }
  }
  function joinRoom() {
    openModal({ icon: "🔑", eyebrow: "SOMEONE INVITED YOU?", title: "Join the party", description: "Enter the six-character code your friend shared.", content:
      '<label class="field-label" for="joinCode">ROOM CODE</label><input class="text-field" id="joinCode" maxlength="6" placeholder="E.G. 8KQ2LM" style="text-transform:uppercase;letter-spacing:5px;text-align:center;font-weight:800"><button class="button button-primary modal-submit" id="joinNow">Find room ↗</button><p class="modal-note">Live cross-device joining will be enabled with the WebRTC integration.</p>'
    });
    $("joinNow").addEventListener("click", () => {
      const code = $("joinCode").value.trim().toUpperCase();
      if (!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) return toast("Enter a valid six-character code.");
      toast("Room lookup needs live multiplayer networking.");
    });
  }
  const questions = {
    emoji: [
      { clue:"🦁 + 👑", answer:"The Lion King", options:["The Lion King","Madagascar","Jungle Book","Mufasa"] },
      { clue:"🕷️ + 👨", answer:"Spider-Man", options:["Ant-Man","Spider-Man","Batman","Superman"] },
      { clue:"❄️ + 👸", answer:"Frozen", options:["Tangled","Moana","Frozen","Brave"] },
      { clue:"🐠 + 🔍", answer:"Finding Nemo", options:["Shark Tale","Finding Nemo","Luca","The Little Mermaid"] }
    ],
    word: [
      { clue:"Unscramble this word", answer:"PLANET", scramble:"T N A P E L" },
      { clue:"Unscramble this word", answer:"PUZZLE", scramble:"Z U P Z L E" },
      { clue:"Unscramble this word", answer:"GALAXY", scramble:"X A G Y L A" },
      { clue:"Unscramble this word", answer:"BANANA", scramble:"A N A B A N" }
    ],
    majority: [
      { clue:"Best midnight snack?", answer:"Maggi 🍜", options:["Pizza 🍕","Maggi 🍜","Chips 🍟","Ice cream 🍦"] },
      { clue:"Pick one superpower", answer:"Fly 🦅", options:["Fly 🦅","Time travel ⏳","Invisible 👻","Read minds 🧠"] },
      { clue:"Best weekend plan?", answer:"Do nothing 🛋️", options:["Road trip 🚗","Do nothing 🛋️","Party 🎉","Gaming 🎮"] }
    ],
    lie: [
      { clue:"Choose which statement is the lie", statements:["Octopuses have three hearts.","Bananas are berries.","Goldfish have a 3-second memory."], lie:2 },
      { clue:"Which fact is made up?", statements:["A day on Venus is longer than its year.","Wombat poop is cube-shaped.","Penguins can fly short distances."], lie:2 },
      { clue:"Spot the fake fact", statements:["Honey can last for thousands of years.","Sharks existed before trees.","Humans have four lungs."], lie:2 }
    ],
    fast: [
      { clue:"Which one is NOT a fruit?", answer:"Carrot 🥕", options:["Mango 🥭","Carrot 🥕","Apple 🍎","Grapes 🍇"] },
      { clue:"Which icon is different?", answer:"🌙", options:["⭐","⭐","🌙","⭐"] },
      { clue:"Pick the only even number", answer:"8", options:["3","5","7","8"] }
    ],
    trivia: [
      { clue:"Which planet is known as the Red Planet?", answer:"Mars 🔴", options:["Venus","Mars 🔴","Jupiter","Mercury"] },
      { clue:"How many sides does a hexagon have?", answer:"Six", options:["Five","Six","Seven","Eight"] },
      { clue:"Which ocean is the largest?", answer:"Pacific", options:["Atlantic","Indian","Pacific","Arctic"] }
    ],
    vote: [
      { clue:"Who would survive longest on a deserted island?", answer:"The friend with snacks", options:["The friend with snacks","The planner","The chaotic one","The quiet observer"] },
      { clue:"Who is most likely to become famous?", answer:"The chaotic one", options:["The planner","The chaotic one","The sleepy one","The meme machine"] },
      { clue:"Who would accidentally start a trend?", answer:"The meme machine", options:["The planner","The quiet one","The meme machine","The snack boss"] }
    ],
    draw: [
      { clue:"Choose the mystery sketch prompt", answer:"Pineapple 🍍", options:["Pineapple 🍍","Rocket 🚀","Dragon 🐉","Pizza 🍕"] },
      { clue:"What would you doodle first?", answer:"Alien 👽", options:["Alien 👽","Castle 🏰","Robot 🤖","Cat 🐈"] },
      { clue:"Pick a tiny monster prompt", answer:"Tiny monster 👾", options:["Tiny monster 👾","Magic hat 🎩","Flying shoe 👟","Sleepy cloud ☁️"] }
    ]
  };
  function startGame() { state.round=0; state.score=0; state.locked=false; renderRound(); }
  function renderRound() {
    const deck=questions[state.selectedGame]||questions.emoji;
    if(state.round>=deck.length)return showResults();
    const round=deck[state.round],n=state.round+1;
    let body='<div class="room-status">ROUND '+n+' OF '+deck.length+' · '+escapeHtml(gameNames[state.selectedGame])+'</div><div class="round-progress"><span style="width:'+(n/deck.length*100)+'%"></span></div><h3 style="font:700 22px Space Grotesk;text-align:center;margin:23px 0">'+round.clue+'</h3>';
    if(state.selectedGame==="word") body+='<div class="room-code" style="letter-spacing:4px;font-size:24px">'+round.scramble+'</div><input id="wordAnswer" class="text-field" placeholder="Type your answer" autocomplete="off" style="text-transform:uppercase;text-align:center"><button id="submitWord" class="button button-primary modal-submit">Lock it in ↗</button>';
    else if(state.selectedGame==="lie") body+='<div style="display:grid;gap:9px">'+round.statements.map((v,i)=>'<button class="choice answer-choice" data-answer="'+i+'">'+(i+1)+'. '+escapeHtml(v)+'</button>').join("")+'</div>';
    else body+='<div class="choice-grid">'+round.options.map((v,i)=>'<button class="choice answer-choice" data-answer="'+i+'">'+escapeHtml(v)+'</button>').join("")+'</div>';
    openModal({icon:gameIcons[state.selectedGame],eyebrow:"ROUND "+n+" / "+deck.length,title:state.selectedGame==="vote"?"Point at your pick":state.selectedGame==="draw"?"Choose your prompt":"Lock in your answer",description:"Single-player preview · Feedback appears after your pick.",content:body});
    document.querySelectorAll(".answer-choice").forEach(b=>b.addEventListener("click",()=>submitAnswer(Number(b.dataset.answer),round)));
    if(state.selectedGame==="word") {
      $("submitWord").addEventListener("click",()=>submitAnswer($("wordAnswer").value.trim().toUpperCase(),round));
      $("wordAnswer").addEventListener("keydown",e=>{if(e.key==="Enter")$("submitWord").click();});
    }
  }
  function submitAnswer(choice,round) {
    if(state.locked)return; state.locked=true;
    let correct=state.selectedGame==="lie"?Number(choice)===round.lie:state.selectedGame==="word"?String(choice)===round.answer:round.options[Number(choice)]===round.answer;
    const points=correct?(state.selectedGame==="majority"?150:100):0;state.score+=points;
    const reveal=state.selectedGame==="lie"?"The lie was: "+round.statements[round.lie]:state.selectedGame==="majority"?"Sample crowd answer: "+round.answer:"Answer: "+round.answer;
    const feedback='<div class="answer-feedback '+(correct?"good":"bad")+'">'+(correct?"✓ Great pick! +"+points+" points":"Not quite — 0 points")+'<br><span style="font-weight:500">'+escapeHtml(reveal)+'</span></div><button class="button button-primary modal-submit" id="nextRound">'+(state.round===questions[state.selectedGame].length-1?"See results":"Next round ↗")+'</button>';
    $("modalContent").insertAdjacentHTML("beforeend",feedback);
    document.querySelectorAll(".answer-choice").forEach(b=>b.disabled=true);
    if($("submitWord"))$("submitWord").disabled=true;
    $("nextRound").addEventListener("click",()=>{state.round++;state.locked=false;renderRound();});
  }
  function showResults() {
    const deck=questions[state.selectedGame];
    openModal({icon:"🏆",eyebrow:"GAME COMPLETE",title:"Main character energy!",description:state.nickname+", you scored "+state.score+" points.",content:
      '<div class="room-code" style="letter-spacing:1px">🏆 '+state.score+' PTS</div><div class="room-status">You completed '+deck.length+' rounds of '+escapeHtml(gameNames[state.selectedGame])+'.</div><button class="button button-primary modal-submit" id="playAgain">Play again ↻</button><button class="button button-quiet modal-submit" id="shareScore">Share score ↗</button><button class="button button-quiet modal-submit" id="backHome">Back to games</button>'
    });
    $("playAgain").addEventListener("click",startGame);
    $("shareScore").addEventListener("click",()=>copyText("I scored "+state.score+" points in "+gameNames[state.selectedGame]+" on LINKUP! "+window.location.href));
    $("backHome").addEventListener("click",closeModal);
  }
  function handleInvite() {
    const params=new URLSearchParams(window.location.search),code=params.get("room"),game=params.get("game");
    if(code&&/^[A-HJ-NP-Z2-9]{6}$/.test(code)&&gameNames[game]) {
      state.roomCode=code;state.selectedGame=game;
      openModal({icon:"🎊",eyebrow:"YOU GOT THE LINK",title:"A party invite!",description:"You were invited to "+gameNames[game]+".",content:
        '<div class="room-code">'+code+'</div><button class="button button-primary modal-submit" id="acceptInvite">Continue ↗</button><p class="modal-note">This is a shareable preview invitation, not a connected live room yet.</p>'
      });
      $("acceptInvite").addEventListener("click",joinRoom);
    }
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
  handleInvite();
})();