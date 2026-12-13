// Sunlit Garden: boot, game loop and the animation tick. The canvas fills
// the window and the game draws at a fixed 1280x720 stage, scaled to fit,
// so the picture is identical at any window size.
import { VIEW } from "./config.js";
import { handleClick, handleKey } from "./input.js";
import { draw } from "./render.js";
import { stagedRun } from "./staging.js";
import { buildRun } from "./world.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusLine = document.getElementById("status");

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || "7");
const shot = params.get("shot");

const run = shot ? stagedRun(shot, seed) : buildRun(seed);

function resizeCanvas() {
  canvas.width = Math.floor(window.innerWidth * window.devicePixelRatio);
  canvas.height = Math.floor(window.innerHeight * window.devicePixelRatio);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function toStage(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
  const offsetX = (rect.width - VIEW.width * scale) / 2;
  const offsetY = (rect.height - VIEW.height * scale) / 2;
  return {
    x: (clientX - rect.left - offsetX) / scale,
    y: (clientY - rect.top - offsetY) / scale,
  };
}

canvas.addEventListener("click", (event) => {
  const point = toStage(event.clientX, event.clientY);
  handleClick(run, point.x, point.y);
  announce();
});

window.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key.startsWith("Arrow")) event.preventDefault();
  handleKey(run, event.key);
  announce();
});

function announce() {
  const screen = run.screen === "battle"
    ? `Battle, turn ${run.turn}. Health ${run.hp}, Sunlight ${run.energy}, ${run.deck.hand.length} cards in hand.`
    : run.screen === "map"
      ? "Garden map. Choose a glowing room."
      : run.screen === "reward"
        ? "Victory. Choose one of three cards."
        : run.victory
          ? "Victory! The garden blooms again."
          : "The garden wilts. Play again?";
  statusLine.textContent = screen;
}

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // Floaters rise and fade; creature shake and flash decay.
  run.floaters.forEach((f) => { f.life -= dt * 0.8; });
  run.floaters = run.floaters.filter((f) => f.life > 0);
  run.enemies.forEach((foe) => {
    foe.shake = Math.max(0, foe.shake - dt * 14);
    foe.flash = Math.max(0, foe.flash - dt * 2.2);
  });
  const scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
  const offsetX = (canvas.width - VIEW.width * scale) / 2;
  const offsetY = (canvas.height - VIEW.height * scale) / 2;
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  draw(ctx, run, now / 1000);
  requestAnimationFrame(frame);
}

announce();
requestAnimationFrame(frame);
