const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

if (!context) {
  throw new Error("Unable to initialize the game canvas rendering context.");
}

const player = {
  x: 0,
  y: 0,
  radius: 24,
  hitboxRadius: 18,
  rotation: 0,
  animationTime: 0,
  velocityX: 0,
  velocityY: 0
};
const difficultyConfigs = {
  easy: {
    label: "EASY",
    movementSpeed: 360,
    orbSpeedMultiplier: 0.7,
    hazardSpeedMultiplier: 0.7,
    centralHazardScale: 0.82,
    movingHazardScale: 0.85,
    timeSeconds: 120,
    lives: 5,
    description: "120 seconds · 5 lives · quicker movement, slower orbs, and smaller, slower hazards."
  },
  normal: {
    label: "NORMAL",
    movementSpeed: 320,
    orbSpeedMultiplier: 0.9,
    hazardSpeedMultiplier: 0.9,
    centralHazardScale: 0.92,
    movingHazardScale: 0.92,
    timeSeconds: 120,
    lives: 5,
    description: "120 seconds · 5 lives · steady movement with reduced orb and hazard speeds."
  },
  hard: {
    label: "HARD",
    movementSpeed: 280,
    orbSpeedMultiplier: 1.1,
    hazardSpeedMultiplier: 1.1,
    centralHazardScale: 1.04,
    movingHazardScale: 1.05,
    timeSeconds: 90,
    lives: 3,
    description: "90 seconds · 3 lives · faster orbs and hazards with less forgiving movement."
  }
};
const orbPalette = [
  { core: "#a9fbff", edge: "#0da9ff", glow: "rgba(35, 205, 255, 0.95)", halo: "rgba(71, 225, 255, 0.55)" },
  { core: "#ffe6b5", edge: "#ff7d32", glow: "rgba(255, 133, 57, 0.9)", halo: "rgba(255, 177, 88, 0.52)" },
  { core: "#ffd1f2", edge: "#d93dff", glow: "rgba(218, 66, 255, 0.92)", halo: "rgba(233, 116, 255, 0.5)" },
  { core: "#d8ffbb", edge: "#4bc779", glow: "rgba(77, 227, 139, 0.9)", halo: "rgba(137, 255, 170, 0.5)" },
  { core: "#fff7a6", edge: "#e5aa28", glow: "rgba(255, 198, 55, 0.92)", halo: "rgba(255, 225, 107, 0.52)" }
];
const levelConfigs = {
  1: {
    name: "ORB TRAINING",
    eyebrow: "LEVEL 01 / TRAINING SIMULATION",
    objective: "OBJECTIVE: COLLECT 10 ORBS",
    startLabel: "START TRAINING",
    orbCount: 1,
    collectionGoal: 10,
    orbSpeedMultiplier: 1,
    hazardSpeedMultiplier: 1,
    instructions: [
      "Move with W, A, S, D or the arrow keys.",
      "Collect the single orbiting orb; a new target appears after each collection.",
      "Avoid the central hazard and two static barriers. Hazard hits cost one life."
    ],
    completionMessage: "Orb Training complete. Cyber Drift is ready."
  },
  2: {
    name: "CYBER DRIFT",
    eyebrow: "LEVEL 02 / SENTINEL SECTOR",
    objective: "OBJECTIVE: COLLECT 15 ORBS",
    startLabel: "START CYBER DRIFT",
    orbCount: 2,
    collectionGoal: 15,
    orbSpeedMultiplier: 0.9,
    hazardSpeedMultiplier: 0.95,
    instructions: [
      "Move with W, A, S, D or the arrow keys.",
      "Collect both orbiting orbs; each target follows its own path and respawns when collected.",
      "Avoid the central hazard, two static barriers, and one moving side-lane sentinel."
    ],
    completionMessage: "Cyber Drift complete. All targets secured."
  },
  3: {
    name: "ORB STORM",
    eyebrow: "LEVEL 03 / LASER FIELD",
    objective: "OBJECTIVE: COLLECT 20 ORBS",
    startLabel: "START ORB STORM",
    orbCount: 4,
    collectionGoal: 20,
    orbSpeedMultiplier: 1.35,
    hazardSpeedMultiplier: 1.35,
    instructions: [
      "Move with W, A, S, D or the arrow keys.",
      "Collect four faster-moving orbiting orbs; each target respawns when collected.",
      "Avoid the central hazard, two rotating lasers, and moving barriers; amber warnings precede their active windows."
    ],
    completionMessage: "Orb Storm complete. Hazard Zone is ready."
  },
  4: {
    name: "HAZARD ZONE",
    eyebrow: "LEVEL 04 / PERIMETER RUN",
    objective: "OBJECTIVE: COLLECT 25 ORBS",
    startLabel: "ENTER HAZARD ZONE",
    orbCount: 4,
    collectionGoal: 25,
    orbSpeedMultiplier: 1.6,
    hazardSpeedMultiplier: 1.6,
    instructions: [
      "Move with W, A, S, D or the arrow keys.",
      "Collect four rotating targets while following the narrow cyan perimeter route.",
      "Two moving sentinels and three rotating blades activate in timed waves; amber marks the warning period."
    ],
    completionMessage: "Hazard Zone complete. Ultimate Orb Challenge is ready."
  },
  5: {
    name: "ULTIMATE ORB CHALLENGE",
    eyebrow: "LEVEL 05 / FINAL ORB PROTOCOL",
    objective: "OBJECTIVE: COLLECT 30 ORBS",
    startLabel: "BEGIN FINAL CHALLENGE",
    orbCount: 5,
    collectionGoal: 30,
    orbSpeedMultiplier: 1.8,
    hazardSpeedMultiplier: 1.85,
    powerUpInitialDelay: 3,
    powerUpSpawnInterval: 7,
    powerUpWorldLifetime: 12,
    powerUpRetryDelay: 3,
    instructions: [
      "Move with W, A, S, D or the arrow keys.",
      "Collect five orbs while avoiding three moving hazards and three rotating lasers.",
      "Patterns alternate between rotating barriers and sweeps; power-ups arrive sooner and more often."
    ],
    completionMessage: "ULTIMATE ORB CHALLENGE COMPLETE. You conquered ORB COLLECTOR!"
  }
};
const movingHazardPaths = [
  { centerX: 0.17, horizontalAmplitude: 0.05, verticalAmplitude: 0.11, speed: 0.68, phase: 0, color: "#44e5ff" }
];
const levelOrbPaths = [
  { orbitRatio: 0.045, verticalScale: 0.72, angle: 0, angularSpeed: 0.65 },
  { orbitRatio: 0.075, verticalScale: 1.08, angle: Math.PI * 0.65, angularSpeed: -0.8 },
  { orbitRatio: 0.055, verticalScale: 0.92, angle: Math.PI * 1.1, angularSpeed: 0.9 },
  { orbitRatio: 0.09, verticalScale: 0.8, angle: Math.PI * 1.55, angularSpeed: -1 }
];
const levelFourOrbPaths = [
  { anchorAngle: Math.PI * 0.25, orbitRatio: 0.018, verticalScale: 1, angle: 0.4, angularSpeed: 0.65 },
  { anchorAngle: Math.PI * 0.75, orbitRatio: 0.018, verticalScale: 1, angle: Math.PI * 0.8, angularSpeed: -0.75 },
  { anchorAngle: Math.PI * 1.25, orbitRatio: 0.018, verticalScale: 1, angle: Math.PI * 1.4, angularSpeed: 0.85 },
  { anchorAngle: Math.PI * 1.75, orbitRatio: 0.018, verticalScale: 1, angle: Math.PI * 1.9, angularSpeed: -0.9 }
];
const levelFourHazardPaths = [
  { orbitRatio: 0.12, speed: 0.68, phase: 0, color: "#44e5ff", radius: 15 },
  { orbitRatio: 0.14, speed: -0.78, phase: Math.PI * 0.55, color: "#ffb44d", radius: 16 }
];
const levelFiveOrbPaths = [
  { orbitRatio: 0.052, verticalScale: 0.78, angle: 0.3, angularSpeed: 0.9 },
  { orbitRatio: 0.064, verticalScale: 1.05, angle: Math.PI * 0.42, angularSpeed: -0.98 },
  { orbitRatio: 0.071, verticalScale: 0.86, angle: Math.PI * 0.86, angularSpeed: 1.05 },
  { orbitRatio: 0.058, verticalScale: 1.12, angle: Math.PI * 1.3, angularSpeed: -1.15 },
  { orbitRatio: 0.082, verticalScale: 0.92, angle: Math.PI * 1.72, angularSpeed: 1.22 }
];
const levelFiveHazardPaths = [...levelFourHazardPaths, ...movingHazardPaths];
const laserBeamCount = 2;
const laserBeamThickness = 6;
const obstacleCycleDurations = { warning: 2.5, active: 3, inactive: 3.5 };
const levelFourHazardCycleDurations = { warning: 3, active: 3, inactive: 4 };
const levelFourRotatingBladeCount = 3;
const levelFiveHazardCycleDurations = { warning: 3, active: 3, inactive: 5 };
const levelFiveLaserBeamCount = 3;
const levelFiveObstaclePatterns = [
  { type: "rotating", lengthRatio: 0.21, speed: 0.62, phase: 0 }
];
const powerUpDefinitions = {
  speedBoost: { label: "SPEED BOOST", color: "#52e6ff", duration: 9 },
  shield: { label: "SHIELD", color: "#73f5ca", duration: 9 },
  slowMotion: { label: "SLOW MOTION", color: "#bd8cff", duration: 9 }
};
const powerUpSpawnInterval = 10;
const powerUpInitialDelay = 4;
const powerUpWorldLifetime = 12;
const powerUpRetryDelay = 3;
const levelThreeObstaclePatterns = [
  { lengthRatio: 0.24, speed: 0.62, phase: 0 }
];
const levelProgressionRules = [
  { id: 1, unlockAfter: null, playable: true },
  { id: 2, unlockAfter: 1, playable: true },
  { id: 3, unlockAfter: 2, playable: true },
  { id: 4, unlockAfter: 3, playable: true },
  { id: 5, unlockAfter: 4, playable: true }
];
const orbs = [];
const movingHazards = [];
const particles = [];
const completedLevels = new Set();
const blockedMovementKeys = new Set();
const pressedKeys = new Set();
const keyboardPressedKeys = new Set();
const touchKeyByPointer = new Map();
let gameState = "menu";
let currentLevel = 1;
let gameOverLevel = null;
let selectedDifficulty = "easy";
let collisionFeedback = false;
let canvasWidth = 0;
let canvasHeight = 0;
let previousFrameTime = 0;
let hazardAnimationTime = 0;
let levelTransitionRemaining = 0;
let hazardInvulnerabilityRemaining = 0;
const activePowerUps = { speedBoost: 0, shield: 0, slowMotion: 0 };
let availablePowerUp = null;
let powerUpSpawnRemaining = powerUpInitialDelay;
let score = 0;
let lives = difficultyConfigs.easy.lives;
let timeRemaining = difficultyConfigs.easy.timeSeconds;
let collectedOrbs = 0;
let resetRunOnIntroStart = true;

function getLevelConfig() {
  return levelConfigs[currentLevel];
}

function getDifficultyConfig() {
  return difficultyConfigs[selectedDifficulty];
}

