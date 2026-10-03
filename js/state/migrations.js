import { SCHEMA_VERSION } from "../config.js";

export function blankProgress() {
  return {
    schemaVersion: SCHEMA_VERSION,
    statuses: {},
    captures: {},
    favorites: [],
    chapter: 1,
    notes: "",
    stats: "",
    gear: "",
    postponedNotes: {},
    filters: { query: "", category: "Todas", state: "all", warningsOnly: false, favoritesOnly: false },
    preferences: { spoilerLevel: 0, compact: false, theme: "system" },
    lastRoute: "dashboard",
    lastTaskId: "",
    history: [],
    lastBackup: "",
    updatedAt: "",
  };
}

export function migrateProgress(raw) {
  if (!raw || typeof raw !== "object") return blankProgress();
  const source = { ...raw };
  source.statuses = source.statuses || source.status || {};
  source.schemaVersion = Number(source.schemaVersion || source.version || 1);
  if (source.statuses["dark-ixion"] === "done") source.statuses["dark-ixion-2"] = "done";
  if (source.statuses["dark-magus"] === "done") {
    for (const id of ["dark-magus-cindy", "dark-magus-sandy", "dark-magus-mindy"]) source.statuses[id] = "done";
  }
  for (const [id, state] of Object.entries(source.statuses)) {
    if (state === "pending") source.statuses[id] = "available";
  }
  source.favorites = Array.isArray(source.favorites) ? source.favorites : [];
  source.filters = { ...blankProgress().filters, ...(source.filters || {}) };
  source.preferences = { ...blankProgress().preferences, ...(source.preferences || {}) };
  return { ...blankProgress(), ...source, schemaVersion: SCHEMA_VERSION };
}
