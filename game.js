const startScreen = document.getElementById("startScreen");
const helpScreen = document.getElementById("helpScreen");
const gameScreen = document.getElementById("gameScreen");
const endScreen = document.getElementById("endScreen");

const startBtn = document.getElementById("startBtn");
const helpBtn = document.getElementById("helpBtn");
const backBtns = document.querySelectorAll(".backBtn");
const startStageSelect = document.getElementById("startStageSelect");

const backToMainBtn = document.getElementById("backToMainBtn");
const restartBtn = document.getElementById("restartBtn");
const mainBtn = document.getElementById("mainBtn");
const abilityBtn = document.getElementById("abilityBtn");
const nextCharacterBtn = document.getElementById("nextCharacterBtn");

const stageText = document.getElementById("stageText");
const scoreText = document.getElementById("scoreText");
const lifeText = document.getElementById("lifeText");

const characterText = document.getElementById("characterText");
const characterImg = document.getElementById("characterImg");
const characterChoices = document.querySelectorAll(".characterChoice");

const abilityNameText = document.getElementById("abilityNameText");
const abilityDescText = document.getElementById("abilityDescText");
const abilityCoolText = document.getElementById("abilityCoolText");

const weaponImg = document.getElementById("weaponImg");
const weaponText = document.getElementById("weaponText");
const weaponChoices = document.querySelectorAll(".weaponChoice");

const titanHpText = document.getElementById("titanHpText");
const situationText = document.getElementById("situationText");
const alertBox = document.getElementById("alertBox");

const endTitle = document.getElementById("endTitle");
const endMessage = document.getElementById("endMessage");

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function loadImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

const images = {
  startBg: loadImage("assets/start_background.jpg"),
  stage1Bg: loadImage("assets/stage1_background.jpg"),
  battleBg: loadImage("assets/battle_background.jpg"),

  titanHidden: loadImage("assets/titan_hidden.png"),
  titanBattle: loadImage("assets/titan_battle.png"),

  eren: loadImage("assets/eren.png"),
  mikasa: loadImage("assets/mikasa.png"),
  armin: loadImage("assets/armin.png"),

  weaponBlade: loadImage("assets/weapon_blade.png"),
  weaponCannon: loadImage("assets/weapon_cannon.png"),
  weaponOdm: loadImage("assets/weapon_odm.png"),

  brickNormal: loadImage("assets/brick_normal.png"),
  brickHard: loadImage("assets/brick_hard.png"),
  brickItem: loadImage("assets/brick_item.png"),

  paddleBlade: loadImage("assets/paddle_blade.png"),
  paddleCannon: loadImage("assets/paddle_cannon.png"),
  paddleOdm: loadImage("assets/paddle_odm.png"),

  ball: loadImage("assets/ball_shell.png"),
  steam: loadImage("assets/steam_effect.png")
};

const characters = {
  eren: {
    name: "에렌",
    abilityName: "거인화 분노",
    abilityDesc: "8초 동안 거인 피해 2배",
    alert: "보스전에서 강함. 거인에게 주는 피해가 2배가 됩니다."
  },
  mikasa: {
    name: "미카사",
    abilityName: "초고속 베기",
    abilityDesc: "주변 벽돌 즉시 파괴",
    alert: "벽돌 정리에 강함. 3단계에서는 거인에게 고정 피해를 줍니다."
  },
  armin: {
    name: "아르민",
    abilityName: "전략 지휘",
    abilityDesc: "증기 공격 지연",
    alert: "생존에 강함. 거인의 증기 공격 간격을 늦춥니다."
  }
};

const weapons = {
  blade: {
    name: "검",
    speed: 1,
    damage: 1,
    paddle: 1,
    desc: "균형형: 속도, 공격력, 패들 길이가 안정적입니다."
  },
  cannon: {
    name: "대포",
    speed: 0.75,
    damage: 2,
    paddle: 0.9,
    desc: "화력형: 공은 느리지만 거인 피해가 2배입니다."
  },
  odm: {
    name: "입체기동",
    speed: 1.25,
    damage: 1,
    paddle: 1.15,
    desc: "기동형: 공이 빠르고 패들이 길지만 제어가 어렵습니다."
  }
};

let selectedStartStage = 1;
let selectedWeapon = "blade";