function getLevelStatusText() {
  return `LEVEL 0${currentLevel} / ${getLevelConfig().name} / ${getDifficultyConfig().label}`;
}

function getLevelFourLaneRadius() {
  return Math.min(canvasWidth, canvasHeight) * 0.4;
}

function getLevelFourRouteWidth() {
  return Math.min(canvasWidth, canvasHeight) * 0.065;
}

function renderDifficultySelection() {
  Object.entries(difficultyButtons).forEach(([difficulty, button]) => {
    button.setAttribute("aria-pressed", String(selectedDifficulty === difficulty));
  });
  difficultyDescription.textContent = getDifficultyConfig().description;
}

function selectDifficulty(difficulty) {
  if (!difficultyConfigs[difficulty]) {
    return;
  }
  selectedDifficulty = difficulty;
  renderDifficultySelection();
}

function isLevelUnlocked(level) {
  const rule = levelProgressionRules.find((candidate) => candidate.id === level);
  return Boolean(rule && (
    rule.unlockAfter === null || completedLevels.has(rule.unlockAfter)
  ));
}

function renderLevelSelect() {
  levelProgressionRules.forEach((rule) => {
    const levelCard = document.getElementById(`level-card-${rule.id}`);
    const levelStatus = document.getElementById(`level-status-${rule.id}`);
    const isCompleted = completedLevels.has(rule.id);
    const isUnlocked = isLevelUnlocked(rule.id);
    let status;
    let statusKey;

    if (isCompleted) {
      status = "COMPLETED";
      statusKey = "completed";
    } else if (!isUnlocked) {
      status = `LOCKED · COMPLETE LEVEL ${rule.unlockAfter}`;
      statusKey = "locked";
    } else if (!rule.playable) {
      status = "UNLOCKED · COMING SOON";
      statusKey = "coming-soon";
    } else {
      status = "UNLOCKED";
      statusKey = "unlocked";
    }

    levelCard.disabled = !rule.playable || !isUnlocked;
    levelCard.dataset.status = statusKey;
    levelCard.setAttribute("aria-label", `Level ${rule.id}: ${status}`);
    levelStatus.textContent = status;
  });
}

function getHazardRadius() {
  return Math.max(40, Math.min(canvasWidth, canvasHeight) * 0.12)
    * getDifficultyConfig().centralHazardScale;
}

function getSafePlayerPosition() {
  if (currentLevel === 4) {
    const laneRadius = getLevelFourLaneRadius();
    return {
      x: clamp(canvasWidth / 2, player.radius, canvasWidth - player.radius),
      y: clamp(canvasHeight / 2 + laneRadius, player.radius, canvasHeight - player.radius)
    };
  }

  const safeDistance = getHazardRadius() + player.hitboxRadius + 32;
  return {
    x: canvasWidth / 2,
    y: clamp(canvasHeight * 0.82, safeDistance, Math.max(safeDistance, canvasHeight - player.radius))
  };
}

function isPlayerTouchingHazard() {
  const distanceFromCenter = Math.hypot(player.x - canvasWidth / 2, player.y - canvasHeight / 2);
  const timedHazardsActive = currentLevel !== 4 || getLevelFourHazardPhase() === "active";
  const rotatingSegments = currentLevel === 4
    ? (timedHazardsActive ? getLevelFourRotatingBladeSegments() : [])
    : getRotatingLaserSegments();

  return distanceFromCenter <= player.hitboxRadius + getHazardRadius()
    || (timedHazardsActive && movingHazards.some((hazard) => (
      Math.hypot(player.x - hazard.x, player.y - hazard.y) <= player.hitboxRadius + hazard.radius
    )))
    || rotatingSegments.some((segment) => (
      distanceFromPointToSegment(
        player.x,
        player.y,
        segment.startX,
        segment.startY,
        segment.endX,
        segment.endY
      ) <= player.hitboxRadius + segment.thickness / 2
    ));
}

function placePlayerAtSafeStart() {
  const safePosition = getSafePlayerPosition();
  player.x = safePosition.x;
  player.y = safePosition.y;
  player.rotation = 0;
  player.velocityX = 0;
  player.velocityY = 0;
}

function handleHazardCollision() {
  if (gameState !== "playing") {
    return;
  }

  playCollisionSound();
  const shieldIsActive = activePowerUps.shield > 0;
  const impactX = player.x;
  const impactY = player.y;
  pressedKeys.forEach((key) => blockedMovementKeys.add(key));
  pressedKeys.clear();

  if (!shieldIsActive) {
    lives = Math.max(0, lives - 1);
    livesValue.textContent = String(lives);
    emitParticleBurst(
      impactX,
      impactY,
      ["#ff4f86", "#ff9b72", "#ffd166", "#ffffff"],
      32,
      90,
      290,
      0.48,
      0.95
    );
  }
  placePlayerAtSafeStart();
  hazardInvulnerabilityRemaining = currentLevel >= 3 ? 0.9 : 0;
  collisionFeedback = true;
  const collisionStatus = shieldIsActive ? "SHIELD ABSORBED HIT" : "HAZARD HIT";
  gameStatus.textContent = `${getLevelStatusText()} — ${collisionStatus} / POSITION RESET`;
  gameContainer.classList.add("has-collision");

  if (lives === 0 && !shieldIsActive) {
    finishGame("game-over", "You ran out of lives.");
  }
}

function handleObstacleCollision() {
  if (gameState !== "playing") {
    return;
  }

  playCollisionSound();
  pressedKeys.forEach((key) => blockedMovementKeys.add(key));
  pressedKeys.clear();
  placePlayerAtSafeStart();
  hazardInvulnerabilityRemaining = 0.9;
  collisionFeedback = true;
  gameStatus.textContent = `${getLevelStatusText()} — BARRIER CONTACT / POSITION RESET`;
  gameContainer.classList.add("has-collision");
}

function clamp(value, minimum, maximum) {
  return Math.min(Math.max(value, minimum), maximum);
}

function randomBetween(minimum, maximum) {
  return minimum + Math.random() * (maximum - minimum);
}

function distanceFromPointToSegment(pointX, pointY, startX, startY, endX, endY) {
  const segmentX = endX - startX;
  const segmentY = endY - startY;
  const segmentLengthSquared = segmentX * segmentX + segmentY * segmentY;
  const progress = segmentLengthSquared === 0
    ? 0
    : clamp(
      ((pointX - startX) * segmentX + (pointY - startY) * segmentY) / segmentLengthSquared,
      0,
      1
    );
  const nearestX = startX + segmentX * progress;
  const nearestY = startY + segmentY * progress;
  return Math.hypot(pointX - nearestX, pointY - nearestY);
}

function getRotatingLaserSegments() {
  if (currentLevel !== 3 && currentLevel !== 5) {
    return [];
  }

  const isFinalLevel = currentLevel === 5;
  const beamCount = isFinalLevel ? levelFiveLaserBeamCount : laserBeamCount;
  const angularSpeed = isFinalLevel ? 1.45 : 1.1;
  const beamColors = isFinalLevel
    ? ["#ff4f86", "#55e8ff", "#ffc759", "#a57bff", "#ff8c56"]
    : ["#ff4f86", "#55e8ff", "#ffc759"];
  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;
  const startRadius = getHazardRadius() * 0.82;
  const beamLength = Math.hypot(canvasWidth, canvasHeight);
  const thickness = laserBeamThickness
    * getDifficultyConfig().movingHazardScale
    * (isFinalLevel ? 1.2 : 1);

  return Array.from({ length: beamCount }, (_, index) => {
    const angle = hazardAnimationTime * angularSpeed + (index / beamCount) * Math.PI * 2;
    return {
      startX: centerX + Math.cos(angle) * startRadius,
      startY: centerY + Math.sin(angle) * startRadius,
      endX: centerX + Math.cos(angle) * beamLength,
      endY: centerY + Math.sin(angle) * beamLength,
      thickness,
      color: beamColors[index]
    };
  });
}

function getLevelFourHazardPhase() {
  if (currentLevel !== 4) {
    return "inactive";
  }

  const { warning, active, inactive } = levelFourHazardCycleDurations;
  const cycleDuration = warning + active + inactive;
  const cyclePosition = hazardAnimationTime % cycleDuration;
  if (cyclePosition < warning) {
    return "warning";
  }
  if (cyclePosition < warning + active) {
    return "active";
  }
  return "inactive";
}

function getLevelFourRotatingBladeSegments() {
  if (currentLevel !== 4) {
    return [];
  }

  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;
  const size = Math.min(canvasWidth, canvasHeight);
  const startRadius = getHazardRadius() * 0.9;
  const thickness = clamp(size * 0.014, 7, 11) * getDifficultyConfig().movingHazardScale;
  const routeInnerRadius = getLevelFourLaneRadius() - getLevelFourRouteWidth() / 2;
  const maximumEndRadius = routeInnerRadius - player.hitboxRadius - thickness / 2 - 8;
  const endRadius = Math.min(
    Math.max(getHazardRadius() + player.hitboxRadius + 12, size * 0.27),
    Math.max(startRadius + 8, maximumEndRadius)
  );

  return Array.from({ length: levelFourRotatingBladeCount }, (_, index) => {
    const angle = hazardAnimationTime * 0.96 + (index / levelFourRotatingBladeCount) * Math.PI * 2;
    return {
      startX: centerX + Math.cos(angle) * startRadius,
      startY: centerY + Math.sin(angle) * startRadius,
      endX: centerX + Math.cos(angle) * endRadius,
      endY: centerY + Math.sin(angle) * endRadius,
      thickness,
      color: ["#ff4f86", "#55e8ff", "#ffc759", "#a57bff"][index]
    };
  });
}

function getLevelFiveHazardPhase() {
  if (currentLevel !== 5) {
    return "inactive";
  }

  const { warning, active, inactive } = levelFiveHazardCycleDurations;
  const cycleDuration = warning + active + inactive;
  const cyclePosition = hazardAnimationTime % cycleDuration;
  if (cyclePosition < warning) {
    return "warning";
  }
  if (cyclePosition < warning + active) {
    return "active";
  }
  return "inactive";
}

function getLevelFiveObstacleSegments() {
  if (currentLevel !== 5) {
    return [];
  }

  const { warning, active, inactive } = levelFiveHazardCycleDurations;
  const cycleDuration = warning + active + inactive;
  const patternIndex = Math.floor(hazardAnimationTime / cycleDuration) % 2;
  const size = Math.min(canvasWidth, canvasHeight);

  if (patternIndex === 0) {
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;
    return levelFiveObstaclePatterns.map((pattern) => {
      const angle = hazardAnimationTime * pattern.speed + pattern.phase;
      const halfLength = size * pattern.lengthRatio;
      const offsetX = Math.cos(angle) * halfLength;
      const offsetY = Math.sin(angle) * halfLength;
      return {
        startX: centerX - offsetX,
        startY: centerY - offsetY,
        endX: centerX + offsetX,
        endY: centerY + offsetY,
        thickness: clamp(size * 0.022, 10, 16),
        pattern: "rotating"
      };
    });
  }

  const horizontalY = canvasHeight * (0.5 + Math.sin(hazardAnimationTime * 0.74) * 0.22);
  const verticalX = canvasWidth * (0.5 + Math.cos(hazardAnimationTime * 0.61) * 0.22);
  const thickness = clamp(size * 0.02, 9, 15);
  return [
    {
      startX: canvasWidth * 0.12,
      startY: horizontalY,
      endX: canvasWidth * 0.88,
      endY: horizontalY,
      thickness,
      pattern: "sweeping"
    },
    {
      startX: verticalX,
      startY: canvasHeight * 0.12,
      endX: verticalX,
      endY: canvasHeight * 0.88,
      thickness,
      pattern: "sweeping"
    }
  ];
}

