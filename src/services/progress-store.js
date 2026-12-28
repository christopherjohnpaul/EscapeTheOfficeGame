const STORAGE_KEY = "afterhours-office-save-v1";

function emptyProgress() {
  return { unlocked: 1, completed: [], keepsakes: [] };
}

function normalizeProgress(value, levelCount) {
  const completed = Array.isArray(value.completed)
    ? [...new Set(value.completed.filter((number) => Number.isInteger(number) && number >= 1 && number <= levelCount))]
    : [];
  const keepsakes = Array.isArray(value.keepsakes)
    ? [...new Set(value.keepsakes.filter((number) => Number.isInteger(number) && number >= 1 && number <= levelCount))]
    : [];
  const unlocked = Number.isInteger(value.unlocked)
    ? Math.max(1, Math.min(levelCount, value.unlocked))
    : 1;
  return { unlocked, completed, keepsakes };
}

export function createProgressStore(levelCount, storageProvider = () => window.localStorage) {
  return {
    load() {
      try {
        const storage = storageProvider();
        const saved = JSON.parse(storage.getItem(STORAGE_KEY) || "{}");
        return normalizeProgress(saved, levelCount);
      } catch (error) {
        console.warn("Could not read saved game progress.", error);
        return emptyProgress();
      }
    },
    save(progress) {
      try {
        const storage = storageProvider();
        storage.setItem(STORAGE_KEY, JSON.stringify(normalizeProgress(progress, levelCount)));
        return true;
      } catch (error) {
        console.warn("Could not save game progress.", error);
        return false;
      }
    }
  };
}