let characterOrder = ["eren", "mikasa", "armin"];
let currentCharacterIndex = 0;

let gameRunning = false;
let animationId = null;

let stage = 1;
let score = 0;
let lives = 3;

let mouseX = canvas.width / 2;
let ballLaunched = false;

let situation = "성벽 안은 조용하다.";
let alerts = [];

let abilityCooldown = 0;
let abilityTimer = 0;
let damageBoost = 1;
let arminDelay = false;

let itemPaddleTimer = 0;
let slowBallTimer = 0;
let slowBallActive = false;
let shieldActive = false;

let paddle = {
  x: canvas.width / 2 - 95,
  y: canvas.height - 45,
  width: 190,
  baseWidth: 190,
  height: 22
};

let ball = {
  x: canvas.width / 2,
  y: canvas.height - 80,
  radius: 16,
  dx: 4,
  dy: -4
};

let bricks = [];
let brickCols = 12;
let brickWidth = 72;
let brickHeight = 28;
let brickPadding = 8;
let brickOffsetTop = 165;
let brickOffsetLeft = 80;

let titan = {
  x: canvas.width / 2,
  hp: 30,
  maxHp: 30,
  direction: 1,
  attackTimer: 0,
  steamAlpha: 0
};

startBtn.addEventListener("click", startGame);

helpBtn.addEventListener("click", function () {
  showScreen(helpScreen);
});

for (let i = 0; i < backBtns.length; i++) {
  backBtns[i].addEventListener("click", function () {
    showScreen(startScreen);
  });
}

backToMainBtn.addEventListener("click", function () {
  stopGame();
  showScreen(startScreen);
});

restartBtn.addEventListener("click", startGame);

mainBtn.addEventListener("click", function () {
  showScreen(startScreen);
});

abilityBtn.addEventListener("click", useAbility);
nextCharacterBtn.addEventListener("click", changeCharacter);

for (let i = 0; i < characterChoices.length; i++) {
  characterChoices[i].addEventListener("click", function () {
    setCurrentCharacter(this.dataset.character);
  });
}

for (let i = 0; i < weaponChoices.length; i++) {
  weaponChoices[i].addEventListener("click", function () {
    selectedWeapon = this.dataset.weapon;
    applyWeaponStats();
    resetBall();

    situation = weapons[selectedWeapon].name + " 무기로 변경했다.";
    addAlert("weapon", "무기 변경", weapons[selectedWeapon].desc);
    updateUI();
  });
}

canvas.addEventListener("mousemove", function (e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  mouseX = (e.clientX - rect.left) * scaleX;
});

canvas.addEventListener("click", function () {
  if (!ballLaunched && gameRunning) {
    ballLaunched = true;
    situation = "공을 발사했다.";
    addAlert("system", "전투 시작", "공이 발사되었습니다.");
  }
});

function showScreen(screen) {
  const screens = document.querySelectorAll(".screen");

  for (let i = 0; i < screens.length; i++) {
    screens[i].classList.remove("active");
  }

  screen.classList.add("active");
}

function startGame() {
  stopGame();
  showScreen(gameScreen);

  selectedStartStage = Number(startStageSelect.value);

  stage = selectedStartStage;
  score = 0;
  lives = 3;

  currentCharacterIndex = 0;
  selectedWeapon = "blade";

  ballLaunched = false;
  abilityCooldown = 0;
  abilityTimer = 0;
  damageBoost = 1;
  arminDelay = false;

  itemPaddleTimer = 0;
  slowBallTimer = 0;
  slowBallActive = false;
  shieldActive = false;

  alerts = [];
  addAlert("system", "게임 시작", stage + "단계에서 게임을 시작합니다.");

  if (stage === 1) {
    situation = "성벽 안쪽에서 벽돌을 깨기 시작한다.";
  } else if (stage === 2) {
    situation = "벽돌 뒤에 숨겨진 무언가가 있다.";
  } else {
    situation = "거인과의 전투가 시작되었다.";
  }

  titan.maxHp = 30;
  titan.hp = titan.maxHp;
  titan.x = canvas.width / 2;
  titan.direction = 1;
  titan.attackTimer = 0;
  titan.steamAlpha = 0;

  applyWeaponStats();
  resetBall();
  createBricks();

  gameRunning = true;
  draw();
}