function getStaticObstacles() {
  if (currentLevel === 4) {
    return [];
  }

  const size = Math.min(canvasWidth, canvasHeight);
  const width = clamp(size * 0.075, 26, 56);
  const height = clamp(size * 0.055, 20, 40);
  const positions = [
    { x: 0.23, y: 0.5 },
    { x: 0.77, y: 0.5 }
  ];

  return positions.map((position) => ({
    x: canvasWidth * position.x - width / 2,
    y: canvasHeight * position.y - height / 2,
    width,
    height
  }));
}

function distanceFromPointToObstacle(x, y, obstacle) {
  const nearestX = clamp(x, obstacle.x, obstacle.x + obstacle.width);
  const nearestY = clamp(y, obstacle.y, obstacle.y + obstacle.height);
  return Math.hypot(x - nearestX, y - nearestY);
}

function getLevelThreeObstaclePhase() {
  if (currentLevel !== 3) {
    return "inactive";
  }

  const { warning, active, inactive } = obstacleCycleDurations;
  const cycleDuration = warning + active + inactive;
  const cyclePosition = hazardAnimationTime % cycleDuration;
  if (cyclePosition < warning) {
    return "warning";
  }
  if (cyclePosition < warning + active) {
    return "active";
  }
  return "inactive";
}

function getLevelThreeObstacleSegments() {
  if (currentLevel !== 3) {
    return [];
  }

  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;
  const size = Math.min(canvasWidth, canvasHeight);
  const segments = levelThreeObstaclePatterns.map((pattern) => {
    const angle = hazardAnimationTime * pattern.speed + pattern.phase;
    const halfLength = size * pattern.lengthRatio;
    const offsetX = Math.cos(angle) * halfLength;
    const offsetY = Math.sin(angle) * halfLength;
    return {
      startX: centerX - offsetX,
      startY: centerY - offsetY,
      endX: centerX + offsetX,
      endY: centerY + offsetY,
      thickness: clamp(size * 0.018, 8, 14),
      pattern: "rotating"
    };
  });
  const sweepY = canvasHeight * (0.54 + Math.sin(hazardAnimationTime * 0.72) * 0.08);

  segments.push({
    startX: canvasWidth * 0.12,
    startY: sweepY,
    endX: canvasWidth * 0.88,
    endY: sweepY,
    thickness: clamp(size * 0.02, 10, 16),
    pattern: "sweeping"
  });
  return segments;
}

function isPlayerCollidingWithObstacle(x, y) {
  const hitsStaticObstacle = getStaticObstacles().some(
    (obstacle) => distanceFromPointToObstacle(x, y, obstacle) < player.hitboxRadius
  );
  if (hitsStaticObstacle) {
    return true;
  }
  const activeSegments = currentLevel === 3 && getLevelThreeObstaclePhase() === "active"
    ? getLevelThreeObstacleSegments()
    : currentLevel === 5 && getLevelFiveHazardPhase() === "active"
      ? getLevelFiveObstacleSegments()
      : [];

  return activeSegments.some((segment) => (
    distanceFromPointToSegment(
      x,
      y,
      segment.startX,
      segment.startY,
      segment.endX,
      segment.endY
    ) <= player.hitboxRadius + segment.thickness / 2
  ));
}

function isOrbPathClearOfObstacles(orb) {
  const anchorX = orb.anchorX * canvasWidth;
  const anchorY = orb.anchorY * canvasHeight;
  const orbitRadius = Math.min(canvasWidth, canvasHeight) * orb.orbitRatio;

  return getStaticObstacles().every(
    (obstacle) => distanceFromPointToObstacle(anchorX, anchorY, obstacle) > player.hitboxRadius + orb.radius + orbitRadius + 6
  );
}

function updateOrbPosition(orb) {
  const orbitRadius = Math.min(canvasWidth, canvasHeight) * orb.orbitRatio;
  const marginX = orb.radius + orbitRadius;
  const marginY = orb.radius + orbitRadius * orb.orbitVerticalScale;
  const minimumX = marginX;
  const maximumX = Math.max(marginX, canvasWidth - marginX);
  const minimumY = marginY;
  const maximumY = Math.max(marginY, canvasHeight - marginY);
  let centerX = clamp(orb.anchorX * canvasWidth, minimumX, maximumX);
  let centerY = clamp(orb.anchorY * canvasHeight, minimumY, maximumY);
  const hazardX = canvasWidth / 2;
  const hazardY = canvasHeight / 2;
  const minimumHazardDistance = getHazardRadius() + player.hitboxRadius + orb.radius + orbitRadius + 6;
  let offsetX = centerX - hazardX;
  let offsetY = centerY - hazardY;

  if (Math.hypot(offsetX, offsetY) < minimumHazardDistance) {
    const startAngle = Math.hypot(offsetX, offsetY) > 0 ? Math.atan2(offsetY, offsetX) : orb.angle;
    for (let index = 0; index < 16; index += 1) {
      const angle = startAngle + (index / 16) * Math.PI * 2;
      const candidateX = clamp(hazardX + Math.cos(angle) * minimumHazardDistance, minimumX, maximumX);
      const candidateY = clamp(hazardY + Math.sin(angle) * minimumHazardDistance, minimumY, maximumY);
      offsetX = candidateX - hazardX;
      offsetY = candidateY - hazardY;
      centerX = candidateX;
      centerY = candidateY;
      if (Math.hypot(offsetX, offsetY) >= minimumHazardDistance) {
        break;
      }
    }
  }

  orb.anchorX = centerX / canvasWidth;
  orb.anchorY = centerY / canvasHeight;
  orb.x = centerX + Math.cos(orb.angle) * orbitRadius;
  orb.y = centerY + Math.sin(orb.angle) * orbitRadius * orb.orbitVerticalScale;
}

