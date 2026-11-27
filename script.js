// 8 Months With You — small, editable vanilla-JS anniversary arcade.
const $ = (selector) => document.querySelector(selector);
const screens = [...document.querySelectorAll(".screen")];
const completed = new Set();
let activeGame = "";
let catchTimer = null;
let catchSpawn = null;
let catchScore = 0;
let catchTime = 20;
let quizIndex = 0;
let quizScore = 0;
let quizLocked = false;
let memoryFirst = null;
let memoryLock = false;
let memoryMatches = 0;
let puzzleTiles = [];
let toastTimer = null;

[
  "assets/photos/window-couple.jpeg",
  "assets/photos/shark-costume.jpeg",
  "assets/photos/mirror-rain.jpeg",
  "assets/photos/mall-selfie.jpeg",
  "assets/photos/concert-selfie.jpeg",
  "assets/photos/car-selfie.jpeg",
  "assets/photos/mall-mirror.jpeg",
  "assets/photos/store-selfie.jpeg"
].forEach(src => {
  const image = new Image();
  image.src = src;
});

const rewards = {
  memory: {
    title: "Our little moments ♡",
    message: "I love how even sitting in a car in some random parking lot can feel like the best date ever when I'm with you. It's never really about where we are — it's always about being together.",
    art: "assets/photos/window-couple.jpeg"
  },
  catch: {
    title: "You caught my heart!",
    message: "You getting me cheese bread is such a small thing, but it makes me feel so loved. It's one of those little things that makes me think, yep, that's my person.",
    art: "assets/photos/car-selfie.jpeg"
  },
  puzzle: {
    title: "A perfect little picture",
    message: "I love our secret little dates and the excitement of finding time to see each other. Every sneaky plan becomes another memory I want to keep.",
    art: "assets/photos/concert-selfie.jpeg"
  },
  quiz: {
    title: "You know us pretty well!",
    message: "Meri jaan, janu, sayang, my love... no matter which name I call you, they all mean the same thing: you're my favorite person. ♡",
    art: "assets/photos/mall-mirror.jpeg"
  }
};

const quizQuestions = [
  {
    q: "Where have we turned into professional date-night experts?",
    a: ["Fancy restaurants with a dress code", "The parking lot car-date universe", "A secret underwater café", "The moon, obviously"],
    correct: 1,
    right: "Correct. Five-star parking, unlimited car vibes. 🚗",
    wrong: "Cute guess, but our car-date era says otherwise. 🚗"
  },
  {
    q: "What delicious little item has he brought me?",
    a: ["A whole wedding cake", "Cheese bread cuh", "A single uncooked potato", "A suspicious mystery sandwich"],
    correct: 1,
    right: "CHEESE BREAD. Romance is alive and well. 🧀",
    wrong: "Not quite. The cheese bread deserves its own award. 🧀"
  },
  {
    q: "What's the general vibe of our secret dates?",
    a: ["BEST TIME EVERRR", "A formal business meeting", "A 12-hour hiking expedition", "An appointment with the mayor"],
    correct: 0,
    right: "Exactly. Secret date operations: successful. 🤫",
    wrong: "Nope. u dum kah?. 🤫"
  },
  {
    q: "When do our online conversations sometimes end?",
    a: ["At exactly 7:00 PM", "After three business days", "When the sun is basically clocking in", "Before we even say hi"],
    correct: 2,
    right: "Until dawn club! eep schedule? since when🌅",
    wrong: "Our chats have a habit of saying 'u eepy?' but never eep. 🌅"
  },
  {
    q: "Which nickname is my favourite?",
    a: ["Meri jaan", "Janu", "Sayang", "My love"],
    allCorrect: true,
    right: "That's my person. All the nicknames, all the love. ♡",
    wrong: "Nice try, but you know the actual nicknames. ♡"
  }
];