function stopGame() {
  gameRunning = false;

  if (animationId) {
    cancelAnimationFrame(animationId);
  }
}

function setCurrentCharacter(characterKey) {
  let index = characterOrder.indexOf(characterKey);

  if (index === -1) {
    return;
  }

  currentCharacterIndex = index;
  abilityCooldown = 0;
  abilityTimer = 0;
  damageBoost = 1;
  arminDelay = false;

  situation = characters[characterKey].name + "로 변경했다.";
  addAlert("ability", "캐릭터 변경", characters[characterKey].name + " 선택: " + characters[characterKey].alert);

  updateUI();
}

function changeCharacter() {
  currentCharacterIndex++;

  if (currentCharacterIndex >= characterOrder.length) {
    currentCharacterIndex = 0;
  }

  const key = characterOrder[currentCharacterIndex];
  situation = characters[key].name + "로 교대했다.";
  addAlert("ability", "캐릭터 교대", characters[key].name + " 등장: " + characters[key].alert);

  updateUI();
}

function addAlert(type, title, message) {
  alerts.unshift({
    type: type,
    title: title,
    message: message
  });

  if (alerts.length > 4) {
    alerts.pop();
  }

  renderAlerts();
}

function renderAlerts() {
  if (!alertBox) {
    return;
  }

  alertBox.innerHTML = "";

  if (alerts.length === 0) {
    const empty = document.createElement("div");
    empty.className = "alert-line alert-empty";
    empty.textContent = "아직 발생한 효과가 없습니다.";
    alertBox.appendChild(empty);
    return;
  }

  for (let i = 0; i < alerts.length; i++) {
    const line = document.createElement("div");
    line.className = "alert-line alert-" + alerts[i].type;
    line.innerHTML = "<strong>" + alerts[i].title + "</strong> " + alerts[i].message;
    alertBox.appendChild(line);
  }
}

function applyWeaponStats() {
  const weapon = weapons[selectedWeapon];

  paddle.baseWidth = 190 * weapon.paddle;
  paddle.width = paddle.baseWidth;

  if (itemPaddleTimer > 0) {
    paddle.width += 45;
  }

  let baseSpeed;

  if (stage === 1) {
    baseSpeed = 4;
  } else if (stage === 2) {
    baseSpeed = 4.5;
  } else {
    baseSpeed = 5;
  }

  let finalSpeed = baseSpeed * weapon.speed;

  if (slowBallActive) {
    finalSpeed *= 0.7;
  }

  ball.dx = ball.dx >= 0 ? finalSpeed : -finalSpeed;
  ball.dy = ball.dy >= 0 ? finalSpeed : -finalSpeed;
}

function createBricks() {
  bricks = [];

  if (stage === 3) {
    return;
  }

  let rows = stage === 1 ? 5 : 7;

  for (let r = 0; r < rows; r++) {
    bricks[r] = [];

    for (let c = 0; c < brickCols; c++) {
      let type = "normal";
      let hp = 1;

      if (stage === 1 && r === rows - 1 && c % 4 === 0) {
        type = "item";
      }

      if (stage === 2) {
        if (r % 2 === 0 && c % 4 === 0) {
          type = "hard";
          hp = 2;
        }

        if (r === rows - 1 && c % 5 === 0) {
          type = "item";
          hp = 1;
        }
      }

      bricks[r][c] = {
        x: c * (brickWidth + brickPadding) + brickOffsetLeft,
        y: r * (brickHeight + brickPadding) + brickOffsetTop,
        width: brickWidth,
        height: brickHeight,
        hp: hp,
        type: type,
        visible: true
      };
    }
  }
}