function createOrb(avoidNearby, orbitalSlot = 0) {
  const radius = randomBetween(9, 12);
  const isLevelFourOrb = currentLevel === 4;
  const orbitalPaths = currentLevel === 5
    ? levelFiveOrbPaths
    : levelOrbPaths;
  const orbitalPath = isLevelFourOrb
    ? levelFourOrbPaths[orbitalSlot % levelFourOrbPaths.length]
    : currentLevel >= 2
      ? orbitalPaths[orbitalSlot % orbitalPaths.length]
      : null;
  const orbitRatio = orbitalPath ? orbitalPath.orbitRatio : randomBetween(0.035, 0.075);
  const orbitRadius = Math.min(canvasWidth, canvasHeight) * orbitRatio;
  const margin = radius + orbitRadius;
  let bestOrb = null;
  let bestClearance = -Infinity;
  const attempts = avoidNearby ? 24 : 1;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const palette = orbitalPath
      ? orbPalette[orbitalSlot % orbPalette.length]
      : orbPalette[Math.floor(Math.random() * orbPalette.length)];
    const orb = {
      x: 0,
      y: 0,
      radius,
      anchorX: isLevelFourOrb
        ? 0.5 + Math.cos(orbitalPath.anchorAngle) * getLevelFourLaneRadius() / canvasWidth
        : randomBetween(margin, Math.max(margin, canvasWidth - margin)) / canvasWidth,
      anchorY: isLevelFourOrb
        ? 0.5 + Math.sin(orbitalPath.anchorAngle) * getLevelFourLaneRadius() / canvasHeight
        : randomBetween(margin, Math.max(margin, canvasHeight - margin)) / canvasHeight,
      orbitRatio,
      orbitVerticalScale: orbitalPath ? orbitalPath.verticalScale : randomBetween(0.72, 1.08),
      angle: orbitalPath ? orbitalPath.angle : Math.random() * Math.PI * 2,
      angularSpeed: orbitalPath
        ? orbitalPath.angularSpeed
        : randomBetween(0.3, 0.65) * (Math.random() < 0.5 ? -1 : 1),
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
    for (const obstacle of getStaticObstacles()) {
      const anchorX = orb.anchorX * canvasWidth;
      const anchorY = orb.anchorY * canvasHeight;
      clearance = Math.min(
        clearance,
        distanceFromPointToObstacle(anchorX, anchorY, obstacle)
          - player.hitboxRadius
          - orbitRadius
          - orb.radius
          - 6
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
  const speedMultiplier = getDifficultyConfig().orbSpeedMultiplier
    * getLevelConfig().orbSpeedMultiplier;
  const slowMotionScale = activePowerUps.slowMotion > 0 ? 0.45 : 1;
  for (const orb of orbs) {
    orb.angle += orb.angularSpeed * speedMultiplier * deltaTime * slowMotionScale;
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
      playCollectionSound();
      emitParticleBurst(
        orb.x,
        orb.y,
        [orb.palette.core, orb.palette.edge, "#ffffff"],
        16,
        65,
        185,
        0.32,
        0.72
      );
      orbs[index] = createOrb(true, index);
      score += 10;
      collectedOrbs += 1;
      scoreValue.textContent = String(score);

      if (collectedOrbs >= getLevelConfig().collectionGoal) {
        finishGame("won", getLevelConfig().completionMessage);
        return;
      }
    }
  }
}

function emitParticleBurst(x, y, colors, count, minimumSpeed, maximumSpeed, minimumLife, maximumLife) {
  for (let index = 0; index < count; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = randomBetween(minimumSpeed, maximumSpeed);
    const lifetime = randomBetween(minimumLife, maximumLife);
    particles.push({
      x,
      y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      remaining: lifetime,
      lifetime,
      size: randomBetween(1.5, 3.8),
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }

  if (particles.length > 140) {
    particles.splice(0, particles.length - 140);
  }
}

function updateParticles(deltaTime) {
  for (let index = particles.length - 1; index >= 0; index -= 1) {
    const particle = particles[index];
    particle.remaining -= deltaTime;
    if (particle.remaining <= 0) {
      particles.splice(index, 1);
      continue;
    }

    particle.x += particle.velocityX * deltaTime;
    particle.y += particle.velocityY * deltaTime;
    particle.velocityX *= Math.max(0, 1 - deltaTime * 1.8);
    particle.velocityY = particle.velocityY * Math.max(0, 1 - deltaTime * 1.8)
      + 28 * deltaTime;
  }
}

function drawParticles() {
  if (particles.length === 0) {
    return;
  }

  context.save();
  context.globalCompositeOperation = "lighter";
  particles.forEach((particle) => {
    const lifeRatio = particle.remaining / particle.lifetime;
    const length = particle.size * (0.7 + lifeRatio * 0.8);
    context.globalAlpha = lifeRatio;
    context.shadowColor = particle.color;
    context.shadowBlur = particle.size * 1.6;
    context.strokeStyle = particle.color;
    context.lineWidth = Math.max(0.7, particle.size * 0.55 * lifeRatio);
    context.beginPath();
    context.moveTo(particle.x - length, particle.y);
    context.lineTo(particle.x + length, particle.y);
    context.moveTo(particle.x, particle.y - length);
    context.lineTo(particle.x, particle.y + length);
    context.stroke();
  });
  context.restore();
}

function drawLevelTransition() {
  if (levelTransitionRemaining <= 0) {
    return;
  }

  const opacity = (levelTransitionRemaining / 0.48) * 0.52;
  context.save();
  context.fillStyle = `rgba(4, 10, 22, ${opacity})`;
  context.fillRect(0, 0, canvasWidth, canvasHeight);
  context.strokeStyle = `rgba(87, 216, 255, ${opacity * 0.7})`;
  context.lineWidth = 1.5;
  context.strokeRect(10, 10, canvasWidth - 20, canvasHeight - 20);
  context.restore();
}

function getPowerUpClearance(powerUp) {
  let clearance = Math.hypot(powerUp.x - player.x, powerUp.y - player.y)
    - player.radius
    - powerUp.radius;
  clearance = Math.min(
    clearance,
    Math.hypot(powerUp.x - canvasWidth / 2, powerUp.y - canvasHeight / 2)
      - getHazardRadius()
      - powerUp.radius
  );

  for (const obstacle of getStaticObstacles()) {
    clearance = Math.min(
      clearance,
      distanceFromPointToObstacle(powerUp.x, powerUp.y, obstacle) - powerUp.radius
    );
  }
  for (const orb of orbs) {
    clearance = Math.min(
      clearance,
      Math.hypot(powerUp.x - orb.x, powerUp.y - orb.y) - powerUp.radius - orb.radius
    );
  }
  for (const hazard of movingHazards) {
    clearance = Math.min(
      clearance,
      Math.hypot(powerUp.x - hazard.x, powerUp.y - hazard.y) - powerUp.radius - hazard.radius
    );
  }

  let activeSegments = [];
  if (currentLevel === 3) {
    activeSegments = getRotatingLaserSegments();
    if (getLevelThreeObstaclePhase() === "active") {
      activeSegments = activeSegments.concat(getLevelThreeObstacleSegments());
    }
  } else if (currentLevel === 4 && getLevelFourHazardPhase() === "active") {
    activeSegments = getLevelFourRotatingBladeSegments();
  } else if (currentLevel === 5) {
    activeSegments = getRotatingLaserSegments().concat(getLevelFiveObstacleSegments());
  }
  for (const segment of activeSegments) {
    clearance = Math.min(
      clearance,
      distanceFromPointToSegment(
        powerUp.x,
        powerUp.y,
        segment.startX,
        segment.startY,
        segment.endX,
        segment.endY
      ) - powerUp.radius - segment.thickness / 2
    );
  }

  return clearance;
}

function createPowerUp() {
  const powerUpTypes = currentLevel === 5 && lives <= 1
    ? ["shield", "shield", "speedBoost", "slowMotion"]
    : Object.keys(powerUpDefinitions);
  const type = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
  const size = Math.min(canvasWidth, canvasHeight);
  const margin = player.radius + 22;
  let bestPowerUp = null;
  let bestClearance = -Infinity;

  for (let attempt = 0; attempt < 28; attempt += 1) {
    let x;
    let y;
    if (currentLevel === 4 || currentLevel === 5) {
      const angle = Math.random() * Math.PI * 2;
      const baseRadius = currentLevel === 4 ? getLevelFourLaneRadius() : size * 0.4;
      const laneRadius = baseRadius + randomBetween(-size * 0.012, size * 0.012);
      x = canvasWidth / 2 + Math.cos(angle) * laneRadius;
      y = canvasHeight / 2 + Math.sin(angle) * laneRadius;
    } else {
      x = randomBetween(margin, Math.max(margin, canvasWidth - margin));
      y = randomBetween(margin, Math.max(margin, canvasHeight - margin));
    }

    const powerUp = {
      x,
      y,
      radius: 16,
      type,
      remaining: getLevelConfig().powerUpWorldLifetime || powerUpWorldLifetime
    };
    const clearance = getPowerUpClearance(powerUp);
    if (clearance > bestClearance) {
      bestPowerUp = powerUp;
      bestClearance = clearance;
    }
    if (clearance > 18) {
      return powerUp;
    }
  }

  return bestPowerUp;
}

function updatePowerUpHud() {
  let hasActivePowerUp = false;
  Object.entries(powerUpHudElements).forEach(([type, elements]) => {
    const seconds = Math.ceil(activePowerUps[type]);
    elements.status.hidden = seconds === 0;
    if (seconds > 0) {
      hasActivePowerUp = true;
      const durationText = `${seconds}S`;
      if (elements.duration.textContent !== durationText) {
        elements.duration.textContent = durationText;
      }
    }
  });
  powerUpHud.hidden = !hasActivePowerUp;
}

function resetPowerUps() {
  Object.keys(activePowerUps).forEach((type) => {
    activePowerUps[type] = 0;
  });
  availablePowerUp = null;
  powerUpSpawnRemaining = getLevelConfig().powerUpInitialDelay || powerUpInitialDelay;
  updatePowerUpHud();
}

function updatePowerUps(deltaTime) {
  Object.keys(activePowerUps).forEach((type) => {
    activePowerUps[type] = Math.max(0, activePowerUps[type] - deltaTime);
  });

  if (availablePowerUp) {
    availablePowerUp.remaining -= deltaTime;
    if (availablePowerUp.remaining <= 0) {
      availablePowerUp = null;
      powerUpSpawnRemaining = getLevelConfig().powerUpRetryDelay || powerUpRetryDelay;
    }
  } else {
    powerUpSpawnRemaining -= deltaTime;
    if (powerUpSpawnRemaining <= 0) {
      availablePowerUp = createPowerUp();
      if (availablePowerUp) {
        powerUpSpawnRemaining = 0;
      } else {
        powerUpSpawnRemaining = getLevelConfig().powerUpRetryDelay || powerUpRetryDelay;
      }
    }
  }

  updatePowerUpHud();
}

function collectPowerUp() {
  if (!availablePowerUp) {
    return;
  }

  const pickupDistance = player.radius + availablePowerUp.radius;
  if (Math.hypot(player.x - availablePowerUp.x, player.y - availablePowerUp.y) > pickupDistance) {
    return;
  }

  const definition = powerUpDefinitions[availablePowerUp.type];
  playPowerUpSound(availablePowerUp.type);
  activePowerUps[availablePowerUp.type] = definition.duration;
  availablePowerUp = null;
  powerUpSpawnRemaining = getLevelConfig().powerUpSpawnInterval || powerUpSpawnInterval;
  gameStatus.textContent = `${getLevelStatusText()} — ${definition.label} ACTIVE`;
  updatePowerUpHud();
}

function drawOrb(orb) {
  const pulse = 0.9 + Math.sin(orb.animationTime * 4) * 0.1;
  const radius = orb.radius * pulse;

  context.save();
  context.translate(orb.x, orb.y);
  context.shadowColor = orb.palette.glow;
  context.shadowBlur = 24;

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
  context.beginPath();
  context.arc(-radius * 0.28, -radius * 0.3, Math.max(1.5, radius * 0.18), 0, Math.PI * 2);
  context.fillStyle = "rgba(255, 255, 255, 0.84)";
  context.fill();
  context.restore();
}

function drawPowerUp(powerUp) {
  const definition = powerUpDefinitions[powerUp.type];
  const pulse = 1 + Math.sin(hazardAnimationTime * 5) * 0.1;
  const radius = powerUp.radius * pulse;

  context.save();
  context.translate(powerUp.x, powerUp.y);
  context.rotate(Math.sin(hazardAnimationTime * 0.8) * 0.08);
  context.shadowColor = definition.color;
  context.shadowBlur = 20;
  context.beginPath();
  context.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
  context.setLineDash([4, 5]);
  context.lineWidth = 1.5;
  context.strokeStyle = definition.color;
  context.stroke();
  context.setLineDash([]);

  const core = context.createRadialGradient(-5, -6, 1, 0, 0, radius);
  core.addColorStop(0, "#ffffff");
  core.addColorStop(0.35, definition.color);
  core.addColorStop(1, "rgba(8, 20, 36, 0.96)");
  context.beginPath();
  context.arc(0, 0, radius, 0, Math.PI * 2);
  context.fillStyle = core;
  context.fill();
  context.lineWidth = 1.5;
  context.strokeStyle = "#ffffff";
  context.stroke();
  context.shadowBlur = 0;
  context.strokeStyle = "#ffffff";
  context.fillStyle = "rgba(255, 255, 255, 0.9)";
  context.lineWidth = 2.2;

  if (powerUp.type === "speedBoost") {
    context.beginPath();
    context.moveTo(2, -10);
    context.lineTo(-6, 1);
    context.lineTo(-1, 1);
    context.lineTo(-3, 9);
    context.lineTo(7, -3);
    context.lineTo(2, -3);
    context.closePath();
    context.fill();
  } else if (powerUp.type === "shield") {
    context.beginPath();
    context.moveTo(0, -10);
    context.lineTo(8, -6);
    context.lineTo(7, 2);
    context.quadraticCurveTo(5, 8, 0, 10);
    context.quadraticCurveTo(-5, 8, -7, 2);
    context.lineTo(-8, -6);
    context.closePath();
    context.fillStyle = "rgba(255, 255, 255, 0.22)";
    context.fill();
    context.stroke();
  } else {
    context.beginPath();
    context.arc(0, 0, 8, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, -5);
    context.moveTo(0, 0);
    context.lineTo(4, 2);
    context.stroke();
  }
  context.restore();
}

function drawStaticObstacles() {
  for (const obstacle of getStaticObstacles()) {
    const fill = context.createLinearGradient(
      obstacle.x,
      obstacle.y,
      obstacle.x + obstacle.width,
      obstacle.y + obstacle.height
    );
    fill.addColorStop(0, "rgba(28, 72, 103, 0.96)");
    fill.addColorStop(1, "rgba(9, 22, 38, 0.98)");

    context.save();
    context.shadowColor = "rgba(44, 196, 238, 0.4)";
    context.shadowBlur = 12;
    context.fillStyle = fill;
    context.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    context.shadowBlur = 0;
    context.lineWidth = 1.5;
    context.strokeStyle = "rgba(89, 220, 255, 0.78)";
    context.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    context.fillStyle = "rgba(106, 230, 255, 0.45)";
    context.fillRect(
      obstacle.x + obstacle.width * 0.18,
      obstacle.y + obstacle.height * 0.42,
      obstacle.width * 0.64,
      Math.max(2, obstacle.height * 0.08)
    );
    context.restore();
  }
}

function drawLevelThreeObstacles() {
  const phase = getLevelThreeObstaclePhase();
  if (currentLevel !== 3) {
    return;
  }

  const phaseStyle = {
    warning: { color: "#ffd166", alpha: 0.82, dash: [11, 8] },
    active: { color: "#ff4f86", alpha: 0.95, dash: [] },
    inactive: { color: "#8da0b4", alpha: 0.18, dash: [4, 10] }
  }[phase];

  getLevelThreeObstacleSegments().forEach((segment) => {
    const color = segment.pattern === "sweeping" && phase === "active"
      ? "#55e8ff"
      : phaseStyle.color;
    context.save();
    context.globalAlpha = phaseStyle.alpha;
    context.lineCap = "round";
    context.setLineDash(phaseStyle.dash);
    context.shadowColor = color;
    context.shadowBlur = phase === "active" ? 16 : 8;
    context.beginPath();
    context.moveTo(segment.startX, segment.startY);
    context.lineTo(segment.endX, segment.endY);
    context.strokeStyle = color;
    context.lineWidth = phase === "inactive" ? 2 : segment.thickness;
    context.stroke();

    if (phase === "active") {
      context.setLineDash([]);
      context.shadowBlur = 0;
      context.beginPath();
      context.moveTo(segment.startX, segment.startY);
      context.lineTo(segment.endX, segment.endY);
      context.strokeStyle = "rgba(255, 255, 255, 0.88)";
      context.lineWidth = Math.max(2, segment.thickness * 0.2);
      context.stroke();
    }
    context.restore();
  });

  if (phase === "warning") {
    context.save();
    context.shadowColor = "#ffd166";
    context.shadowBlur = 12;
    context.fillStyle = "#ffe4a0";
    context.font = "700 12px Consolas, 'Courier New', monospace";
    context.textAlign = "center";
    context.fillText("WARNING — BARRIERS ARMING", canvasWidth / 2, canvasHeight * 0.14);
    context.restore();
  }
}

function drawLevelFourSafeRoute() {
  if (currentLevel !== 4) {
    return;
  }

  const radius = getLevelFourLaneRadius();
  const routeWidth = getLevelFourRouteWidth();
  context.save();
  context.beginPath();
  context.arc(canvasWidth / 2, canvasHeight / 2, radius, 0, Math.PI * 2);
  context.strokeStyle = "rgba(60, 220, 255, 0.14)";
  context.lineWidth = routeWidth;
  context.stroke();
  context.beginPath();
  context.arc(canvasWidth / 2, canvasHeight / 2, radius, 0, Math.PI * 2);
  context.strokeStyle = "rgba(93, 231, 255, 0.68)";
  context.lineWidth = 1.5;
  context.setLineDash([6, 8]);
  context.stroke();
  context.restore();
}

function drawLevelFourHazards() {
  const phase = getLevelFourHazardPhase();
  if (currentLevel !== 4) {
    return;
  }

  const phaseStyle = {
    warning: { color: "#ffd166", alpha: 0.82, dash: [8, 6] },
    active: { color: "#ff4f86", alpha: 0.96, dash: [] },
    inactive: { color: "#8da0b4", alpha: 0.24, dash: [3, 8] }
  }[phase];

  movingHazards.forEach((hazard, index) => {
    context.save();
    context.globalAlpha = phaseStyle.alpha;
    if (phase !== "active") {
      context.beginPath();
      context.arc(hazard.x, hazard.y, hazard.radius * 1.8, 0, Math.PI * 2);
      context.strokeStyle = phaseStyle.color;
      context.lineWidth = 2;
      context.setLineDash(phaseStyle.dash);
      context.stroke();
    }
    drawMovingHazard(hazard, index);
    context.restore();
  });

  getLevelFourRotatingBladeSegments().forEach((segment) => {
    const color = phase === "active" ? segment.color : phaseStyle.color;
    context.save();
    context.globalAlpha = phaseStyle.alpha;
    context.lineCap = "round";
    context.setLineDash(phaseStyle.dash);
    context.shadowColor = color;
    context.shadowBlur = phase === "active" ? 16 : 8;
    context.beginPath();
    context.moveTo(segment.startX, segment.startY);
    context.lineTo(segment.endX, segment.endY);
    context.strokeStyle = color;
    context.lineWidth = phase === "inactive" ? 2 : segment.thickness;
    context.stroke();
    if (phase === "active") {
      context.setLineDash([]);
      context.shadowBlur = 0;
      context.beginPath();
      context.moveTo(segment.startX, segment.startY);
      context.lineTo(segment.endX, segment.endY);
      context.strokeStyle = "rgba(255, 255, 255, 0.88)";
      context.lineWidth = Math.max(2, segment.thickness * 0.2);
      context.stroke();
    }
    context.restore();
  });

  if (phase === "warning") {
    context.save();
    context.shadowColor = phaseStyle.color;
    context.shadowBlur = 12;
    context.fillStyle = "#ffe4a0";
    context.font = "700 12px Consolas, 'Courier New', monospace";
    context.textAlign = "center";
    context.fillText("WARNING — HAZARDS ARMING", canvasWidth / 2, canvasHeight * 0.14);
    context.restore();
  }
}

function drawLevelFiveObstacles() {
  const phase = getLevelFiveHazardPhase();
  if (currentLevel !== 5) {
    return;
  }

  const phaseStyle = {
    warning: { color: "#ffd166", alpha: 0.84, dash: [8, 6] },
    active: { color: "#be82ff", alpha: 0.96, dash: [] },
    inactive: { color: "#8da0b4", alpha: 0.2, dash: [3, 8] }
  }[phase];

  getLevelFiveObstacleSegments().forEach((segment) => {
    const color = phase === "active" && segment.pattern === "sweeping"
      ? "#ff9f59"
      : phaseStyle.color;
    context.save();
    context.globalAlpha = phaseStyle.alpha;
    context.lineCap = "round";
    context.setLineDash(phaseStyle.dash);
    context.shadowColor = color;
    context.shadowBlur = phase === "active" ? 18 : 8;
    context.beginPath();
    context.moveTo(segment.startX, segment.startY);
    context.lineTo(segment.endX, segment.endY);
    context.strokeStyle = color;
    context.lineWidth = phase === "inactive" ? 2 : segment.thickness;
    context.stroke();
    if (phase === "active") {
      context.setLineDash([]);
      context.shadowBlur = 0;
      context.beginPath();
      context.moveTo(segment.startX, segment.startY);
      context.lineTo(segment.endX, segment.endY);
      context.strokeStyle = "rgba(255, 255, 255, 0.88)";
      context.lineWidth = Math.max(2, segment.thickness * 0.2);
      context.stroke();
    }
    context.restore();
  });

  if (phase === "warning") {
    context.save();
    context.shadowColor = phaseStyle.color;
    context.shadowBlur = 12;
    context.fillStyle = "#ffe4a0";
    context.font = "700 12px Consolas, 'Courier New', monospace";
    context.textAlign = "center";
    context.fillText("WARNING — OBSTACLE PATTERN SHIFT", canvasWidth / 2, canvasHeight * 0.14);
    context.restore();
  }
}

function drawHazard() {
  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;
  const radius = getHazardRadius();
  const rotation = hazardAnimationTime * 0.55;

  context.save();
  context.translate(centerX, centerY);

  const aura = context.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 1.5);
  aura.addColorStop(0, "rgba(255, 31, 98, 0.22)");
  aura.addColorStop(0.65, "rgba(170, 24, 91, 0.08)");
  aura.addColorStop(1, "rgba(150, 18, 83, 0)");
  context.fillStyle = aura;
  context.beginPath();
  context.arc(0, 0, radius * 1.5, 0, Math.PI * 2);
  context.fill();

  context.rotate(rotation);
  context.shadowColor = "#ff2e75";
  context.shadowBlur = 26;
  context.beginPath();
  context.arc(0, 0, radius * 0.88, 0, Math.PI * 2);
  context.setLineDash([8, 7]);
  context.lineWidth = 2;
  context.strokeStyle = "rgba(255, 83, 135, 0.8)";
  context.stroke();
  context.setLineDash([]);

  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    const innerRadius = radius * 0.48;
    const outerRadius = radius * (index % 2 === 0 ? 1 : 0.88);

    context.beginPath();
    context.moveTo(Math.cos(angle) * innerRadius, Math.sin(angle) * innerRadius);
    context.lineTo(Math.cos(angle - 0.16) * outerRadius, Math.sin(angle - 0.16) * outerRadius);
    context.lineTo(Math.cos(angle + 0.16) * outerRadius, Math.sin(angle + 0.16) * outerRadius);
    context.closePath();
    context.fillStyle = index % 2 === 0 ? "#ff437e" : "#b72b78";
    context.fill();
    context.strokeStyle = "#ff9ab7";
    context.lineWidth = 1;
    context.stroke();
  }

  context.save();
  context.rotate(-rotation * 0.35);
  context.beginPath();
  context.arc(0, 0, radius * 1.12, 0, Math.PI * 2);
  context.setLineDash([3, 8]);
  context.lineWidth = 1.5;
  context.strokeStyle = "rgba(255, 131, 171, 0.62)";
  context.stroke();
  context.setLineDash([]);
  for (let index = 0; index < 3; index += 1) {
    const angle = (index / 3) * Math.PI * 2;
    context.beginPath();
    context.arc(
      Math.cos(angle) * radius * 1.12,
      Math.sin(angle) * radius * 1.12,
      Math.max(2, radius * 0.045),
      0,
      Math.PI * 2
    );
    context.fillStyle = "#ffd8e4";
    context.fill();
  }
  context.restore();

  const coreRadius = radius * 0.48;
  const core = context.createRadialGradient(-coreRadius * 0.3, -coreRadius * 0.35, 1, 0, 0, coreRadius);
  core.addColorStop(0, "#ffd2df");
  core.addColorStop(0.35, "#ff4f86");
  core.addColorStop(1, "#64164e");
  context.beginPath();
  context.arc(0, 0, coreRadius, 0, Math.PI * 2);
  context.fillStyle = core;
  context.fill();
  context.lineWidth = 2;
  context.strokeStyle = "#ffb0c6";
  context.stroke();

  context.rotate(-rotation * 2.4);
  context.beginPath();
  context.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
  context.setLineDash([3, 5]);
  context.lineWidth = 2;
  context.strokeStyle = "rgba(255, 225, 236, 0.9)";
  context.stroke();
  context.setLineDash([]);
  context.restore();
}

function drawArenaLighting() {
  const size = Math.max(canvasWidth, canvasHeight);
  const pulse = 0.9 + Math.sin(hazardAnimationTime * 0.28) * 0.1;
  context.save();

  const ambient = context.createRadialGradient(
    canvasWidth * 0.23,
    canvasHeight * 0.18,
    0,
    canvasWidth * 0.23,
    canvasHeight * 0.18,
    size * 0.78
  );
  ambient.addColorStop(0, `rgba(30, 173, 235, ${0.08 * pulse})`);
  ambient.addColorStop(0.55, "rgba(25, 115, 193, 0.035)");
  ambient.addColorStop(1, "rgba(8, 15, 32, 0)");
  context.fillStyle = ambient;
  context.fillRect(0, 0, canvasWidth, canvasHeight);

  const vignette = context.createRadialGradient(
    canvasWidth / 2,
    canvasHeight / 2,
    size * 0.18,
    canvasWidth / 2,
    canvasHeight / 2,
    size * 0.78
  );
  vignette.addColorStop(0, "rgba(3, 8, 20, 0)");
  vignette.addColorStop(1, "rgba(3, 8, 20, 0.3)");
  context.fillStyle = vignette;
  context.fillRect(0, 0, canvasWidth, canvasHeight);
  context.restore();
}

function drawRotatingLasers() {
  getRotatingLaserSegments().forEach((segment) => {
    context.save();
    context.lineCap = "round";
    context.shadowColor = segment.color;
    context.shadowBlur = 18;
    context.beginPath();
    context.moveTo(segment.startX, segment.startY);
    context.lineTo(segment.endX, segment.endY);
    context.strokeStyle = segment.color;
    context.lineWidth = segment.thickness;
    context.stroke();

    context.shadowBlur = 0;
    context.strokeStyle = "rgba(255, 255, 255, 0.88)";
    context.lineWidth = Math.max(2, segment.thickness * 0.24);
    context.stroke();
    context.restore();
  });
}

function updateMovingHazards() {
  movingHazards.forEach((hazard) => {
    const progress = hazard.phase + hazardAnimationTime * hazard.speed;
    if (hazard.pattern === "orbit") {
      const orbitRadius = Math.min(canvasWidth, canvasHeight) * hazard.orbitRatio;
      hazard.x = canvasWidth / 2 + Math.cos(progress) * orbitRadius;
      hazard.y = canvasHeight / 2 + Math.sin(progress) * orbitRadius;
      return;
    }

    hazard.x = canvasWidth * (
      hazard.centerX + Math.cos(progress) * hazard.horizontalAmplitude
    );
    hazard.y = canvasHeight * (
      0.5 + Math.sin(progress * 0.78) * hazard.verticalAmplitude
    );
  });
}

function initializeMovingHazards() {
  movingHazards.length = 0;
  if (currentLevel !== 2 && currentLevel !== 4 && currentLevel !== 5) {
    return;
  }

  const paths = currentLevel === 5
    ? levelFiveHazardPaths
    : currentLevel === 4
      ? levelFourHazardPaths
      : movingHazardPaths;
  paths.forEach((path) => {
    movingHazards.push({
      ...path,
      pattern: Object.prototype.hasOwnProperty.call(path, "orbitRatio") ? "orbit" : "sweep",
      x: 0,
      y: 0,
      radius: (path.radius || 14) * getDifficultyConfig().movingHazardScale
    });
  });
  updateMovingHazards();
}

function drawMovingHazard(hazard, index) {
  const pulse = 1 + Math.sin(hazardAnimationTime * 5 + hazard.phase) * 0.12;
  const radius = hazard.radius * pulse;

  context.save();
  context.translate(hazard.x, hazard.y);
  context.rotate(hazardAnimationTime * hazard.speed * (index === 0 ? 1 : -1));
  context.shadowColor = hazard.color;
  context.shadowBlur = 18;

  context.beginPath();
  context.arc(0, 0, radius * 1.45, 0, Math.PI * 2);
  context.setLineDash([5, 4]);
  context.lineWidth = 1.5;
  context.strokeStyle = hazard.color;
  context.stroke();
  context.setLineDash([]);

  for (let point = 0; point < 4; point += 1) {
    const angle = (point / 4) * Math.PI * 2;
    context.beginPath();
    context.moveTo(Math.cos(angle) * radius * 0.55, Math.sin(angle) * radius * 0.55);
    context.lineTo(Math.cos(angle) * radius * 1.2, Math.sin(angle) * radius * 1.2);
    context.strokeStyle = hazard.color;
    context.lineWidth = 2;
    context.stroke();
  }

  const core = context.createRadialGradient(
    -radius * 0.3,
    -radius * 0.35,
    1,
    0,
    0,
    radius
  );
  core.addColorStop(0, "#ffffff");
  core.addColorStop(0.35, hazard.color);
  core.addColorStop(1, "rgba(11, 24, 42, 0.95)");
  context.beginPath();
  context.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
  context.fillStyle = core;
  context.fill();
  context.lineWidth = 1;
  context.strokeStyle = "rgba(255, 255, 255, 0.9)";
  context.stroke();
  context.restore();
}

function drawCollisionFeedback() {
  if (!collisionFeedback) {
    return;
  }

  context.save();
  context.translate(player.x, player.y);
  context.shadowColor = "#ff416f";
  context.shadowBlur = 20;
  context.beginPath();
  context.arc(0, 0, player.radius + 9, 0, Math.PI * 2);
  context.lineWidth = 2;
  context.strokeStyle = "rgba(255, 78, 118, 0.95)";
  context.stroke();
  context.restore();
}

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  canvasWidth = bounds.width;
  canvasHeight = bounds.height;
  canvas.width = Math.round(canvasWidth * pixelRatio);
  canvas.height = Math.round(canvasHeight * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  updateMovingHazards();
  player.x = clamp(player.x, player.radius, Math.max(player.radius, canvasWidth - player.radius));
  player.y = clamp(player.y, player.radius, Math.max(player.radius, canvasHeight - player.radius));
  orbs.forEach(updateOrbPosition);
  for (let index = 0; index < orbs.length; index += 1) {
    if (!isOrbPathClearOfObstacles(orbs[index])) {
      orbs[index] = createOrb(true, index);
    }
  }

  if (gameState === "playing") {
    if (hazardInvulnerabilityRemaining === 0 && isPlayerTouchingHazard()) {
      handleHazardCollision();
    } else if (isPlayerCollidingWithObstacle(player.x, player.y)) {
      placePlayerAtSafeStart();
    }
  } else if (
    gameState === "paused"
    && (isPlayerTouchingHazard() || isPlayerCollidingWithObstacle(player.x, player.y))
  ) {
    placePlayerAtSafeStart();
  }
}

function updatePlayer(deltaTime) {
  const boostScale = activePowerUps.speedBoost > 0 ? 1.45 : 1;
  const movementSpeed = getDifficultyConfig().movementSpeed * boostScale;
  const horizontal = Number(pressedKeys.has("d") || pressedKeys.has("ArrowRight"))
    - Number(pressedKeys.has("a") || pressedKeys.has("ArrowLeft"));
  const vertical = Number(pressedKeys.has("s") || pressedKeys.has("ArrowDown"))
    - Number(pressedKeys.has("w") || pressedKeys.has("ArrowUp"));
  const distance = Math.hypot(horizontal, vertical);
  const directionX = distance > 0 ? horizontal / distance : 0;
  const directionY = distance > 0 ? vertical / distance : 0;
  const response = 1 - Math.exp(-12 * deltaTime);
  const targetVelocityX = directionX * movementSpeed;
  const targetVelocityY = directionY * movementSpeed;
  player.velocityX += (targetVelocityX - player.velocityX) * response;
  player.velocityY += (targetVelocityY - player.velocityY) * response;

  if (distance > 0) {
    const targetRotation = Math.atan2(directionY, directionX) + Math.PI / 2;
    const rotationDifference = Math.atan2(
      Math.sin(targetRotation - player.rotation),
      Math.cos(targetRotation - player.rotation)
    );

    const nextX = clamp(
      player.x + player.velocityX * deltaTime,
      player.radius,
      Math.max(player.radius, canvasWidth - player.radius)
    );
    const nextY = clamp(
      player.y + player.velocityY * deltaTime,
      player.radius,
      Math.max(player.radius, canvasHeight - player.radius)
    );

    if (!isPlayerCollidingWithObstacle(nextX, player.y)) {
      player.x = nextX;
    } else {
      player.velocityX = 0;
    }
    if (!isPlayerCollidingWithObstacle(player.x, nextY)) {
      player.y = nextY;
    } else {
      player.velocityY = 0;
    }
    player.rotation += rotationDifference * Math.min(1, deltaTime * 16);
  } else {
    const nextX = clamp(
      player.x + player.velocityX * deltaTime,
      player.radius,
      Math.max(player.radius, canvasWidth - player.radius)
    );
    const nextY = clamp(
      player.y + player.velocityY * deltaTime,
      player.radius,
      Math.max(player.radius, canvasHeight - player.radius)
    );
    if (!isPlayerCollidingWithObstacle(nextX, player.y)) {
      player.x = nextX;
    } else {
      player.velocityX = 0;
    }
    if (!isPlayerCollidingWithObstacle(player.x, nextY)) {
      player.y = nextY;
    } else {
      player.velocityY = 0;
    }
  }

  player.x = clamp(player.x, player.radius, Math.max(player.radius, canvasWidth - player.radius));
  player.y = clamp(player.y, player.radius, Math.max(player.radius, canvasHeight - player.radius));
  player.animationTime += deltaTime;
}

function drawPlayer() {
  const bob = Math.sin(player.animationTime * 4) * 1.5;
  const corePulse = 0.75 + Math.sin(player.animationTime * 5) * 0.12;
  const thrustLength = 7 + Math.sin(player.animationTime * 12) * 2
    + (activePowerUps.speedBoost > 0 ? 5 : 0);
  const activePowerUpType = Object.keys(activePowerUps).find(
    (type) => activePowerUps[type] > 0
  );

  context.save();
  context.translate(player.x, player.y + bob);
  context.rotate(player.rotation);
  context.shadowColor = activePowerUpType
    ? powerUpDefinitions[activePowerUpType].color
    : "#33dfff";
  context.shadowBlur = 24;

  if (activePowerUps.shield > 0) {
    context.beginPath();
    context.arc(0, 0, player.radius + 8, 0, Math.PI * 2);
    context.strokeStyle = "rgba(115, 245, 202, 0.82)";
    context.lineWidth = 2;
    context.stroke();
  }

  const exhaust = context.createLinearGradient(0, 13, 0, 14 + thrustLength);
  exhaust.addColorStop(0, "rgba(255, 255, 255, 0.88)");
  exhaust.addColorStop(0.35, "rgba(77, 226, 255, 0.82)");
  exhaust.addColorStop(1, "rgba(49, 122, 255, 0)");
  context.shadowColor = "#45ddff";
  context.shadowBlur = 14;
  context.beginPath();
  context.moveTo(-5, 11);
  context.lineTo(-2, 14 + thrustLength);
  context.lineTo(0, 17);
  context.lineTo(2, 14 + thrustLength);
  context.lineTo(5, 11);
  context.closePath();
  context.fillStyle = exhaust;
  context.fill();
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
  const elapsedTime = previousFrameTime === 0
    ? 0
    : Math.max(0, (timestamp - previousFrameTime) / 1000);
  const deltaTime = Math.min(elapsedTime, 0.05);
  previousFrameTime = timestamp;

  context.clearRect(0, 0, canvasWidth, canvasHeight);
  if (gameState === "playing") {
    timeRemaining = Math.max(0, timeRemaining - elapsedTime);
    timerValue.textContent = String(Math.ceil(timeRemaining)).padStart(2, "0");

    if (timeRemaining === 0) {
      finishGame("game-over", "Time ran out.");
    } else {
      updatePowerUps(deltaTime);
      updatePlayer(deltaTime);
      const slowMotionScale = activePowerUps.slowMotion > 0 ? 0.45 : 1;
      hazardAnimationTime += deltaTime
        * getDifficultyConfig().hazardSpeedMultiplier
        * getLevelConfig().hazardSpeedMultiplier
        * slowMotionScale;
      updateMovingHazards();
      hazardInvulnerabilityRemaining = Math.max(
        0,
        hazardInvulnerabilityRemaining - deltaTime
      );

      if (hazardInvulnerabilityRemaining === 0 && isPlayerTouchingHazard()) {
        handleHazardCollision();
      } else if (isPlayerCollidingWithObstacle(player.x, player.y)) {
        handleObstacleCollision();
      } else {
        updateOrbs(deltaTime);
        collectOrbs();
        if (gameState === "playing") {
          collectPowerUp();
        }
      }
    }
  }

  if (gameState !== "paused" && gameState !== "menu" && gameState !== "intro") {
    updateParticles(deltaTime);
    levelTransitionRemaining = Math.max(0, levelTransitionRemaining - deltaTime);
  }

  if (gameState !== "menu") {
    drawArenaLighting();
    drawStaticObstacles();
    drawLevelFourSafeRoute();
    drawLevelThreeObstacles();
    drawLevelFiveObstacles();
    orbs.forEach(drawOrb);
    if (availablePowerUp) {
      drawPowerUp(availablePowerUp);
    }
    drawHazard();
    drawRotatingLasers();
    if (currentLevel === 4) {
      drawLevelFourHazards();
    } else {
      movingHazards.forEach(drawMovingHazard);
    }
    drawParticles();
    drawPlayer();
    drawCollisionFeedback();
    drawLevelTransition();
  }

  window.requestAnimationFrame(renderFrame);
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("orientationchange", () => {
  window.requestAnimationFrame(resizeCanvas);
});
resizeCanvas();

const menuDialog = document.getElementById("menu-dialog");
const dialogTitle = document.getElementById("dialog-title");
const howToPlayContent = document.getElementById("how-to-play-content");
const levelSelectContent = document.getElementById("level-select-content");
const dialogContents = [howToPlayContent, levelSelectContent];
const dialogClose = document.getElementById("dialog-close");
const soundToggle = document.getElementById("sound-toggle");
const soundSetting = document.getElementById("sound-setting");
const musicVolume = document.getElementById("music-volume");
const effectsVolume = document.getElementById("effects-volume");
const musicVolumeValue = document.getElementById("music-volume-value");
const effectsVolumeValue = document.getElementById("effects-volume-value");
const audioStatus = document.getElementById("audio-status");
const menuScreen = document.querySelector(".menu-screen");
const gameContainer = document.querySelector(".game-container");
const gameHud = document.getElementById("game-hud");
const touchControls = document.getElementById("touch-controls");
const gameStatus = document.getElementById("game-status");
const scoreValue = document.getElementById("score-value");
const timerValue = document.getElementById("timer-value");
const livesValue = document.getElementById("lives-value");
const powerUpHud = document.getElementById("powerup-hud");
const powerUpHudElements = {
  speedBoost: {
    status: document.getElementById("speed-boost-status"),
    duration: document.getElementById("speed-boost-duration")
  },
  shield: {
    status: document.getElementById("shield-status"),
    duration: document.getElementById("shield-duration")
  },
  slowMotion: {
    status: document.getElementById("slow-motion-status"),
    duration: document.getElementById("slow-motion-duration")
  }
};
const gameStateOverlay = document.getElementById("game-state-overlay");
const levelIntroDialog = document.getElementById("level-intro-dialog");
const stateTitle = document.getElementById("state-title");
const stateMessage = document.getElementById("state-message");
const resumeButton = document.getElementById("resume-button");
const pauseButton = document.getElementById("pause-button");
const playButton = document.getElementById("play-button");
const restartButton = document.getElementById("restart-button");
const returnMenuButton = document.getElementById("return-menu-button");
const overlayRestartButton = document.getElementById("overlay-restart-button");
const overlayMenuButton = document.getElementById("overlay-menu-button");
const nextLevelButton = document.getElementById("next-level-button");
const gameOverLevelSelectButton = document.getElementById("game-over-level-select-button");
const beginLevelButton = document.getElementById("begin-level-button");
const introMenuButton = document.getElementById("intro-menu-button");
const levelIntroEyebrow = document.getElementById("level-intro-eyebrow");
const levelIntroTitle = document.getElementById("level-intro-title");
const levelIntroObjective = document.getElementById("level-intro-objective");
const levelIntroInstructionItems = [
  document.getElementById("level-intro-instruction-1"),
  document.getElementById("level-intro-instruction-2"),
  document.getElementById("level-intro-instruction-3"),
  document.getElementById("level-intro-instruction-4")
];
const difficultyDescription = document.getElementById("difficulty-description");
const difficultyButtons = {
  easy: document.getElementById("difficulty-easy"),
  normal: document.getElementById("difficulty-normal"),
  hard: document.getElementById("difficulty-hard")
};
const levelSelectBackButton = document.getElementById("level-select-back-button");
const levelCardButtons = levelProgressionRules.map(
  (rule) => document.getElementById(`level-card-${rule.id}`)
);
const movementKeys = new Set([
  "w", "a", "s", "d",
  "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"
]);
const touchMovementButtons = Array.from(touchControls.querySelectorAll("[data-movement-key]"));
let lastDialogTrigger = null;

function isTouchKeyPressed(key) {
  return Array.from(touchKeyByPointer.values()).includes(key);
}

function clearCollisionFeedback() {
  if (!collisionFeedback) {
    return;
  }
  collisionFeedback = false;
  gameStatus.textContent = getLevelStatusText();
  gameContainer.classList.remove("has-collision");
}

function activateMovementKey(key) {
  if (gameState !== "playing" || blockedMovementKeys.has(key)) {
    return;
  }
  clearCollisionFeedback();
  pressedKeys.add(key);
}

function releaseTouchPointer(pointerId) {
  const key = touchKeyByPointer.get(pointerId);
  if (!key) {
    return;
  }

  touchKeyByPointer.delete(pointerId);
  const stillPressed = isTouchKeyPressed(key);
  touchMovementButtons.forEach((button) => {
    if (button.dataset.movementKey === key) {
      button.setAttribute("aria-pressed", String(stillPressed));
    }
  });
  if (!stillPressed && !keyboardPressedKeys.has(key)) {
    pressedKeys.delete(key);
  }
  blockedMovementKeys.delete(key);
}

function clearMovementInputs() {
  pressedKeys.clear();
  keyboardPressedKeys.clear();
  touchKeyByPointer.clear();
  touchMovementButtons.forEach((button) => button.setAttribute("aria-pressed", "false"));
}

touchMovementButtons.forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    if (gameState !== "playing") {
      return;
    }
    event.preventDefault();
    const key = button.dataset.movementKey;
    touchKeyByPointer.set(event.pointerId, key);
    button.setPointerCapture(event.pointerId);
    button.setAttribute("aria-pressed", "true");
    activateMovementKey(key);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => {
    button.addEventListener(eventName, (event) => releaseTouchPointer(event.pointerId));
  });
});
let audioContext = null;
let masterGain = null;
let musicGain = null;
let effectsGain = null;
let musicTimer = null;
let musicStep = 0;
let musicNextStepTime = 0;
let soundEnabled = soundToggle.getAttribute("aria-pressed") === "true";

