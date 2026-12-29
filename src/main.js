import { LEVELS } from "./data/levels.js";
import { getRoomDesign, ROOM_SIZE } from "./data/room-config.js";
import { createRoomItems, isAdjacent, isBlocked } from "./game/room-state.js";
import { createProgressStore } from "./services/progress-store.js";
import { createHud } from "./ui/hud.js";
import { createModal } from "./ui/modal.js";
import { createRoomView } from "./ui/room-view.js";

const DIRECTIONS = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0]
};
const VIEW_DIRECTIONS = {
  up: { up: "up", down: "down", left: "left", right: "right" },
  down: { up: "down", down: "up", left: "right", right: "left" },
  left: { up: "left", down: "right", left: "down", right: "up" },
  right: { up: "right", down: "left", left: "up", right: "down" }
};
const byId = (id) => document.getElementById(id);
const progressStore = createProgressStore(LEVELS.length, () => window.localStorage);
const roomView = createRoomView(byId("room-canvas"));
const modal = createModal();
const hud = createHud(loadLevel);
const state = {
  progress: progressStore.load(),
  levelIndex: 0,
  player: { x: 1, y: 4 },
  facing: "up",
  items: [],
  soundOn: false
};

state.levelIndex = Math.min(state.progress.unlocked - 1, LEVELS.length - 1);
setLevelItems();
render();

function currentLevel() {
  return LEVELS[state.levelIndex];
}

function currentRoomDesign() {
  return getRoomDesign(currentLevel(), state.levelIndex);
}

function persistProgress() {
  if (!progressStore.save(state.progress)) {
    hud.showToast("Progress could not be saved in this browser.");
  }
}

function setLevelItems() {
  state.items = createRoomItems(
    currentLevel(),
    state.levelIndex,
    state.progress.keepsakes.includes(state.levelIndex + 1)
  );
}

function render() {
  hud.render(state.levelIndex, state.progress);
  renderWorld();
}

function renderWorld() {
  roomView.render(currentLevel(), state.levelIndex, state.player, state.items, {
    onItemClick: inspectItem,
    onDoorClick: interactWithDoor
  });
  roomView.updateProximity(state.player);
}

function loadLevel(index) {
  if (index < 0 || index >= state.progress.unlocked) return;
  state.levelIndex = index;
  state.player = { x: 1, y: 4 };
  state.facing = "up";
  byId("room-overlay").classList.remove("show");
  setLevelItems();
  render();
}

function move(direction) {
  const movement = VIEW_DIRECTIONS[state.facing]?.[direction];
  const delta = DIRECTIONS[movement];
  if (!delta) return;
  const next = { x: state.player.x + delta[0], y: state.player.y + delta[1] };
  if (next.x === ROOM_SIZE.columns - 1 && next.y === 4) {
    interactWithDoor();
    return;
  }
  if (isBlocked(next.x, next.y, currentRoomDesign().furniture, ROOM_SIZE)) return;
  state.player = next;
  state.facing = movement;
  roomView.move(state.player, movement);
  roomView.updateProximity(state.player);
  playTone(310);
}

function interact() {
  const item = state.items.find((candidate) => !candidate.found && isAdjacent(state.player, candidate));
  if (item) {
    inspectItem(item);
    return;
  }
  if (isAdjacent(state.player, { x: 12, y: 4 })) {
    interactWithDoor();
    return;
  }
  hud.showToast("Nothing close by. Take a look around.");
}

function inspectItem(item) {
  if (!isAdjacent(state.player, item)) {
    hud.showToast(`Walk closer to ${item.label.toLowerCase()} first.`);
    return;
  }
  if (item.found) return;

  if (item.type === "clue") {
    item.found = true;
    renderWorld();
    modal.open({
      label: "FOUND IN THE OFFICE",
      heading: item.title,
      body: `<p class="modal-copy">${escapeHTML(item.text)}</p>`,
      buttons: [{ text: "GOT IT", onClick: modal.close }]
    });
  } else if (item.type === "keepsake") {
    item.found = true;
    state.progress.keepsakes.push(state.levelIndex + 1);
    state.items = state.items.filter((candidate) => candidate !== item);
    persistProgress();
    playTone(720);
    render();
    hud.showToast(`Found: ${item.title}. One more for the collection.`);
  } else if (item.type === "key") {
    item.found = true;
    renderWorld();
    playTone(620);
    hud.setStatus("Key found. The exit is just down the hall.");
    modal.open({
      label: "SOMETHING JINGLES",
      heading: "The key!",
      body: '<div class="key-graphic" aria-hidden="true">🗝️</div><p class="modal-copy">A little dusty, but it looks like it fits the exit. Go on, give it a try.</p>',
      buttons: [{ text: "LET'S GO", onClick: modal.close }]
    });
  }
}

function interactWithDoor() {
  if (!isAdjacent(state.player, { x: 12, y: 4 })) {
    hud.showToast("Walk up to the exit door first.");
    return;
  }
  const level = currentLevel();
  if (level.type === "key") {
    if (!state.items.some((item) => item.type === "key" && item.found)) {
      hud.showToast("Locked. There must be a key around here somewhere.");
      playTone(160);
      return;
    }
    completeLevel();
    return;
  }

  const clueCount = state.items.filter((item) => item.type === "clue" && item.found).length;
  if (clueCount < level.clues.length) {
    hud.showToast(`The keypad needs every clue first. ${level.clues.length - clueCount} left to find.`);
    playTone(160);
    return;
  }
  showKeypad(level);
}

