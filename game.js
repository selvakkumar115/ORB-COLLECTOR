const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

if (!context) {
  throw new Error("Unable to initialize the game canvas rendering context.");
}

const player = {
  x: 0,
  y: 0,
  radius: 24,
  rotation: 0,
  animationTime: 0
};
const movementSpeed = 280;
const pressedKeys = new Set();
let isPlaying = false;
let canvasWidth = 0;
let canvasHeight = 0;
let previousFrameTime = 0;

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  canvasWidth = bounds.width;
  canvasHeight = bounds.height;
  canvas.width = Math.round(canvasWidth * pixelRatio);
  canvas.height = Math.round(canvasHeight * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  player.x = Math.min(Math.max(player.radius, player.x), Math.max(player.radius, canvasWidth - player.radius));
  player.y = Math.min(Math.max(player.radius, player.y), Math.max(player.radius, canvasHeight - player.radius));
}

function updatePlayer(deltaTime) {
  const horizontal = Number(pressedKeys.has("d") || pressedKeys.has("ArrowRight"))
    - Number(pressedKeys.has("a") || pressedKeys.has("ArrowLeft"));
  const vertical = Number(pressedKeys.has("s") || pressedKeys.has("ArrowDown"))
    - Number(pressedKeys.has("w") || pressedKeys.has("ArrowUp"));
  const distance = Math.hypot(horizontal, vertical);

  if (distance > 0) {
    const directionX = horizontal / distance;
    const directionY = vertical / distance;
    const targetRotation = Math.atan2(directionY, directionX) + Math.PI / 2;
    const rotationDifference = Math.atan2(
      Math.sin(targetRotation - player.rotation),
      Math.cos(targetRotation - player.rotation)
    );

    player.x += directionX * movementSpeed * deltaTime;
    player.y += directionY * movementSpeed * deltaTime;
    player.rotation += rotationDifference * Math.min(1, deltaTime * 12);
  }

  player.x = Math.min(Math.max(player.radius, player.x), Math.max(player.radius, canvasWidth - player.radius));
  player.y = Math.min(Math.max(player.radius, player.y), Math.max(player.radius, canvasHeight - player.radius));
  player.animationTime += deltaTime;
}

function drawPlayer() {
  const bob = Math.sin(player.animationTime * 4) * 1.5;
  const corePulse = 0.75 + Math.sin(player.animationTime * 5) * 0.12;

  context.save();
  context.translate(player.x, player.y + bob);
  context.rotate(player.rotation);
  context.shadowColor = "#33dfff";
  context.shadowBlur = 24;

  const bodyGradient = context.createLinearGradient(0, -22, 0, 18);
  bodyGradient.addColorStop(0, "#e4fdff");
  bodyGradient.addColorStop(0.35, "#55dfff");
  bodyGradient.addColorStop(1, "#176fba");

  context.beginPath();
  context.moveTo(0, -22);
  context.lineTo(14, -7);
  context.lineTo(12, 10);
  context.lineTo(0, 18);
  context.lineTo(-12, 10);
  context.lineTo(-14, -7);
  context.closePath();
  context.fillStyle = bodyGradient;
  context.fill();
  context.lineWidth = 1.6;
  context.strokeStyle = "#b9f8ff";
  context.stroke();

  context.shadowBlur = 0;
  context.beginPath();
  context.moveTo(0, -10);
  context.lineTo(5.5, 0);
  context.lineTo(0, 9);
  context.lineTo(-5.5, 0);
  context.closePath();
  context.fillStyle = `rgba(255, 255, 255, ${corePulse})`;
  context.fill();

  context.beginPath();
  context.moveTo(-10, 4);
  context.lineTo(-17, 11);
  context.lineTo(-10, 10);
  context.moveTo(10, 4);
  context.lineTo(17, 11);
  context.lineTo(10, 10);
  context.strokeStyle = "rgba(102, 235, 255, 0.9)";
  context.lineWidth = 2;
  context.stroke();
  context.restore();
}

function renderFrame(timestamp) {
  const deltaTime = previousFrameTime === 0
    ? 0
    : Math.min((timestamp - previousFrameTime) / 1000, 0.05);
  previousFrameTime = timestamp;

  context.clearRect(0, 0, canvasWidth, canvasHeight);
  if (isPlaying) {
    updatePlayer(deltaTime);
    drawPlayer();
  }

  window.requestAnimationFrame(renderFrame);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const menuDialog = document.getElementById("menu-dialog");
const dialogTitle = document.getElementById("dialog-title");
const howToPlayContent = document.getElementById("how-to-play-content");
const levelSelectContent = document.getElementById("level-select-content");
const dialogContents = [howToPlayContent, levelSelectContent];
const dialogClose = document.getElementById("dialog-close");
const soundToggle = document.getElementById("sound-toggle");
const soundSetting = document.getElementById("sound-setting");
const menuScreen = document.querySelector(".menu-screen");
const gameHud = document.getElementById("game-hud");
const playButton = document.getElementById("play-button");
const returnMenuButton = document.getElementById("return-menu-button");
const movementKeys = new Set([
  "w", "a", "s", "d",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"
]);
let lastDialogTrigger = null;

function openMenuDialog(title, content, trigger) {
  dialogContents.forEach((section) => {
    section.hidden = section !== content;
  });
  dialogTitle.textContent = title;
  lastDialogTrigger = trigger;
  menuDialog.showModal();
  dialogClose.focus();
}

function startGameplay() {
  pressedKeys.clear();
  isPlaying = true;
  player.x = canvasWidth / 2;
  player.y = canvasHeight / 2;
  player.rotation = 0;
  player.animationTime = 0;
  previousFrameTime = 0;
  menuScreen.hidden = true;
  gameHud.hidden = false;
  returnMenuButton.focus();
}

function returnToMenu() {
  isPlaying = false;
  pressedKeys.clear();
  menuScreen.hidden = false;
  gameHud.hidden = true;
  playButton.focus();
}

playButton.addEventListener("click", startGameplay);
returnMenuButton.addEventListener("click", returnToMenu);

window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (!isPlaying) {
    return;
  }

  if (key === "Escape") {
    event.preventDefault();
    returnToMenu();
    return;
  }

  if (movementKeys.has(key)) {
    event.preventDefault();
    pressedKeys.add(key);
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  pressedKeys.delete(key);
});

window.addEventListener("blur", () => pressedKeys.clear());

document.getElementById("how-to-play-button").addEventListener("click", (event) => {
  openMenuDialog("HOW TO PLAY", howToPlayContent, event.currentTarget);
});

document.getElementById("level-select-button").addEventListener("click", (event) => {
  openMenuDialog("LEVEL SELECT", levelSelectContent, event.currentTarget);
});

dialogClose.addEventListener("click", () => menuDialog.close());
menuDialog.addEventListener("click", (event) => {
  if (event.target === menuDialog) {
    menuDialog.close();
  }
});
menuDialog.addEventListener("close", () => {
  if (lastDialogTrigger) {
    lastDialogTrigger.focus();
    lastDialogTrigger = null;
  }
});

soundToggle.addEventListener("click", () => {
  const isSoundOn = soundToggle.getAttribute("aria-pressed") !== "true";
  soundToggle.setAttribute("aria-pressed", String(isSoundOn));
  soundSetting.textContent = isSoundOn ? "ON" : "OFF";
});

window.requestAnimationFrame(renderFrame);