const musicMelody = [72, 79, 84, 79, 76, 83, 88, 83, 74, 81, 86, 81, 76, 83, 88, 83];
const musicBass = [48, 48, 43, 43, 45, 45, 41, 41];
const musicStepDuration = 0.22;

function showAudioError(message, error) {
  audioStatus.textContent = message;
  audioStatus.hidden = false;
  console.error("ORB COLLECTOR audio error:", error);
}

function updateAudioMix() {
  if (!audioContext || !masterGain || !musicGain || !effectsGain) {
    return;
  }

  const now = audioContext.currentTime;
  masterGain.gain.cancelScheduledValues(now);
  musicGain.gain.cancelScheduledValues(now);
  effectsGain.gain.cancelScheduledValues(now);
  masterGain.gain.setTargetAtTime(soundEnabled ? 1 : 0, now, 0.035);
  musicGain.gain.setTargetAtTime(Number(musicVolume.value) / 100, now, 0.035);
  effectsGain.gain.setTargetAtTime(Number(effectsVolume.value) / 100, now, 0.035);
}

function initializeAudio() {
  if (audioContext) {
    return true;
  }

  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    showAudioError("Audio is not supported by this browser.", new Error("Web Audio API unavailable."));
    return false;
  }

  try {
    audioContext = new AudioContextConstructor();
  } catch (error) {
    showAudioError("Audio could not be initialized.", error);
    return false;
  }

  masterGain = audioContext.createGain();
  musicGain = audioContext.createGain();
  effectsGain = audioContext.createGain();
  musicGain.connect(masterGain);
  effectsGain.connect(masterGain);
  masterGain.connect(audioContext.destination);
  updateAudioMix();
  audioStatus.hidden = true;
  return true;
}

