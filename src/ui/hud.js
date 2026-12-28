import { LEVELS } from "../data/levels.js";
import { MEMENTO_ICONS } from "../data/room-config.js";

const byId = (id) => document.getElementById(id);

export function createHud(onSelectLevel) {
  const levelGrid = byId("level-grid");

  function renderLevels(activeIndex, progress) {
    levelGrid.replaceChildren();
    LEVELS.forEach((level, index) => {
      const number = index + 1;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "level-button";
      button.textContent = String(number).padStart(2, "0");
      button.setAttribute("aria-label", `Level ${number}: ${level.title}${number > progress.unlocked ? ", locked" : ""}`);
      button.disabled = number > progress.unlocked;
      if (number === activeIndex + 1) button.classList.add("current");
      else if (progress.completed.includes(number)) button.classList.add("done");
      button.addEventListener("click", () => onSelectLevel(index));
      levelGrid.append(button);
    });
  }

  function renderInventory(progress) {
    const inventory = byId("inventory");
    byId("inventory-count").textContent = String(progress.keepsakes.length);
    byId("keepsake-count").textContent = String(progress.keepsakes.length);
    if (!progress.keepsakes.length) {
      inventory.className = "inventory-empty";
      inventory.textContent = "Nothing yet. Check the room.";
      return;
    }
    inventory.className = "inventory-list";
    inventory.replaceChildren();
    progress.keepsakes.slice(-6).reverse().forEach((number) => {
      const chip = document.createElement("span");
      chip.className = "inventory-chip";
      chip.textContent = `${MEMENTO_ICONS[(number - 1) % MEMENTO_ICONS.length]} ${LEVELS[number - 1].keepsake}`;
      inventory.append(chip);
    });
  }

  function render(activeIndex, progress) {
    const level = LEVELS[activeIndex];
    byId("level-number").textContent = `LEVEL ${String(activeIndex + 1).padStart(2, "0")}`;
    byId("current-floor").textContent = String(activeIndex + 1).padStart(2, "0");
    byId("level-difficulty").textContent = level.difficulty;
    byId("level-title").textContent = level.title;
    byId("level-brief").textContent = level.brief;
    byId("room-name").textContent = level.room;
    byId("flavor-text").textContent = level.flavor;
    byId("objective-icon").textContent = level.type === "key" ? "⚿" : "⌗";
    byId("objective-text").textContent = level.type === "key" ? "Find the exit key" : "Solve the keypad";
    byId("room-status").textContent = level.type === "key"
      ? "The exit is locked. Find its key."
      : `The keypad is waiting for a ${level.answer.length}-digit code.`;
    byId("progress-value").innerHTML = `${String(activeIndex + 1).padStart(2, "0")} <i>/ ${LEVELS.length}</i>`;
    byId("level-total").textContent = String(LEVELS.length);
    byId("progress-bar").style.width = `${(progress.completed.length / LEVELS.length) * 100}%`;
    renderLevels(activeIndex, progress);
    renderInventory(progress);
  }

  function showToast(message) {
    const overlay = byId("room-overlay");
    overlay.replaceChildren();
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    overlay.append(toast);
    overlay.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => overlay.classList.remove("show"), 1900);
  }

  return {
    render,
    showToast,
    setStatus(message) { byId("room-status").textContent = message; }
  };
}
