const canvas = document.getElementById("game-canvas");
const context = canvas.getContext("2d");

if (!context) {
  throw new Error("Unable to initialize the game canvas rendering context.");
}

let canvasWidth = 0;
let canvasHeight = 0;

function resizeCanvas() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = window.devicePixelRatio || 1;

  canvasWidth = bounds.width;
  canvasHeight = bounds.height;
  canvas.width = Math.round(canvasWidth * pixelRatio);
  canvas.height = Math.round(canvasHeight * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function renderFrame() {
  context.clearRect(0, 0, canvasWidth, canvasHeight);
  window.requestAnimationFrame(renderFrame);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();
window.requestAnimationFrame(renderFrame);

const menuDialog = document.getElementById("menu-dialog");
const dialogTitle = document.getElementById("dialog-title");
const playContent = document.getElementById("play-content");
const howToPlayContent = document.getElementById("how-to-play-content");
const levelSelectContent = document.getElementById("level-select-content");
const dialogContents = [playContent, howToPlayContent, levelSelectContent];
const dialogClose = document.getElementById("dialog-close");
const soundToggle = document.getElementById("sound-toggle");
const soundSetting = document.getElementById("sound-setting");
let lastDialogTrigger = null;
let playMessageTimeout = null;

function openMenuDialog(title, content, trigger) {
  if (playMessageTimeout !== null) {
    window.clearTimeout(playMessageTimeout);
    playMessageTimeout = null;
  }

  dialogContents.forEach((section) => {
    section.hidden = section !== content;
  });
  dialogTitle.textContent = title;
  lastDialogTrigger = trigger;
  menuDialog.dataset.view = content.id;
  menuDialog.showModal();
  dialogClose.focus();

  if (content === playContent) {
    playMessageTimeout = window.setTimeout(() => {
      if (menuDialog.open && menuDialog.dataset.view === playContent.id) {
        menuDialog.close();
      }
    }, 2600);
  }
}

document.getElementById("play-button").addEventListener("click", (event) => {
  openMenuDialog("ARCADE INITIALIZING", playContent, event.currentTarget);
});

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
  if (playMessageTimeout !== null) {
    window.clearTimeout(playMessageTimeout);
    playMessageTimeout = null;
  }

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