function canPlayBackgroundMusic() {
  return gameState !== "paused" && gameState !== "won" && gameState !== "game-over";
}

function ensureAudioStarted() {
  if (!soundEnabled || !initializeAudio()) {
    return;
  }

  if (audioContext.state === "running") {
    if (canPlayBackgroundMusic()) {
      startBackgroundMusic();
    }
    return;
  }

  void audioContext.resume().then(() => {
    audioStatus.hidden = true;
    updateAudioMix();
    if (soundEnabled && canPlayBackgroundMusic()) {
      startBackgroundMusic();
    }
  }).catch((error) => {
    showAudioError("Audio could not start. Try interacting with the game again.", error);
  });
}

function midiToFrequency(note) {
  return 440 * (2 ** ((note - 69) / 12));
}

function scheduleTone(frequency, duration, waveform, peak, destination, startTime, endFrequency) {
  if (!audioContext || audioContext.state !== "running" || !soundEnabled) {
    return;
  }

  const start = startTime === undefined ? audioContext.currentTime + 0.01 : startTime;
  const end = start + duration;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency && endFrequency !== frequency) {
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, end);
  }
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + Math.min(0.018, duration / 3));
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);
  oscillator.connect(envelope);
  envelope.connect(destination);
  oscillator.start(start);
  oscillator.stop(end + 0.02);
}

