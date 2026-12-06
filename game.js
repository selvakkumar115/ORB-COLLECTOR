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
const orbCount = 6;
const orbPalette = [
  { core: "#a9fbff", edge: "#0da9ff", glow: "rgba(35, 205, 255, 0.95)", halo: "rgba(71, 225, 255, 0.55)" },
  { core: "#ffe6b5", edge: "#ff7d32", glow: "rgba(255, 133, 57, 0.9)", halo: "rgba(255, 177, 88, 0.52)" },
  { core: "#ffd1f2", edge: "#d93dff", glow: "rgba(218, 66, 255, 0.92)", halo: "rgba(233, 116, 255, 0.5)" },
  { core: "#d8ffbb", edge: "#4bc779", glow: "rgba(77, 227, 139, 0.9)", halo: "rgba(137, 255, 170, 0.5)" },
  { core: "#fff7a6", edge: "#e5aa28", glow: "rgba(255, 198, 55, 0.92)", halo: "rgba(255, 225, 107, 0.52)" }
];
const orbs = [];
const movementSpeed = 280;
const pressedKeys = new Set();
let isPlaying = false;
let canvasWidth = 0;
let canvasHeight = 0;
let previousFrameTime = 0;

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

function randomBetween(minimum, maximum) {
  return minimum + Math.random() * (maximum - minimum);
}

function updateOrbPosition(orb) {
  const orbitRadius = Math.min(canvasWidth, canvasHeight) * orb.orbitRatio;
  const marginX = orb.radius + orbitRadius;
  const marginY = orb.radius + orbitRadius * orb.orbitVerticalScale;
  const centerX = clamp(orb.anchorX * canvasWidth, marginX, Math.max(marginX, canvasWidth - marginX));
  const centerY = clamp(orb.anchorY * canvasHeight, marginY, Math.max(marginY, canvasHeight - marginY));

  orb.anchorX = centerX / canvasWidth;
  orb.anchorY = centerY / canvasHeight;
  orb.x = centerX + Math.cos(orb.angle) * orbitRadius;
  orb.y = centerY + Math.sin(orb.angle) * orbitRadius * orb.orbitVerticalScale;
}

function createOrb(avoidNearby) {
  const radius = randomBetween(9, 12);
  const orbitRatio = randomBetween(0.035, 0.075);
  const orbitRadius = Math.min(canvasWidth, canvasHeight) * orbitRatio;
  const margin = radius + orbitRadius;
  let bestOrb = null;
  let bestClearance = -Infinity;
  const attempts = avoidNearby ? 24 : 1;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const palette = orbPalette[Math.floor(Math.random() * orbPalette.length)];
    const orb = {
      x: 0,
      y: 0,
      radius,
      anchorX: randomBetween(margin, Math.max(margin, canvasWidth - margin)) / canvasWidth,
      anchorY: randomBetween(margin, Math.max(margin, canvasHeight - margin)) / canvasHeight,
      orbitRatio,
      orbitVerticalScale: randomBetween(0.72, 1.08),
      angle: Math.random() * Math.PI * 2,
      angularSpeed: randomBetween(0.45, 0.9) * (Math.random() < 0.5 ? -1 : 1),
      animationTime: Math.random() * Math.PI * 2,
      palette
    };

    updateOrbPosition(orb);
    let clearance = Math.hypot(player.x - orb.x, player.y - orb.y) - player.radius - orb.radius;
    for (const otherOrb of orbs) {
      clearance = Math.min(
        clearance,
        Math.hypot(otherOrb.x - orb.x, otherOrb.y - orb.y) - otherOrb.radius - orb.radius
      );
    }

    if (clearance > bestClearance) {
      bestOrb = orb;
      bestClearance = clearance;
    }
    if (!avoidNearby || clearance > 48) {
      return orb;
    }
  }

  return bestOrb;
}

function updateOrbs(deltaTime) {
  for (const orb of orbs) {
    orb.angle += orb.angularSpeed * deltaTime;
    orb.animationTime += deltaTime;
    updateOrbPosition(orb);
  }
}

function collectOrbs() {
  for (let index = orbs.length - 1; index >= 0; index -= 1) {
    const orb = orbs[index];
    const touchDistance = player.radius + orb.radius;
    const distanceX = player.x - orb.x;
    const distanceY = player.y - orb.y;

    if (distanceX * distanceX + distanceY * distanceY <= touchDistance * touchDistance) {
      orbs[index] = createOrb(true);
    }
  }
}

function drawOrb(orb) {
  const pulse = 0.9 + Math.sin(orb.animationTime * 4) * 0.1;
  const radius = orb.radius * pulse;

  context.save();
  context.translate(orb.x, orb.y);
  context.shadowColor = orb.palette.glow;
  context.shadowBlur = 20;

  const gradient = context.createRadialGradient(
    -radius * 0.35,
    -radius * 0.38,
    0,
    0,
    0,
    radius
  );
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(0.28, orb.palette.core);
  gradient.addColorStop(1, orb.palette.edge);

  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.fillStyle = gradient;
  context.fill();
  context.lineWidth = 1.4;
  context.strokeStyle = orb.palette.core;
  context.stroke();

  context.shadowBlur = 0;
  context.beginPath();
  context.arc(0, 0, radius + 4 + Math.sin(orb.animationTime * 3) * 1.2, 0, Math.PI * 2);
  context.lineWidth = 1;
  context.strokeStyle = orb.palette.halo;
  context.stroke();
  context.restore();
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  canvasWidth = bounds.width;
  canvasHeight = bounds.height;
  canvas.width = Math.round(canvasWidth * pixelRatio);
  canvas.height = Math.round(canvasHeight * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  player.x = clamp(player.x, player.radius, Math.max(player.radius, canvasWidth - player.radius));
  player.y = clamp(player.y, player.radius, Math.max(player.radius, canvasHeight - player.radius));
  orbs.forEach(updateOrbPosition);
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

  player.x = clamp(player.x, player.radius, Math.max(player.radius, canvasWidth - player.radius));
  player.y = clamp(player.y, player.radius, Math.max(player.radius, canvasHeight - player.radius));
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
    updateOrbs(deltaTime);
    collectOrbs();
    orbs.forEach(drawOrb);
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
  orbs.length = 0;
  for (let index = 0; index < orbCount; index += 1) {
    orbs.push(createOrb(true));
  }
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