function draw() {
  if (!gameRunning) {
    return;
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();

  if (stage === 1) {
    drawBricks();
  }

  if (stage === 2) {
    drawHiddenTitanOnlyInBrokenBrickArea();
    drawBricks();
  }

  if (stage === 3) {
    drawTitanBattle();
    drawTitanHPBar();
    drawSteamAttack();
  }

  drawPaddle();
  drawBall();

  movePaddle();
  moveBall();
  collisionDetection();
  updateItemTimers();
  updateAbilityState();
  updateTitan();
  checkStageClear();
  updateUI();

  animationId = requestAnimationFrame(draw);
}

function drawBackground() {
  let bgImage;

  if (stage === 1) {
    bgImage = images.stage1Bg;
  } else {
    bgImage = images.battleBg;
  }

  if (bgImage.complete && bgImage.naturalWidth !== 0) {
    ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
  } else {
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawBricks() {
  for (let r = 0; r < bricks.length; r++) {
    for (let c = 0; c < bricks[r].length; c++) {
      const b = bricks[r][c];

      if (!b.visible) {
        continue;
      }

      let img = images.brickNormal;

      if (b.type === "hard") {
        img = images.brickHard;
      }

      if (b.type === "item") {
        img = images.brickItem;
      }

      if (img.complete && img.naturalWidth !== 0) {
        ctx.drawImage(img, b.x, b.y, b.width, b.height);
      } else {
        if (b.type === "normal") ctx.fillStyle = "#9a8d7d";
        if (b.type === "hard") ctx.fillStyle = "#55504a";
        if (b.type === "item") ctx.fillStyle = "#b88a2d";

        ctx.fillRect(b.x, b.y, b.width, b.height);
      }

      ctx.strokeStyle = "rgba(0,0,0,0.8)";
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.width, b.height);

      if (b.type === "hard") {
        ctx.fillStyle = "white";
        ctx.font = "13px Arial";
        ctx.fillText("×" + b.hp, b.x + 29, b.y + 19);
      }

      if (b.type === "item") {
        ctx.fillStyle = "#fff4b0";
        ctx.font = "18px Arial";
        ctx.fillText("★", b.x + 28, b.y + 21);
      }
    }
  }
}

function drawHiddenTitanOnlyInBrokenBrickArea() {
  ctx.save();

  let hasBrokenArea = false;
  ctx.beginPath();

  for (let r = 0; r < bricks.length; r++) {
    for (let c = 0; c < bricks[r].length; c++) {
      const b = bricks[r][c];

      if (!b.visible) {
        ctx.rect(b.x, b.y, b.width, b.height);
        hasBrokenArea = true;
      }
    }
  }

  if (hasBrokenArea) {
    ctx.clip();

    if (images.titanHidden.complete && images.titanHidden.naturalWidth !== 0) {
      ctx.drawImage(
        images.titanHidden,
        brickOffsetLeft,
        brickOffsetTop,
        brickCols * (brickWidth + brickPadding) - brickPadding,
        7 * (brickHeight + brickPadding) - brickPadding
      );
    } else {
      ctx.fillStyle = "#5b2a24";
      ctx.fillRect(brickOffsetLeft, brickOffsetTop, 950, 250);
    }
  }

  ctx.restore();

  ctx.fillStyle = "rgba(255,255,255,0.94)";
  ctx.font = "23px Arial";

  let ratio = getBrokenRatio();

  if (ratio < 0.15) {
    ctx.fillText("벽돌 뒤에 무언가 있다. 하지만 아직 알 수 없다.", 325, 95);
  } else if (ratio < 0.45) {
    ctx.fillText("벽돌 틈 사이로 거대한 형체가 보이기 시작한다.", 305, 95);
  } else if (ratio < 0.75) {
    ctx.fillText("벽 속에 숨겨진 거인의 모습이 드러나고 있다.", 315, 95);
  } else {
    ctx.fillText("벽은 거인을 숨기고 있었다.", 405, 95);
  }
}

function drawTitanBattle() {
  if (images.titanBattle.complete && images.titanBattle.naturalWidth !== 0) {
    ctx.drawImage(images.titanBattle, titan.x - 300, -10, 600, 360);
  } else {
    ctx.fillStyle = "#4b302a";
    ctx.beginPath();
    ctx.ellipse(titan.x, 95, 120, 145, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff5a2a";
    ctx.beginPath();
    ctx.ellipse(titan.x - 42, 70, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(titan.x + 42, 70, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgba(255, 70, 45, 0.13)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "rgba(255,255,255,0.95)";
  ctx.font = "24px Arial";
  ctx.fillText("벽은 무너졌다. 이제 거인과 직접 싸워야 한다.", 310, 95);
}

function drawPaddle() {
  ctx.save();

  let img = images.paddleBlade;

  if (selectedWeapon === "cannon") {
    img = images.paddleCannon;
    ctx.shadowColor = "#ff7b2f";
  } else if (selectedWeapon === "odm") {
    img = images.paddleOdm;
    ctx.shadowColor = "#00d9ff";
  } else {
    ctx.shadowColor = "#f0d6a0";
  }

  ctx.shadowBlur = 18;

  if (img.complete && img.naturalWidth !== 0) {
    ctx.drawImage(img, paddle.x, paddle.y - 14, paddle.width, paddle.height + 30);
  } else {
    if (selectedWeapon === "blade") {
      drawBladePaddle();
    } else if (selectedWeapon === "cannon") {
      drawCannonPaddle();
    } else {
      drawOdmPaddle();
    }
  }

  ctx.restore();

  if (shieldActive) {
    ctx.strokeStyle = "rgba(120, 210, 255, 0.95)";
    ctx.lineWidth = 4;
    ctx.strokeRect(paddle.x - 5, paddle.y - 6, paddle.width + 10, paddle.height + 12);
  }
}

function drawBladePaddle() {
  const g = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x, paddle.y + paddle.height);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.45, "#c7a26a");
  g.addColorStop(1, "#50340f");

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 10);
  ctx.fill();

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(paddle.x + 20, paddle.y + 5, paddle.width - 40, 4);
}

function drawCannonPaddle() {
  ctx.fillStyle = "#2b2b2b";
  ctx.beginPath();
  ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 8);
  ctx.fill();

  ctx.fillStyle = "#7a7a7a";
  ctx.fillRect(paddle.x + 15, paddle.y + 4, paddle.width - 30, 7);

  ctx.fillStyle = "#ff7b2f";
  ctx.beginPath();
  ctx.arc(paddle.x + paddle.width / 2, paddle.y + paddle.height / 2, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawOdmPaddle() {
  const g = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x, paddle.y + paddle.height);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.45, "#00d9ff");
  g.addColorStop(1, "#1b2d3a");

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 10);
  ctx.fill();

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(paddle.x + 12, paddle.y + 5);
  ctx.lineTo(paddle.x + paddle.width - 12, paddle.y + 5);
  ctx.stroke();
}

function drawBall() {
  ctx.save();
  ctx.shadowColor = slowBallActive ? "#99ddff" : "#00d9ff";
  ctx.shadowBlur = 20;

  if (images.ball.complete && images.ball.naturalWidth !== 0) {
    ctx.drawImage(
      images.ball,
      ball.x - ball.radius,
      ball.y - ball.radius,
      ball.radius * 2,
      ball.radius * 2
    );
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#00d9ff";
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  ctx.restore();

  if (!ballLaunched) {
    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.font = "18px Arial";
    ctx.fillText("클릭해서 발사", ball.x - 55, ball.y - 32);
  }
}

function drawTitanHPBar() {
  const x = canvas.width / 2 - 170;
  const y = 25;
  const w = 340;
  const h = 18;

  ctx.fillStyle = "#222";
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = "#b42424";
  ctx.fillRect(x, y, w * (titan.hp / titan.maxHp), h);

  ctx.strokeStyle = "white";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  ctx.fillStyle = "white";
  ctx.font = "16px Arial";
  ctx.fillText("TITAN HP", x + 130, y + 14);
}

function drawSteamAttack() {
  if (titan.steamAlpha > 0) {
    ctx.globalAlpha = titan.steamAlpha;

    if (images.steam.complete && images.steam.naturalWidth !== 0) {
      ctx.drawImage(images.steam, 80, 150, canvas.width - 160, 340);
    } else {
      ctx.fillStyle = "rgba(220,220,220,0.8)";
      ctx.beginPath();
      ctx.ellipse(canvas.width / 2, 330, 450, 160, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;

    ctx.fillStyle = "rgba(255,255,255," + titan.steamAlpha + ")";
    ctx.font = "30px Arial";
    ctx.fillText("거인의 증기 공격!", canvas.width / 2 - 125, 330);

    titan.steamAlpha -= 0.01;
  }
}

function movePaddle() {
  let targetX = mouseX - paddle.width / 2;

  if (targetX < 70) {
    targetX = 70;
  }

  if (targetX > canvas.width - 70 - paddle.width) {
    targetX = canvas.width - 70 - paddle.width;
  }

  paddle.x += (targetX - paddle.x) * 0.35;
}

function moveBall() {
  if (!ballLaunched) {
    ball.x = paddle.x + paddle.width / 2;
    ball.y = paddle.y - 20;
    return;
  }

  ball.x += ball.dx;
  ball.y += ball.dy;

  if (ball.x + ball.radius > canvas.width - 70 || ball.x - ball.radius < 70) {
    ball.dx = -ball.dx;
  }

  if (ball.y - ball.radius < 0) {
    ball.dy = -ball.dy;
  }

  if (
    ball.x > paddle.x &&
    ball.x < paddle.x + paddle.width &&
    ball.y + ball.radius > paddle.y &&
    ball.y - ball.radius < paddle.y + paddle.height
  ) {
    ball.dy = -Math.abs(ball.dy);

    let hitPoint = ball.x - (paddle.x + paddle.width / 2);
    ball.dx = hitPoint * 0.08;
  }

  if (ball.y + ball.radius > canvas.height) {
    if (shieldActive) {
      shieldActive = false;
      situation = "방패가 공을 한 번 막아냈다.";
      addAlert("item", "방패 발동", "생명 감소 없이 공을 다시 발사할 수 있습니다.");
      resetBall();
      return;
    }

    lives--;

    if (lives <= 0) {
      gameOver("생명을 모두 잃었습니다.");
    } else {
      addAlert("system", "생명 감소", "공을 놓쳤습니다. 남은 생명: " + lives);
      changeCharacter();
      resetBall();
    }
  }
}

function collisionDetection() {
  if (stage !== 3) {
    for (let r = 0; r < bricks.length; r++) {
      for (let c = 0; c < bricks[r].length; c++) {
        const b = bricks[r][c];

        if (!b.visible) {
          continue;
        }

        if (
          ball.x > b.x &&
          ball.x < b.x + b.width &&
          ball.y > b.y &&
          ball.y < b.y + b.height
        ) {
          ball.dy = -ball.dy;
          b.hp--;

          if (b.hp <= 0) {
            b.visible = false;

            if (b.type === "normal") {
              score += 50;
            }

            if (b.type === "hard") {
              score += 120;
            }

            if (b.type === "item") {
              score += 180;
              itemEffect();
            }

            if (stage === 2) {
              situation = "벽돌이 깨진 자리에서 거인의 일부가 보인다.";
            }
          }

          return;
        }
      }
    }
  }

  if (stage === 3) {
    let dx = ball.x - titan.x;
    let dy = ball.y - 115;
    let distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 130 && ball.dy < 0) {
      ball.dy = Math.abs(ball.dy);

      let damage = weapons[selectedWeapon].damage * damageBoost;
      titan.hp -= damage;
      score += 200 * damage;

      situation = "거인에게 공격이 명중했다! -" + damage + " HP";
      addAlert("system", "거인 타격", damage + " 피해를 주었습니다.");

      if (titan.hp <= 0) {
        titan.hp = 0;
        gameClear("거인을 쓰러뜨렸습니다! 최종 승리!");
      }
    }
  }
}

function itemEffect() {
  const n = Math.floor(Math.random() * 7);

  if (n === 0) {
    lives++;
    situation = "보급품 발견. 생명 +1";
    addAlert("item", "보급품", "생명이 1 증가했습니다.");
  }

  if (n === 1) {
    itemPaddleTimer = 600;
    applyWeaponStats();
    situation = "강화 장비 획득. 패들이 10초 동안 길어졌다.";
    addAlert("item", "강화 장비", "패들이 10초 동안 길어집니다.");
  }

  if (n === 2) {
    slowBallTimer = 480;
    slowBallActive = true;
    applyWeaponStats();
    situation = "냉각탄 발동. 공 속도가 8초 동안 느려졌다.";
    addAlert("item", "냉각탄", "공 속도가 8초 동안 느려집니다.");
  }

  if (n === 3) {
    score += 500;
    situation = "작전 성공. 추가 점수 +500";
    addAlert("item", "작전 성공", "추가 점수 500점을 획득했습니다.");
  }

  if (n === 4) {
    abilityCooldown = 0;
    situation = "응급 정비. 능력 쿨타임 초기화.";
    addAlert("item", "응급 정비", "캐릭터 능력을 바로 사용할 수 있습니다.");
  }

  if (n === 5) {
    shieldActive = true;
    situation = "방패 획득. 공을 한 번 놓쳐도 생명 감소 없음.";
    addAlert("item", "방패", "공을 한 번 놓쳐도 생명이 줄지 않습니다.");
  }

  if (n === 6) {
    if (stage === 3) {
      titan.hp -= 4;
      score += 500;
      situation = "폭발탄 명중. 거인 HP -4";
      addAlert("item", "폭발탄", "거인에게 4 피해를 주었습니다.");
    } else {
      score += 700;
      situation = "폭발탄 발견. 추가 점수 +700";
      addAlert("item", "폭발탄", "추가 점수 700점을 획득했습니다.");
    }
  }
}

function updateItemTimers() {
  if (itemPaddleTimer > 0) {
    itemPaddleTimer--;

    if (itemPaddleTimer === 0) {
      applyWeaponStats();
      addAlert("item", "강화 종료", "패들 길이가 원래대로 돌아왔습니다.");
    }
  }

  if (slowBallTimer > 0) {
    slowBallTimer--;

    if (slowBallTimer === 0) {
      slowBallActive = false;
      applyWeaponStats();
      addAlert("item", "냉각 종료", "공 속도가 원래대로 돌아왔습니다.");
    }
  }
}

function checkStageClear() {
  if (stage === 3) {
    return;
  }

  let remain = 0;

  for (let r = 0; r < bricks.length; r++) {
    for (let c = 0; c < bricks[r].length; c++) {
      if (bricks[r][c].visible) {
        remain++;
      }
    }
  }

  if (remain === 0) {
    if (stage === 1) {
      stage = 2;
      situation = "벽돌 뒤에서 이상한 기척이 느껴진다.";
      addAlert("system", "2단계 진입", "벽 뒤의 거인이 조금씩 드러납니다.");
      createBricks();
      resetBall();
    } else if (stage === 2) {
      stage = 3;
      situation = "벽돌이 모두 사라졌다. 거인과 전투 시작.";
      addAlert("system", "3단계 진입", "이제 거인과 직접 전투합니다.");
      createBricks();
      resetBall();
    }
  }
}

function updateTitan() {
  if (stage !== 3) {
    return;
  }

  titan.x += titan.direction * 1.2;

  if (titan.x > canvas.width / 2 + 130) {
    titan.direction = -1;
  }

  if (titan.x < canvas.width / 2 - 130) {
    titan.direction = 1;
  }

  titan.attackTimer++;

  let attackLimit = arminDelay ? 730 : 430;

  if (titan.attackTimer > attackLimit) {
    titan.attackTimer = 0;
    titan.steamAlpha = 0.45;
    ball.dx += Math.random() * 2 - 1;
    situation = "거인의 증기 공격. 시야가 흐려진다.";
    addAlert("system", "거인 공격", "증기 공격으로 공의 방향이 흔들립니다.");
  }
}

function useAbility() {
  if (!gameRunning) {
    return;
  }

  if (abilityCooldown > 0) {
    situation = "아직 능력을 사용할 수 없다.";
    addAlert("ability", "능력 대기", Math.ceil(abilityCooldown / 60) + "초 후 사용할 수 있습니다.");
    return;
  }

  const current = characterOrder[currentCharacterIndex];

  if (current === "eren") {
    damageBoost = 2;
    abilityTimer = 480;
    abilityCooldown = 900;
    situation = "에렌 능력 발동. 거인 피해 2배.";
    addAlert("ability", "에렌 능력", "8초 동안 거인에게 주는 피해가 2배가 됩니다.");
  }

  if (current === "mikasa") {
    slashNearbyBricks();
    abilityCooldown = 700;
    situation = "미카사 능력 발동. 주변 벽돌 파괴.";
    addAlert("ability", "미카사 능력", "공 주변의 벽돌을 즉시 파괴합니다.");
  }

  if (current === "armin") {
    arminDelay = true;
    abilityTimer = 700;
    abilityCooldown = 900;
    situation = "아르민 능력 발동. 증기 공격 지연.";
    addAlert("ability", "아르민 능력", "거인의 증기 공격 간격이 길어집니다.");
  }
}

function slashNearbyBricks() {
  if (stage === 3) {
    titan.hp -= 3;
    score += 600;
    situation = "미카사가 거인을 직접 공격했다. -3 HP";
    addAlert("ability", "직접 공격", "거인에게 3 피해를 주었습니다.");

    if (titan.hp <= 0) {
      titan.hp = 0;
      gameClear("거인을 쓰러뜨렸습니다! 최종 승리!");
    }

    return;
  }

  let count = 0;

  for (let r = 0; r < bricks.length; r++) {
    for (let c = 0; c < bricks[r].length; c++) {
      const b = bricks[r][c];

      if (b.visible) {
        const cx = b.x + b.width / 2;
        const cy = b.y + b.height / 2;
        const dx = cx - ball.x;
        const dy = cy - ball.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 120) {
          b.visible = false;
          score += 60;
          count++;
        }
      }
    }
  }

  addAlert("ability", "벽돌 파괴", count + "개의 벽돌을 베어냈습니다.");
}

function updateAbilityState() {
  if (abilityCooldown > 0) {
    abilityCooldown--;
  }

  if (abilityTimer > 0) {
    abilityTimer--;

    if (abilityTimer === 0) {
      damageBoost = 1;
      arminDelay = false;
      addAlert("ability", "능력 종료", "캐릭터 능력 효과가 종료되었습니다.");
    }
  }
}

function resetBall() {
  ballLaunched = false;
  applyWeaponStats();
  ball.x = paddle.x + paddle.width / 2;
  ball.y = paddle.y - 20;
}

function getBrokenRatio() {
  let total = 0;
  let broken = 0;

  for (let r = 0; r < bricks.length; r++) {
    for (let c = 0; c < bricks[r].length; c++) {
      total++;

      if (!bricks[r][c].visible) {
        broken++;
      }
    }
  }

  if (total === 0) {
    return 0;
  }

  return broken / total;
}

function updateSelectedCharacterUI() {
  const currentKey = characterOrder[currentCharacterIndex];

  for (let i = 0; i < characterChoices.length; i++) {
    if (characterChoices[i].dataset.character === currentKey) {
      characterChoices[i].classList.add("selected");
    } else {
      characterChoices[i].classList.remove("selected");
    }
  }
}

function updateSelectedWeaponUI() {
  for (let i = 0; i < weaponChoices.length; i++) {
    if (weaponChoices[i].dataset.weapon === selectedWeapon) {
      weaponChoices[i].classList.add("selected");
    } else {
      weaponChoices[i].classList.remove("selected");
    }
  }
}

function updateUI() {
  stageText.textContent = "0" + stage;
  scoreText.textContent = String(score).padStart(6, "0");

  let hearts = "";

  for (let i = 0; i < lives; i++) {
    hearts += "❤ ";
  }

  if (shieldActive) {
    hearts += "🛡";
  }

  lifeText.textContent = hearts;

  const currentKey = characterOrder[currentCharacterIndex];
  const currentCharacter = characters[currentKey];

  characterImg.src = "assets/" + currentKey + ".png";
  characterText.textContent = currentCharacter.name;
  abilityNameText.textContent = currentCharacter.abilityName;
  abilityDescText.textContent = currentCharacter.abilityDesc;

  weaponImg.src = "assets/weapon_" + selectedWeapon + ".png";
  weaponText.textContent = weapons[selectedWeapon].name;

  if (abilityCooldown > 0) {
    abilityCoolText.textContent = "대기 " + Math.ceil(abilityCooldown / 60) + "초";
  } else {
    abilityCoolText.textContent = "사용 가능";
  }

  if (stage === 3) {
    titanHpText.textContent = titan.hp + " / " + titan.maxHp;
  } else {
    titanHpText.textContent = "---";
  }

  situationText.textContent = situation;

  updateSelectedCharacterUI();
  updateSelectedWeaponUI();
  renderAlerts();
}

function gameOver(message) {
  stopGame();
  endTitle.textContent = "게임 종료";
  endMessage.textContent = message;
  showScreen(endScreen);
}

function gameClear(message) {
  stopGame();
  endTitle.textContent = "게임 클리어!";
  endMessage.textContent = message;
  showScreen(endScreen);
}