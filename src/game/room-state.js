import { INTERACTION_SPOTS, MEMENTO_ICONS } from "../data/room-config.js";

export function createRoomItems(level, levelIndex, hasKeepsake) {
  const shift = (levelIndex * 3) % INTERACTION_SPOTS.length;
  const spots = [...INTERACTION_SPOTS.slice(shift), ...INTERACTION_SPOTS.slice(0, shift)];
  const entries = level.type === "code"
    ? level.clues.map((text, index) => ({
        type: "clue",
        label: `Clue ${index + 1}`,
        icon: ["📄", "🗒️", "📋"][index % 3],
        title: `Clue fragment ${index + 1}`,
        text
      }))
    : [{ type: "key", label: "Exit key", icon: "🗝️", title: "The exit key" }];

  if (!hasKeepsake) {
    entries.push({
      type: "keepsake",
      label: level.keepsake,
      icon: MEMENTO_ICONS[levelIndex % MEMENTO_ICONS.length],
      title: level.keepsake
    });
  }

  return entries.map((entry, index) => ({
    ...entry,
    x: spots[index][0],
    y: spots[index][1],
    found: false
  }));
}

export function isAdjacent(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) <= 1;
}

export function isBlocked(x, y, furniture, roomSize) {
  return x < 1 || x >= roomSize.columns - 1 ||
    y < 1 || y >= roomSize.rows - 1 ||
    furniture.some((item) => item.x === x && item.y === y);
}