function scheduleMusicStep(time, step) {
  const melodyNote = musicMelody[step];
  scheduleTone(midiToFrequency(melodyNote), 0.17, "triangle", 0.12, musicGain, time);
  if (step % 2 === 1) {
    scheduleTone(midiToFrequency(melodyNote - 12), 0.1, "sine", 0.045, musicGain, time + 0.11);
  }
  if (step % 4 === 0) {
    const bassNote = musicBass[Math.floor(step / 2) % musicBass.length];
    scheduleTone(midiToFrequency(bassNote), 0.38, "sawtooth", 0.075, musicGain, time);
  }
}

function startBackgroundMusic() {
  if (!audioContext || audioContext.state !== "running" || !soundEnabled || musicTimer !== null) {
    return;
  }

  musicNextStepTime = audioContext.currentTime + 0.04;
  musicTimer = window.setInterval(() => {
    if (!audioContext || audioContext.state !== "running" || !soundEnabled) {
      return;
    }

    const scheduleUntil = audioContext.currentTime + 0.14;
    while (musicNextStepTime < scheduleUntil) {
      scheduleMusicStep(musicNextStepTime, musicStep);
      musicNextStepTime += musicStepDuration;
      musicStep = (musicStep + 1) % musicMelody.length;
    }
  }, 70);
}

function stopBackgroundMusic() {
  if (musicTimer !== null) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
}

function playCollectionSound() {
  if (!audioContext || audioContext.state !== "running" || !soundEnabled) {
    return;
  }
  const now = audioContext.currentTime + 0.01;
  scheduleTone(880, 0.14, "sine", 0.24, effectsGain, now);
  scheduleTone(1174.66, 0.18, "triangle", 0.2, effectsGain, now + 0.075);
}

function playCollisionSound() {
  if (!audioContext || audioContext.state !== "running" || !soundEnabled) {
    return;
  }
  scheduleTone(196, 0.34, "sawtooth", 0.28, effectsGain, audioContext.currentTime + 0.01, 65);
}

