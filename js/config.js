export const APP_NAME = "Senda de Spira";
export const STORAGE_KEY = "senda-spira-vanilla-v4";
export const RECOVERY_KEY_PREFIX = `${STORAGE_KEY}-pre-import`;
export const LEGACY_KEYS = ["senda-spira-v3", "senda-spira-v2", "senda-spira-v1"];
export const SCHEMA_VERSION = 5;
export const TASK_STATES = [
  "unavailable",
  "available",
  "recommended",
  "active",
  "done",
  "postponed",
  "missed",
  "verify",
  "blocked",
];
export const STATE_LABELS = {
  unavailable: "No disponible",
  available: "Disponible",
  recommended: "Recomendado ahora",
  active: "En curso",
  done: "Completado",
  postponed: "Pospuesto",
  missed: "Perdido",
  verify: "Requiere comprobación",
  blocked: "Bloqueado",
};
export const ROUTES = [
  ["dashboard", "Centro de mando"],
  ["guide", "Guíame"],
  ["steps", "Paso a paso"],
  ["missables", "Perdibles"],
  ["route", "Ruta completa"],
  ["museum", "Museo"],
  ["collections", "Colecciones"],
  ["blitzball", "Blitzball"],
  ["arena", "Monster Arena"],
  ["postgame", "Postgame"],
  ["record", "Registro"],
  ["sources", "Fuentes y copias"],
];
export const DEFAULT_ROUTE = "dashboard";
