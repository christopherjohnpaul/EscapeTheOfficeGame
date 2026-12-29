export const ROOM_SIZE = Object.freeze({ columns: 14, rows: 9 });

const FURNITURE_SPOTS = Object.freeze([
  ...[2, 4, 6, 8, 10].map((x) => ({ x, y: 2 })),
  ...[2, 4, 6, 8, 10].map((x) => ({ x, y: 6 })),
  ...[3, 6, 9, 11].map((x) => ({ x, y: 1 })),
  ...[3, 6, 9, 11].map((x) => ({ x, y: 7 }))
]);

const GENERAL_EQUIPMENT = ["🪑", "🗄️", "🪴", "📚", "🖥️", "📦", "💡"];

const ROOM_THEMES = [
  { match: /reception|front door/, equipment: ["🪑", "🖼️"], palette: 0, windows: 0, walls: 0 },
  { match: /break room|kitchen/, equipment: ["☕", "🛋️"], palette: 1, windows: 2, walls: 1 },
  { match: /accounts|finance/, equipment: ["🧮", "🖥️"], palette: 2, windows: 1, walls: 3 },
  { match: /copy room/, equipment: ["🖨️", "📦"], palette: 3, windows: 4, walls: 2 },
  { match: /human resources|intern/, equipment: ["🖼️", "🖥️"], palette: 4, windows: 3, walls: 0 },
  { match: /mail room/, equipment: ["📬", "📦"], palette: 5, windows: 1, walls: 2 },
  { match: /conference|training|boardroom/, equipment: ["📽️", "🪑"], palette: 6, windows: 5, walls: 4 },
  { match: /server|it helpdesk/, equipment: ["🖧", "🖥️"], palette: 7, windows: 4, walls: 5 },
  { match: /art department|design studio/, equipment: ["🖼️", "🖌️"], palette: 8, windows: 0, walls: 3 },
  { match: /supply cage|archive|records vault|lost & found/, equipment: ["📦", "🗄️"], palette: 9, windows: 2, walls: 1 },
  { match: /executive|manager|legal|c-suite|boss/, equipment: ["🖼️", "📚"], palette: 10, windows: 5, walls: 4 },
  { match: /wellness|rooftop/, equipment: ["🪴", "🛋️"], palette: 11, windows: 3, walls: 0 },
  { match: /security/, equipment: ["📹", "🖥️"], palette: 12, windows: 4, walls: 5 },
  { match: /trivia|geography/, equipment: ["📚", "🌍"], palette: 13, windows: 0, walls: 2 },
  { match: /science lab/, equipment: ["🧪", "🧮"], palette: 14, windows: 1, walls: 3 }
];

const ARTIFACT_STYLES = [
  { match: /mug|coffee/, style: "cup" },
  { match: /calculator/, style: "calculator" },
  { match: /stress ball/, style: "orb" },
  { match: /stamp/, style: "stamp" },
  { match: /clip|cufflink/, style: "ring" },
  { match: /doodle|swatch|cheat sheet|card|ticket|badge|nameplate/, style: "card" },
  { match: /frog|paper crane/, style: "origami" },
  { match: /clover|lavender|sachet/, style: "flower" },
  { match: /globe|map/, style: "globe" },
  { match: /trophy/, style: "trophy" },
  { match: /gavel/, style: "gavel" },
  { match: /pen|letter opener/, style: "pen" },
  { match: /mouse|ethernet/, style: "tech" },
  { match: /glove/, style: "glove" },
  { match: /microscope/, style: "microscope" },
  { match: /freedom/, style: "key" }
];

const WINDOW_STYLES = Object.freeze([
  { centers: [-5.5, 0, 5.5], width: 3.1, height: 1.5 },
  { centers: [-6.4, -3.2, 0, 3.2, 6.4], width: 2.15, height: 1.25 },
  { centers: [-5.2, 5.2], width: 4.6, height: 1.8 },
  { centers: [0], width: 5.5, height: 1.85 },
  { centers: [-6.1, -2.05, 2.05, 6.1], width: 2.7, height: 1.55 },
  { centers: [-5.4, .45, 5.8], widths: [2.4, 3.5, 2.4], height: 1.65 }
]);

export const INTERACTION_SPOTS = Object.freeze([
  [2,3], [5,3], [6,4], [9,3], [11,3], [2,5], [5,5],
  [6,5], [9,5], [11,5], [2,4], [4,4], [8,4], [10,4]
].map((spot) => Object.freeze(spot)));

export const MEMENTO_ICONS = Object.freeze(["🪪","☕","📎","✉️","🧸","🪙","🗒️","🧩","🔖","🎟️"]);

function shuffleSpots(levelIndex) {
  const spots = FURNITURE_SPOTS.map((spot) => ({ ...spot }));
  let seed = (levelIndex + 1) * 2654435761 >>> 0;
  for (let index = spots.length - 1; index > 0; index -= 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const swapIndex = seed % (index + 1);
    [spots[index], spots[swapIndex]] = [spots[swapIndex], spots[index]];
  }
  return spots;
}

function getTheme(level) {
  const roomName = `${level.title} ${level.room}`.toLowerCase();
  return ROOM_THEMES.find((theme) => theme.match.test(roomName)) || {
    equipment: ["🪑", "🖥️"],
    palette: 0,
    windows: 0,
    walls: 0
  };
}

function getArtifactStyle(keepsake) {
  const name = keepsake.toLowerCase();
  return ARTIFACT_STYLES.find((artifact) => artifact.match.test(name))?.style || "relic";
}

export function getRoomDesign(level, levelIndex) {
  const theme = getTheme(level);
  const selectedSpots = shuffleSpots(levelIndex).slice(0, level.room === "EMPTY FLOOR" ? 3 : 5 + levelIndex % 4);
  const furniture = selectedSpots.map((spot, index) => Object.freeze({
    ...spot,
    icon: index < theme.equipment.length
      ? theme.equipment[index]
      : GENERAL_EQUIPMENT[(index + levelIndex) % GENERAL_EQUIPMENT.length]
  }));
  return {
    furniture,
    paletteIndex: (levelIndex * 5 + theme.palette) % 15,
    windowStyle: (levelIndex * 3 + theme.windows) % WINDOW_STYLES.length,
    wallStyle: (levelIndex * 5 + theme.walls) % 6,
    artifactStyle: getArtifactStyle(level.keepsake),
    windows: WINDOW_STYLES[(levelIndex * 3 + theme.windows) % WINDOW_STYLES.length]
  };
}