function showKeypad(level) {
  modal.open({
    label: "LOCKED EXIT",
    heading: "The keypad",
    body: `<p class="modal-copy">Put the clue answers together in order. The code has ${level.answer.length} digits.</p><form id="code-form"><input class="code-input" id="code-input" type="text" inputmode="numeric" autocomplete="off" maxlength="${level.answer.length}" aria-label="Exit keypad code" placeholder="${"•".repeat(level.answer.length)}"><div class="modal-message" id="code-message" aria-live="polite"></div><div class="modal-actions"><button class="modal-action" type="submit">UNLOCK THE DOOR</button></div></form>`
  });
  const form = byId("code-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = byId("code-input");
    const message = byId("code-message");
    if (input.value.trim() === level.answer) {
      message.textContent = "Click. The lock gives way.";
      message.classList.add("success");
      playTone(740);
      setTimeout(() => {
        modal.close();
        completeLevel();
      }, 550);
    } else {
      message.textContent = "Nope. Check those clues and try again.";
      input.value = "";
      input.focus();
      playTone(160);
    }
  });
  byId("code-input").focus();
}

function completeLevel() {
  state.progress.completed = [...new Set([...state.progress.completed, state.levelIndex + 1])];
  state.progress.unlocked = Math.max(
    state.progress.unlocked,
    Math.min(state.levelIndex + 2, LEVELS.length)
  );
  persistProgress();
  hud.render(state.levelIndex, state.progress);

  if (state.levelIndex === LEVELS.length - 1) {
    modal.open({
      label: "CLOCKING OUT",
      heading: "You made it.",
      body: `<p class="modal-copy">${LEVELS.length} floors. One very long night. You step outside just as the first bus of the morning rolls by. You earned that ride home.</p><div class="complete-stats"><span>✦ ${state.progress.keepsakes.length} / ${LEVELS.length} KEEPSAKES</span><span>✓ ALL ${LEVELS.length} FLOORS</span></div>`,
      buttons: [{
        text: "PLAY AGAIN",
        onClick: () => resetProgress(false)
      }]
    });
    return;
  }
  modal.open({
    label: "FLOOR CLEARED",
    heading: "One step closer.",
    body: `<p class="modal-copy">The door clicks open. The next floor is waiting — and it looks a little less welcoming.</p><div class="complete-stats"><span>✦ ${state.progress.keepsakes.length} / ${LEVELS.length} KEEPSAKES</span><span>FLOOR ${String(state.levelIndex + 1).padStart(2, "0")} CLEARED</span></div>`,
    buttons: [{
      text: "NEXT FLOOR →",
      onClick: () => {
        modal.close();
        loadLevel(state.levelIndex + 1);
      }
    }]
  });
}

function resetProgress(confirm = true) {
  if (confirm && !window.confirm(`Reset all ${LEVELS.length} floors and collected keepsakes? This cannot be undone.`)) return;
  state.progress = { unlocked: 1, completed: [], keepsakes: [] };
  state.levelIndex = 0;
  state.player = { x: 1, y: 4 };
  state.facing = "up";
  persistProgress();
  modal.close();
  setLevelItems();
  render();
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function playTone(frequency = 480) {
  if (!state.soundOn) return;
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.035, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .12);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + .12);
    oscillator.onended = () => context.close();
  } catch (error) {
    console.warn("Sound effects are unavailable in this browser.", error);
    state.soundOn = false;
    byId("sound-toggle").classList.remove("sound-on");
  }
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (!byId("modal-backdrop").hidden) {
    if (key === "escape") {
      modal.close();
    } else if (key === "enter" && !event.repeat) {
      event.preventDefault();
      modal.activatePrimary();
    }
    return;
  }
  const movement = {
    arrowup: "up", w: "up", arrowdown: "down", s: "down",
    arrowleft: "left", a: "left", arrowright: "right", d: "right"
  };
  if (movement[key]) {
    event.preventDefault();
    move(movement[key]);
  } else if (key === "e" || key === " " || key === "enter") {
    event.preventDefault();
    interact();
  }
});

document.querySelectorAll("[data-move]").forEach((button) => {
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    move(button.dataset.move);
  });
});
byId("interact-button").addEventListener("click", interact);
byId("reset-progress").addEventListener("click", () => resetProgress());
byId("fullscreen-toggle").addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else {
      await byId("app-shell").requestFullscreen();
    }
  } catch (error) {
    console.error("Could not change fullscreen mode.", error);
    hud.showToast("Full-screen mode is unavailable in this browser.");
  }
});
document.addEventListener("fullscreenchange", () => {
  const isFullscreen = Boolean(document.fullscreenElement);
  const button = byId("fullscreen-toggle");
  button.classList.toggle("fullscreen-on", isFullscreen);
  button.setAttribute("aria-pressed", String(isFullscreen));
  button.setAttribute("aria-label", isFullscreen ? "Exit full screen" : "Enter full screen");
  button.title = isFullscreen ? "Exit full screen" : "Enter full screen";
});
byId("sound-toggle").addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  byId("sound-toggle").classList.toggle("sound-on", state.soundOn);
  byId("sound-toggle").setAttribute("aria-label", state.soundOn ? "Turn off sound effects" : "Turn on sound effects");
  playTone(520);
});
