const levelModules = import.meta.glob("../levels/level-*.js", {
  eager: true,
  import: "default"
});

export const LEVELS = Object.entries(levelModules)
  .map(([, level]) => level)
  .sort((a, b) => a.id - b.id)
  .map((level, index) => {
    const isValid = level.id === index + 1 &&
      level.title && level.room && level.difficulty && level.brief &&
      (level.type === "key" || (level.type === "code" && /^\d+$/.test(level.answer))) &&
      level.keepsake && Array.isArray(level.clues) && level.clues.length > 0;
    if (!isValid) {
      throw new Error(`Invalid level configuration at position ${index + 1}. Check its id and required fields.`);
    }
    return Object.freeze({ ...level, clues: Object.freeze([...level.clues]) });
  });

if (LEVELS.length === 0) {
  throw new Error("No levels found. Add a src/levels/level-01.js module.");
}