function playPowerUpSound(type) {
  if (!audioContext || audioContext.state !== "running" || !soundEnabled) {
    return;
  }
  const startingNotes = { speedBoost: 67, shield: 72, slowMotion: 64 };
  const firstNote = startingNotes[type];
  const now = audioContext.currentTime + 0.01;
  [0, 4, 7].forEach((interval, index) => {
    scheduleTone(midiToFrequency(firstNote + interval), 0.16, "triangle", 0.18, effectsGain, now + index * 0.075);
  });
}

function playGameStateSound(state) {
  if (!audioContext || audioContext.state !== "running" || !soundEnabled) {
    return;
  }
  const notes = state === "won" ? [72, 76, 79, 84] : [67, 62, 57, 50];
  const now = audioContext.currentTime + 0.01;
  notes.forEach((note, index) => {
    scheduleTone(
      midiToFrequency(note),
      state === "won" ? 0.32 : 0.38,
      state === "won" ? "triangle" : "sawtooth",
      0.2,
      effectsGain,
      now + index * 0.12
    );
  });
}

function openMenuDialog(title, content, trigger) {
  dialogContents.forEach((section) => {
    section.hidden = section !== content;
  });
  dialogTitle.textContent = title;
  lastDialogTrigger = trigger;
  menuDialog.showModal();
  dialogClose.focus();
}

function showGameStateOverlay(state, message) {
  const stateTitles = {
    paused: "PAUSED",
    won: currentLevel === 5 ? "GAME COMPLETE!" : `LEVEL ${currentLevel} COMPLETE!`,
    "game-over": "GAME OVER"
  };

  gameStateOverlay.dataset.state = state;
  const overlayLevel = state === "game-over" && gameOverLevel !== null
    ? gameOverLevel
    : currentLevel;
  gameStateOverlay.dataset.level = String(overlayLevel);
  stateTitle.textContent = stateTitles[state];
  stateMessage.textContent = message;
  resumeButton.hidden = state !== "paused";
  overlayRestartButton.textContent = state === "game-over" ? "RETRY LEVEL" : "RESTART";
  overlayRestartButton.classList.toggle("state-button--primary", state === "game-over");
  nextLevelButton.hidden = state !== "won" || currentLevel >= 5;
  nextLevelButton.disabled = state !== "won" || currentLevel >= 5;
  gameOverLevelSelectButton.hidden = state !== "game-over";
  if (!gameStateOverlay.open) {
    gameStateOverlay.showModal();
  }

  (state === "paused" ? resumeButton : overlayRestartButton).focus();
}

function finishGame(state, message) {
  if (state === "game-over") {
    gameOverLevel = currentLevel;
  }
  gameState = state;
  gameContainer.classList.remove("is-playing");
  stopBackgroundMusic();
  playGameStateSound(state);
  if (state === "won") {
    completedLevels.add(currentLevel);
    renderLevelSelect();
  }
  clearMovementInputs();
  blockedMovementKeys.clear();
  showGameStateOverlay(state, message);
}

function pauseGame() {
  if (gameState !== "playing") {
    return;
  }

  gameState = "paused";
  gameContainer.classList.remove("is-playing");
  stopBackgroundMusic();
  clearMovementInputs();
  blockedMovementKeys.clear();
  showGameStateOverlay("paused", "Movement and the countdown are paused.");
}

function resumeGame() {
  if (gameState !== "paused") {
    return;
  }

  gameState = "playing";
  gameContainer.classList.add("is-playing");
  ensureAudioStarted();
  gameStateOverlay.close();
  previousFrameTime = 0;
  pauseButton.focus();
}

function startLevel(level, resetRun) {
  currentLevel = level;
  gameOverLevel = null;
  if (gameStateOverlay.open) {
    gameStateOverlay.close();
  }
  if (levelIntroDialog.open) {
    levelIntroDialog.close();
  }

  clearMovementInputs();
  blockedMovementKeys.clear();
  gameState = "playing";
  gameContainer.classList.add("is-playing");
  if (resetRun) {
    score = 0;
    lives = getDifficultyConfig().lives;
    timeRemaining = getDifficultyConfig().timeSeconds;
    particles.length = 0;
  }
  collectedOrbs = 0;
  scoreValue.textContent = String(score);
  timerValue.textContent = String(Math.ceil(timeRemaining)).padStart(2, "0");
  livesValue.textContent = String(lives);
  placePlayerAtSafeStart();
  player.rotation = 0;
  player.animationTime = 0;
  hazardAnimationTime = 0;
  levelTransitionRemaining = 0.48;
  resetPowerUps();
  hazardInvulnerabilityRemaining = currentLevel === 5 ? 1.2 : 0;
  initializeMovingHazards();
  collisionFeedback = false;
  gameStatus.textContent = getLevelStatusText();
  gameContainer.classList.remove("has-collision");
  orbs.length = 0;
  for (let index = 0; index < getLevelConfig().orbCount; index += 1) {
    orbs.push(createOrb(true, index));
  }
  previousFrameTime = 0;
  menuScreen.hidden = true;
  gameHud.hidden = false;
  ensureAudioStarted();
  pauseButton.focus();
}

function startNewGame() {
  startLevel(1, true);
}

function retryCurrentLevel() {
  if (!Number.isInteger(gameOverLevel) || !levelConfigs[gameOverLevel]) {
    console.error("Cannot retry the level because no valid game-over level was saved.");
    return;
  }

  const retryLevel = gameOverLevel;
  startLevel(retryLevel, true);
}

function openLevelSelectFromGameOver() {
  if (gameState !== "game-over") {
    return;
  }
  returnToMenu();
  renderLevelSelect();
  openMenuDialog("LEVEL SELECT", levelSelectContent, null);
}

function startCurrentLevel() {
  startLevel(currentLevel, resetRunOnIntroStart);
  resetRunOnIntroStart = true;
}

function showLevelIntro(level, resetRun) {
  currentLevel = level;
  resetRunOnIntroStart = resetRun;
  const config = getLevelConfig();
  const difficulty = getDifficultyConfig();
  const startingLives = resetRun ? difficulty.lives : lives;
  const startingTime = resetRun ? difficulty.timeSeconds : Math.ceil(timeRemaining);

  levelIntroEyebrow.textContent = config.eyebrow;
  levelIntroTitle.textContent = config.name;
  levelIntroObjective.textContent = config.objective;
  config.instructions.forEach((instruction, index) => {
    levelIntroInstructionItems[index].textContent = instruction;
  });
  levelIntroInstructionItems[3].textContent = resetRun
    ? `${difficulty.label} starts with ${startingTime} seconds and ${startingLives} lives. Press P to pause; resume with the on-screen button.`
    : `${startingTime} seconds and ${startingLives} lives carry over from the previous level. Press P to pause; resume with the on-screen button.`;
  beginLevelButton.textContent = config.startLabel;
  if (gameStateOverlay.open) {
    gameStateOverlay.close();
  }
  clearMovementInputs();
  blockedMovementKeys.clear();
  gameState = "intro";
  gameContainer.classList.remove("is-playing");
  levelIntroDialog.showModal();
  beginLevelButton.focus();
}

function showNextLevelIntro() {
  const nextLevel = currentLevel + 1;
  if (gameState !== "won" || currentLevel >= 5 || !isLevelUnlocked(nextLevel)) {
    return;
  }
  showLevelIntro(nextLevel, false);
}

function selectLevel(level) {
  const rule = levelProgressionRules.find((candidate) => candidate.id === level);
  if (!rule || !rule.playable || !isLevelUnlocked(level)) {
    return;
  }

  lastDialogTrigger = null;
  menuDialog.close();
  showLevelIntro(level, true);
}

function returnToMenu() {
  if (gameStateOverlay.open) {
    gameStateOverlay.close();
  }
  if (levelIntroDialog.open) {
    levelIntroDialog.close();
  }

  gameState = "menu";
  gameContainer.classList.remove("is-playing");
  stopBackgroundMusic();
  clearMovementInputs();
  blockedMovementKeys.clear();
  collisionFeedback = false;
  gameContainer.classList.remove("has-collision");
  menuScreen.hidden = false;
  gameHud.hidden = true;
  ensureAudioStarted();
  playButton.focus();
}

playButton.addEventListener("click", () => showLevelIntro(1, true));
beginLevelButton.addEventListener("click", startCurrentLevel);
nextLevelButton.addEventListener("click", showNextLevelIntro);
Object.entries(difficultyButtons).forEach(([difficulty, button]) => {
  button.addEventListener("click", () => selectDifficulty(difficulty));
});
levelSelectBackButton.addEventListener("click", () => menuDialog.close());
levelCardButtons.forEach((levelCard, index) => {
  levelCard.addEventListener("click", () => selectLevel(index + 1));
});
introMenuButton.addEventListener("click", returnToMenu);
pauseButton.addEventListener("click", pauseGame);
resumeButton.addEventListener("click", resumeGame);
restartButton.addEventListener("click", startNewGame);
overlayRestartButton.addEventListener("click", () => {
  if (gameOverLevel !== null) {
    retryCurrentLevel();
  } else {
    startNewGame();
  }
});
gameOverLevelSelectButton.addEventListener("click", openLevelSelectFromGameOver);
overlayMenuButton.addEventListener("click", returnToMenu);
returnMenuButton.addEventListener("click", returnToMenu);

window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

  if (key === "p") {
    if (gameState === "playing") {
      event.preventDefault();
      pauseGame();
    }
    return;
  }

  if (gameState !== "playing") {
    return;
  }

  if (key === "Escape") {
    event.preventDefault();
    returnToMenu();
    return;
  }

  if (movementKeys.has(key)) {
    event.preventDefault();
    if (blockedMovementKeys.has(key)) {
      return;
    }

    keyboardPressedKeys.add(key);
    activateMovementKey(key);
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  keyboardPressedKeys.delete(key);
  if (!isTouchKeyPressed(key)) {
    pressedKeys.delete(key);
  }
  blockedMovementKeys.delete(key);
});

window.addEventListener("blur", () => {
  clearMovementInputs();
  blockedMovementKeys.clear();
});

document.getElementById("how-to-play-button").addEventListener("click", (event) => {
  openMenuDialog("HOW TO PLAY", howToPlayContent, event.currentTarget);
});

document.getElementById("level-select-button").addEventListener("click", (event) => {
  renderLevelSelect();
  openMenuDialog("LEVEL SELECT", levelSelectContent, event.currentTarget);
});

dialogClose.addEventListener("click", () => menuDialog.close());
gameStateOverlay.addEventListener("cancel", (event) => event.preventDefault());
levelIntroDialog.addEventListener("cancel", (event) => {
  event.preventDefault();
  returnToMenu();
});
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
  soundEnabled = !soundEnabled;
  soundToggle.setAttribute("aria-pressed", String(soundEnabled));
  soundToggle.setAttribute("aria-label", soundEnabled ? "Turn sound off" : "Turn sound on");
  soundSetting.textContent = soundEnabled ? "ON" : "OFF";
  updateAudioMix();
  if (soundEnabled) {
    ensureAudioStarted();
    if (gameState === "playing") {
      startBackgroundMusic();
    }
  } else {
    stopBackgroundMusic();
  }
});

musicVolume.addEventListener("input", () => {
  musicVolumeValue.value = `${musicVolume.value}%`;
  updateAudioMix();
});
effectsVolume.addEventListener("input", () => {
  effectsVolumeValue.value = `${effectsVolume.value}%`;
  updateAudioMix();
});

renderDifficultySelection();
renderLevelSelect();
window.requestAnimationFrame(renderFrame);
