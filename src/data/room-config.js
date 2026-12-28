export const ROOM_SIZE = Object.freeze({ columns: 14, rows: 9 });

export const ROOM_FURNITURE = Object.freeze([
  { x: 3, y: 2, icon: "🪑", style: "desk" }, { x: 4, y: 2, icon: "🗄️", style: "cabinet" },
  { x: 7, y: 2, icon: "🪴", style: "plant" }, { x: 8, y: 2, icon: "📚", style: "desk" }, { x: 10, y: 2, icon: "🖨️", style: "machine" },
  { x: 3, y: 6, icon: "🗃️", style: "cabinet" }, { x: 4, y: 6, icon: "🪑", style: "desk" }, { x: 7, y: 6, icon: "🪴", style: "plant" },
  { x: 8, y: 6, icon: "📦", style: "desk" }, { x: 10, y: 6, icon: "🖥️", style: "machine" },
  { x: 6, y: 1, icon: "💡", style: "machine" }, { x: 1, y: 1, icon: "🪴", style: "plant" }, { x: 12, y: 1, icon: "🪴", style: "plant" },
  { x: 1, y: 7, icon: "🪴", style: "plant" }, { x: 12, y: 7, icon: "🪴", style: "plant" }
].map((item) => Object.freeze(item)));

export const INTERACTION_SPOTS = Object.freeze([
  [2,3], [5,3], [6,4], [9,3], [11,3], [2,5], [5,5],
  [6,5], [9,5], [11,5], [2,4], [4,4], [8,4], [10,4]
].map((spot) => Object.freeze(spot)));

export const MEMENTO_ICONS = Object.freeze(["🪪","☕","📎","✉️","🧸","🪙","🗒️","🧩","🔖","🎟️"]);
