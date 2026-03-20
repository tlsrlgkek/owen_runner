// 요소 가져오기 (안전하게 처리)
const dino = document.getElementById("dino");
const hiScoreDisplay = document.getElementById("hiScore");
const currentScoreDisplay = document.getElementById("currentScore");
const scoreContainer = document.getElementById("score"); 
const startMessage = document.getElementById("startMessage");
const gameOverMessage = document.getElementById("gameOverMessage");
const game = document.getElementById("game");
const background = document.getElementById("background");
const flash = document.getElementById("flash");
const darkOverlay = document.getElementById("darkOverlay");
const gameTitle = document.getElementById("gameTitle");

const btnSexy = document.getElementById("btnSexy");
const btnCute = document.getElementById("btnCute");
const btnBgm = document.getElementById("btnBgm"); 

let jumpMode = "cute"; 
let bgmEnabled = true; 

// 사운드 설정
let jumpSounds = [];
for (let i = 1; i <= 8; i++) { jumpSounds.push(new Audio(`sounds/jump${i}.mp3`)); }
let cuteJumpSound = new Audio("sounds/cute_jump.mp3");
let scoreSound = new Audio("sounds/score.mp3");
let gameoverSound = new Audio("sounds/gameover.mp3");
let sound1010Effect = new Audio("sounds/1010sound.mp3"); 

let bgMusic = new Audio("sounds/bgsound.mp3");
bgMusic.loop = true; 
bgMusic.volume = 0.5; 
let bgMusic1010 = new Audio("sounds/bgsound_1010.mp3"); 
bgMusic1010.loop = true;
bgMusic1010.volume = 0.6; 

let hiScore = localStorage.getItem("ooe_hiScore") || 0;
let gameStarted = false;
let gameOver = false;
let isSpecialEffectTriggered = false;

let velocity = 0;
let gravity = -0.48; 
let isJumping = false;
let isPressing = false;
let position = 0;
let score = 0;
let groundSpeed = 4;
let bgX = 0;
let frame = 0;
let nextSpawn = 150; 
let lastPattern = null;
let globalAnimFrame = 1; 

const birdTypes = ["sio", "take", "sijo", "tyohino"];
const groundTypes = ["ari", "basi", "ao", "hune", "sizu"];
let obstacles = [];

function updateScore() {
  if (currentScoreDisplay) currentScoreDisplay.innerText = String(score).padStart(5, "0");
  if (hiScoreDisplay) hiScoreDisplay.innerText = "HI " + String(hiScore).padStart(5, "0");
}

function initUI() {
  if (btnCute) btnCute.classList.add("active");
  if (btnBgm) btnBgm.classList.add("active");
  updateScore();
  document.body.style.backgroundColor = "#f2f2f2";
  if (background) background.style.backgroundImage = "url('images/bg1.png')";
}
initUI();

if (btnSexy) btnSexy.addEventListener("click", (e) => { e.stopPropagation(); jumpMode = "sexy"; btnSexy.classList.add("active"); btnCute.classList.remove("active"); });
if (btnCute) btnCute.addEventListener("click", (e) => { e.stopPropagation(); jumpMode = "cute"; btnCute.classList.add("active"); btnSexy.classList.remove("active"); });
if (btnBgm) btnBgm.addEventListener("click", (e) => {
  e.stopPropagation();
  bgmEnabled = !bgmEnabled;
  if (bgmEnabled) { 
    btnBgm.classList.add("active"); btnBgm.innerText = "BGM: ON"; 
    if (gameStarted && !gameOver) { if (isSpecialEffectTriggered) bgMusic1010.play(); else bgMusic.play(); }
  } else { 
    btnBgm.classList.remove("active"); btnBgm.innerText = "BGM: OFF"; 
    bgMusic.pause(); bgMusic1010.pause();
  }
});