function showScreen(id) {
  screens.forEach(screen => screen.classList.toggle("active", screen.id === id));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function updateProgress() {
  const count = completed.size;
  $("#progress-label").textContent = `${count} / 4 games`;
  $("#progress-fill").style.width = `${count * 25}%`;
  $("#hub-counter").textContent = `${count}/4`;
  ["memory","catch","puzzle","quiz"].forEach(game => {
    const card = document.querySelector(`[data-game="${game}"]`);
    const status = $(`#status-${game}`);
    const done = completed.has(game);
    card.classList.toggle("done", done);
    status.textContent = done ? "✓ CLEARED" : "PLAY";
  });
}
function finishGame(game) {
  if (!completed.has(game)) completed.add(game);
  updateProgress();
  const reward = rewards[game];
  $("#reward-title").textContent = reward.title;
  $("#reward-message").textContent = reward.message;
  $("#reward-art").innerHTML = `<img src="${reward.art}" alt="One of our favorite memories" loading="eager">`;
  showScreen("reward-screen");
}
function openGame(game) {
  activeGame = game;
  $("#game-tag").textContent = `LEVEL 0${["memory","catch","puzzle","quiz"].indexOf(game)+1}`;
  showScreen("game-screen");
  if (game === "memory") renderMemory();
  if (game === "catch") renderCatch();
  if (game === "puzzle") renderPuzzle();
  if (game === "quiz") renderQuiz();
}
function cleanupCatch() {
  clearInterval(catchTimer);
  clearInterval(catchSpawn);
  catchTimer = catchSpawn = null;
}

$("#start-button").addEventListener("click", () => showScreen("hub-screen"));
document.querySelectorAll(".game-card").forEach(card => card.addEventListener("click", () => openGame(card.dataset.game)));
$("#back-to-hub").addEventListener("click", () => {
  cleanupCatch();
  showScreen("hub-screen");
});
$("#continue-button").addEventListener("click", () => {
  if (completed.size === 4) {
    showScreen("final-screen");
    launchConfetti();
  } else showScreen("hub-screen");
});
$("#replay-button").addEventListener("click", () => {
  completed.clear();
  updateProgress();
  cleanupCatch();
  showScreen("hub-screen");
});
updateProgress();

// Optional background music. Browsers require a user gesture before audio can play.
const music = $("#background-music");
let musicOn = false;
$("#music-toggle").addEventListener("click", async () => {
  if (!musicOn) {
    try {
      await music.play();
      musicOn = true;
      $("#music-toggle").classList.add("playing");
      $("#music-toggle").innerHTML = "♫ <span>on</span>";
    } catch {
      showToast("Add your MP3 as audio/oursong.mp3, then tap music again ♡");
    }
  } else {
    music.pause();
    musicOn = false;
    $("#music-toggle").classList.remove("playing");
    $("#music-toggle").innerHTML = "♫ <span>music</span>";
  }
});

// GAME 1 — memory matching
function renderMemory() {
  cleanupCatch();
  memoryFirst = null; memoryLock = false; memoryMatches = 0;
  const photos = [
    "assets/photos/window-couple.jpeg",
    "assets/photos/shark-costume.jpeg",
    "assets/photos/mirror-rain.jpeg",
    "assets/photos/mall-selfie.jpeg",
    "assets/photos/concert-selfie.jpeg",
    "assets/photos/car-selfie.jpeg",
    "assets/photos/mall-mirror.jpeg",
    "assets/photos/store-selfie.jpeg"
  ];
  const deck = [...photos, ...photos].sort(() => Math.random() - .5);
  $("#game-content").innerHTML = `
    <div class="game-panel">
      <p class="eyebrow">GAME 01 · MEMORY</p>
      <h2>Our Little Memories</h2>
      <p class="game-description">Flip two cards at a time and find all 8 matching pairs. Take your time, my love.</p>
      <div class="game-stats"><div class="stat">MATCHES <strong id="memory-count">0 / 8</strong></div></div>
      <div class="memory-grid" id="memory-grid"></div>
      <p class="arena-instruction">Tiny hint: matching pairs are hiding in plain sight ♡</p>
    </div>`;
  const grid = $("#memory-grid");
  deck.forEach((symbol, index) => {
    const button = document.createElement("button");
    button.className = "memory-card";
    button.type = "button";
    button.textContent = "?";
    button.setAttribute("aria-label", `Hidden memory card ${index+1}`);
    button.addEventListener("click", () => {
      if (memoryLock || button.classList.contains("matched") || button.classList.contains("flipped")) return;
      button.innerHTML = `<img src="${symbol}" alt="A couple memory" loading="eager">`;
      button.classList.add("flipped");
      if (!memoryFirst) { memoryFirst = {button, symbol}; return; }
      if (memoryFirst.symbol === symbol) {
        button.classList.add("matched");
        memoryFirst.button.classList.add("matched");
        memoryFirst.button.disabled = true;
        button.disabled = true;
        memoryMatches++;
        $("#memory-count").textContent = `${memoryMatches} / 8`;
        memoryFirst = null;
        if (memoryMatches === 8) setTimeout(() => finishGame("memory"), 550);
      } else {
        memoryLock = true;
        const first = memoryFirst.button;
        memoryFirst = null;
        setTimeout(() => {
          [first,button].forEach(card => {
            card.classList.remove("flipped");
            card.textContent = "?";
          });
          memoryLock = false;
        }, 750);
      }
    });
    grid.appendChild(button);
  });
}

// GAME 2 — Catch falling hearts with a basket
function renderCatch() {
  cleanupCatch();
  catchScore = 0;
  catchTime = 30;

  $("#game-content").innerHTML = `
    <div class="game-panel">
      <p class="eyebrow">GAME 02 · CATCH</p>
      <h2>Catch My Love</h2>
      <p class="game-description">
        Move your basket to catch the falling hearts!
        Catch 12 hearts to win.
      </p>

      <div class="game-stats">
        <div class="stat">
          HEARTS <strong id="catch-score">0 / 12</strong>
        </div>
        <div class="stat">
          TIME <strong id="catch-time">30s</strong>
        </div>
      </div>

      <div class="catch-arena" id="catch-arena">
        <div class="catch-basket" id="catch-basket">🧺</div>
      </div>

      <p class="arena-instruction">
        ← → Move on computer · Drag on phone ♡
      </p>
    </div>
  `;

  const arena = $("#catch-arena");
  const basket = $("#catch-basket");

  let basketPosition = 50;
  let gameOver = false;

  // Move basket
  function moveBasket(position) {
    basketPosition = Math.max(8, Math.min(92, position));
    basket.style.left = `${basketPosition}%`;
  }

  // Mouse / touch / pen movement
  arena.addEventListener("pointermove", (event) => {
    const rect = arena.getBoundingClientRect();

    const position =
      ((event.clientX - rect.left) / rect.width) * 100;

    moveBasket(position);
  });

  // Keyboard movement
  function keyboardMove(event) {
    if (!arena.isConnected || gameOver) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveBasket(basketPosition - 7);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveBasket(basketPosition + 7);
    }
  }

  document.addEventListener("keydown", keyboardMove);

  function spawnHeart() {
    if (gameOver || catchTime <= 0 || catchScore >= 12) return;

    const heart = document.createElement("div");

    heart.className = "falling-heart";
    heart.textContent = ["💗", "💖", "💕", "💘"][
      Math.floor(Math.random() * 4)
    ];

    heart.style.left = `${5 + Math.random() * 85}%`;
    heart.style.animationDuration = `${2.5 + Math.random()}s`;

    arena.appendChild(heart);

    heart.addEventListener("animationend", () => {
      if (gameOver) return;

      const heartRect = heart.getBoundingClientRect();
      const basketRect = basket.getBoundingClientRect();

      // Check if the falling heart touched the basket
      const caught =
        heartRect.right > basketRect.left &&
        heartRect.left < basketRect.right &&
        heartRect.bottom >= basketRect.top;

      if (caught) {
        catchScore++;

        $("#catch-score").textContent =
          `${catchScore} / 12`;

        heart.textContent = "✨";

        if (catchScore >= 12) {
          gameOver = true;
          cleanupCatch();
          document.removeEventListener("keydown", keyboardMove);

          setTimeout(() => finishGame("catch"), 300);
        }
      }

      heart.remove();
    });
  }

  // Spawn hearts
  spawnHeart();

  catchSpawn = setInterval(spawnHeart, 700);

  // Countdown
  catchTimer = setInterval(() => {
    if (gameOver) return;

    catchTime--;

    const timeElement = $("#catch-time");

    if (timeElement) {
      timeElement.textContent = `${catchTime}s`;
    }

    if (catchTime <= 0) {
      gameOver = true;
      cleanupCatch();
      document.removeEventListener("keydown", keyboardMove);

      arena.querySelectorAll(".falling-heart").forEach(heart => {
        heart.remove();
      });

      if (catchScore >= 12) {
        finishGame("catch");
      } else {
        showToast("Almost! Try again, my love ♡");

        setTimeout(() => renderCatch(), 1000);
      }
    }
  }, 1000);
}