function createGround() {
  let el = document.createElement("img");
  let typeName = groundTypes[Math.floor(Math.random() * groundTypes.length)];
  el.src = `images/${typeName}1.png`;
  el.style.position = "absolute";
  if (typeName === "hune") { el.style.width = "40px"; el.style.height = "50px"; }
  else { el.style.width = "30px"; el.style.height = "40px"; }
  el.style.bottom = "0px"; el.style.left = "600px";
  game.appendChild(el);
  obstacles.push({ el, x: 600, type: "ground", name: typeName, speedOffset: Math.random() * 0.5 });
}

function createBird() {
  let el = document.createElement("img");
  let typeName = birdTypes[Math.floor(Math.random() * birdTypes.length)];
  el.src = `images/${typeName}1.png`;
  el.style.position = "absolute";
  if (typeName === "tyohino") { el.style.width = "50px"; el.style.height = "40px"; }
  else { el.style.width = "40px"; el.style.height = "30px"; }
  let h = Math.random();
  el.style.bottom = (h < 0.33) ? "52px" : (h < 0.66) ? "85px" : "130px";
  el.style.left = "600px";
  game.appendChild(el);
  obstacles.push({ el, x: 600, type: "bird", name: typeName, speed: groundSpeed + 0.3, speedOffset: Math.random() * 0.4 });
}

function spawnObstacles() {
  const patterns = ["single_ground", "double_ground", "single_bird", "mixed"];
  let selected = patterns[Math.floor(Math.random() * patterns.length)];
  if (selected === lastPattern) { spawnObstacles(); return; }
  lastPattern = selected;
  if (selected === "single_ground") createGround();
  if (selected === "double_ground") { createGround(); setTimeout(createGround, 450); } 
  if (selected === "single_bird") createBird();
  if (selected === "mixed") { createGround(); setTimeout(createBird, 350); }
}

function startGame() { 
  if (!gameStarted) { 
    gameStarted = true; 
    if (startMessage) startMessage.style.display = "none"; 
    if (bgmEnabled) bgMusic.play().catch(() => {}); 
  } 
}

function restartGame() {
  score = 0; frame = 0; groundSpeed = 4; position = 0; velocity = 0; bgX = 0;
  isJumping = false; isPressing = false; gameOver = false; gameStarted = true;
  isSpecialEffectTriggered = false;

  if (gameTitle) { gameTitle.innerText = "총공런너"; gameTitle.style.color = "#333"; }
  if (scoreContainer) scoreContainer.style.color = "#333";
  
  bgMusic1010.pause(); bgMusic1010.currentTime = 0;
  document.body.style.backgroundColor = "#f2f2f2";
  if (background) { background.style.backgroundImage = "url('images/bg1.png')"; background.style.backgroundPositionX = "0px"; }
  if (game) game.classList.remove("special-shake");
  if (dino) dino.style.bottom = "0px";
  obstacles.forEach(o => o.el.remove());
  obstacles = [];
  nextSpawn = 150;
  if (darkOverlay) darkOverlay.style.opacity = 0;
  if (gameOverMessage) gameOverMessage.style.display = "none";
  if (bgmEnabled) { bgMusic.currentTime = 0; bgMusic.play(); }
  updateScore();
}

function handleInput() {
  if (gameOver) { restartGame(); return; }
  if (!gameStarted) startGame();
  if (!isJumping && gameStarted) {
    velocity = 8; isJumping = true; isPressing = true;
    let s = (jumpMode === "sexy") ? jumpSounds[Math.floor(Math.random() * 8)] : cuteJumpSound;
    s.currentTime = 0; s.play().catch(() => {});
  }
}

document.addEventListener("mousedown", (e) => { if (e.target.tagName !== "BUTTON") handleInput(); });
document.addEventListener("mouseup", () => { isPressing = false; });
document.addEventListener("touchstart", (e) => { if (e.target.tagName !== "BUTTON") { e.preventDefault(); handleInput(); } }, { passive: false });
document.addEventListener("touchend", () => { isPressing = false; });
document.addEventListener("keydown", (e) => { if (e.code === "Space") { e.preventDefault(); handleInput(); } });
document.addEventListener("keyup", (e) => { if (e.code === "Space") isPressing = false; });

function triggerGameOver() {
  if (gameOver) return;
  gameOver = true;
  if (score > hiScore) { hiScore = score; localStorage.setItem("ooe_hiScore", hiScore); }
  bgMusic.pause(); bgMusic1010.pause(); gameoverSound.play();
  if (gameOverMessage) {
    gameOverMessage.innerHTML = `<div class="title">GAME OVER</div><div class="score">Score: ${score}</div><div class="restart">Click or Press SPACE to Restart</div>`;
    gameOverMessage.style.display = "block";
  }
  if (darkOverlay) darkOverlay.style.opacity = 0.5;
  if (game) { game.classList.add("shake"); setTimeout(() => game.classList.remove("shake"), 300); }
}

function gameLoop() {
  if (!gameStarted || gameOver) { requestAnimationFrame(gameLoop); return; }
  frame++;
  
  if (frame % 5 === 0) {
    score++;
    updateScore();

    if (score === 1010 && !isSpecialEffectTriggered) {
        isSpecialEffectTriggered = true;
        sound1010Effect.play();
        if (bgmEnabled) { bgMusic.pause(); bgMusic1010.play(); }
        if (gameTitle) { gameTitle.innerText = "총̴̧҇공҈̕͜런҉̡͞너̵͢͞"; gameTitle.style.color = "#fff"; }
        if (scoreContainer) scoreContainer.style.color = "#fff";
        document.body.style.backgroundColor = "#1EED12";
        if (background) background.style.backgroundImage = "url('images/bg2.png')";
        if (game) { game.classList.add("special-shake"); setTimeout(() => game.classList.remove("special-shake"), 600); }
    }
    if (score > 0 && score % 100 === 0) {
      scoreSound.currentTime = 0; scoreSound.play().catch(() => {});
      if (flash) { flash.classList.add("flash-effect"); setTimeout(() => flash.classList.remove("flash-effect"), 500); }
    }
  }
  
  // 🏎️ 속도 조절 로직 수정 (기존 대비 약 0.75배의 증가량)
  // 기존: 0.009 -> 수정: 0.00675
  groundSpeed = score < 300 ? 4 : 4 + (score - 300) * 0.00675;
  
  bgX -= groundSpeed * 0.5;
  if (background) background.style.backgroundPositionX = bgX + "px";

  if (frame % 10 === 0) {
    globalAnimFrame = (globalAnimFrame === 1) ? 2 : 1;
    if (!isJumping && dino) dino.src = `images/dino${globalAnimFrame}.png`;
    obstacles.forEach(obj => { obj.el.src = `images/${obj.name}${globalAnimFrame}.png`; });
  }

  if (isJumping) {
    if (isPressing) velocity += 0.3;
    velocity += gravity; position += velocity;
    if (position <= 0) { position = 0; isJumping = false; velocity = 0; }
    if (dino) dino.style.bottom = position + "px";
  }

  if (frame > nextSpawn) { 
    spawnObstacles(); 
    // 장애물 간격도 속도에 맞춰 조금 더 여유 있게 조절
    let minGap = score < 300 ? 150 : Math.max(90, 150 - (score - 300) * 0.03);
    nextSpawn = frame + (minGap + Math.random() * 100); 
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obj = obstacles[i];
    let mSpeed = (obj.type === "ground" ? groundSpeed : (obj.speed || groundSpeed)) - (obj.speedOffset || 0);
    obj.x -= Math.max(mSpeed, 2.5);
    obj.el.style.left = obj.x + "px";
    if (obj.x < -60) { obj.el.remove(); obstacles.splice(i, 1); continue; }
    if (obj.x > 35 && obj.x < 80) {
      let hitH = (obj.type === "ground") ? (obj.name === "hune" ? 40 : 30) : 0;
      if (obj.type === "ground" && position < hitH) triggerGameOver();
      if (obj.type === "bird") {
        let bBot = parseInt(obj.el.style.bottom);
        let bTop = bBot + (obj.name === "tyohino" ? 30 : 20);
        if (position + 40 > bBot && position < bTop) triggerGameOver();
      }
    }
  }
  requestAnimationFrame(gameLoop);
}
gameLoop();