// GAME 3 — sliding puzzle using one of our photos
function makePuzzleArt() {
  return "assets/photos/store-selfie.jpeg";
}
function renderPuzzle() {
  cleanupCatch();
  const image = makePuzzleArt();
  // Start solved, then scramble through legal blank moves so the puzzle is always solvable.
  puzzleTiles = Array.from({length:9},(_,i)=>i);
  let blank = 8, previous = -1;
  for (let step=0; step<55; step++) {
    const r = Math.floor(blank/3), c = blank%3;
    const neighbors = [];
    if (r>0) neighbors.push(blank-3);
    if (r<2) neighbors.push(blank+3);
    if (c>0) neighbors.push(blank-1);
    if (c<2) neighbors.push(blank+1);
    const choices = neighbors.filter(n=>n!==previous);
    const next = choices[Math.floor(Math.random()*choices.length)];
    [puzzleTiles[blank],puzzleTiles[next]]=[puzzleTiles[next],puzzleTiles[blank]];
    previous = blank; blank = next;
  }
  $("#game-content").innerHTML = `
    <div class="game-panel">
      <p class="eyebrow">GAME 03 · PUZZLE</p>
      <h2>Piece Together Our Love</h2>
      <p class="game-description">Tap a tile next to the empty space to move it. Put the illustration back together!</p>
      <div class="puzzle-board" id="puzzle-board" aria-label="Three by three sliding picture puzzle"></div>
      <p class="puzzle-help">A little patience, a little love. ♡</p>
    </div>`;
  const board = $("#puzzle-board");
  function draw() {
    board.innerHTML = "";
    puzzleTiles.forEach((piece, position) => {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = `puzzle-tile ${piece===8?"puzzle-empty":""}`;
      tile.setAttribute("aria-label", piece===8 ? "Empty space" : `Picture tile ${piece+1}`);
      if (piece !== 8) {
        const row = Math.floor(piece/3), col = piece%3;
        tile.style.backgroundImage = `url("${image}")`;
        tile.style.backgroundPosition = `${col*50}% ${row*50}%`;
      }
      tile.addEventListener("click", () => {
        const empty = puzzleTiles.indexOf(8);
        const adjacent = Math.abs(Math.floor(position/3)-Math.floor(empty/3)) + Math.abs(position%3-empty%3) === 1;
        if (!adjacent || piece===8) return;
        [puzzleTiles[position],puzzleTiles[empty]]=[puzzleTiles[empty],puzzleTiles[position]];
        draw();
        if (puzzleTiles.every((v,i)=>v===i)) setTimeout(()=>finishGame("puzzle"),350);
      });
      board.appendChild(tile);
    });
  }
  draw();
}

// GAME 4 — funny relationship quiz
function renderQuiz() {
  cleanupCatch();
  quizIndex = 0; quizScore = 0; quizLocked = false;
  drawQuizQuestion();
}
function drawQuizQuestion() {
  const item = quizQuestions[quizIndex];
  $("#game-content").innerHTML = `
    <div class="game-panel">
      <p class="eyebrow">GAME 04 · VERY IMPORTANT QUIZ</p>
      <h2>How Well Do You Know Us?</h2>
      <p class="game-description">A highly scientific relationship test. Results may be extremely cheesy.</p>
      <div class="quiz-box">
        <div class="quiz-progress">QUESTION ${quizIndex+1} / ${quizQuestions.length}</div>
        <div class="quiz-question">${item.q}</div>
        <div class="quiz-options" id="quiz-options"></div>
        <div class="quiz-feedback" id="quiz-feedback" aria-live="polite"></div>
        <button id="quiz-next" class="game-action" type="button" hidden> ${quizIndex===quizQuestions.length-1?"SEE MY RESULTS":"NEXT QUESTION →"} </button>
      </div>
    </div>`;
  const options = $("#quiz-options");
  item.a.forEach((answer,index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "quiz-option";
    button.textContent = answer;
    button.addEventListener("click", () => {
      if (quizLocked) return;
      quizLocked = true;
      const correct = item.allCorrect || index === item.correct;
      if (correct) quizScore++;
      button.classList.add("selected");
      [...options.children].forEach((option,i)=>{ option.disabled=true; if(item.allCorrect || i===item.correct) option.classList.add("selected"); });
      $("#quiz-feedback").textContent = correct ? item.right : item.wrong;
      $("#quiz-next").hidden = false;
    });
    options.appendChild(button);
  });
  $("#quiz-next").addEventListener("click", () => {
    quizIndex++;
    if (quizIndex < quizQuestions.length) {
      quizLocked = false;
      drawQuizQuestion();
    } else {
      showQuizResult();
    }
  });
}
function showQuizResult() {
  const message = quizScore === 5 ? "A PERFECT 5/5! Someone knows their love lore. 🏆" :
    quizScore >= 3 ? `${quizScore}/5! Pretty good, certified cutie. ♡` :
    `${quizScore}/5! We may need more cheese-bread dates and late-night chats. 😂`;
  $("#game-content").innerHTML = `
    <div class="game-panel">
      <p class="eyebrow">QUIZ COMPLETE</p>
      <h2>Officially adorable.</h2>
      <div class="quiz-box" style="text-align:center">
        <div style="font-size:54px">🏆</div>
        <p class="quiz-question">${message}</p>
        <p class="game-description">No matter the score, you're still my favorite person to annoy. ♡</p>
        <button id="quiz-finish" class="primary-button" type="button">UNLOCK MY NOTE →</button>
      </div>
    </div>`;
  $("#quiz-finish").addEventListener("click",()=>finishGame("quiz"));
}

function launchConfetti() {
  const container = $(".final-confetti");
  if (!container || container.dataset.done) return;
  container.dataset.done = "yes";
  const symbols = ["✦","♡","✧","♥","⋆"];
  for(let i=0;i<24;i++){
    const bit=document.createElement("span");
    bit.textContent=symbols[i%symbols.length];
    bit.style.position="fixed";
    bit.style.left=`${Math.random()*100}vw`;
    bit.style.top="-30px";
    bit.style.zIndex="10";
    bit.style.color=["#ed8e9e","#ffe2a6","#cbb9ed"][i%3];
    bit.style.fontSize=`${12+Math.random()*18}px`;
    bit.style.pointerEvents="none";
    bit.style.transition=`transform ${2+Math.random()*2}s linear, opacity 2.5s`;
    document.body.appendChild(bit);
    requestAnimationFrame(()=>{bit.style.transform=`translateY(${window.innerHeight+80}px) rotate(${Math.random()*540}deg)`;bit.style.opacity="0";});
    setTimeout(()=>bit.remove(),4300);
  }
}
