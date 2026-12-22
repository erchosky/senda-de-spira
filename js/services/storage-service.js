import { LEGACY_KEYS, RECOVERY_KEY_PREFIX, STORAGE_KEY } from "../config.js";
import { migrateProgress } from "../state/migrations.js";
import { sanitizeProgress } from "../utils/validation.js";

const SAVE_DELAY = 180;

/**
 * @param {{ tasks: Array<{ id: string }>, fiends: string[] }} content
 * @param {{ onWriteError?: (error: unknown) => void }} [options]
 */
export function createStorageService(content, { onWriteError } = {}) {
  const ids = new Set(content.tasks.map((task) => task.id));
  const fiends = new Set(content.fiends);
  let recoverySequence = 0;
  let pendingState = null;
  let timer;

  // Un guardado diferido nunca debe pisar un guardado inmediato posterior:
  // saveNow cancela cualquier escritura pendiente con un estado más antiguo.
  function cancelPending() {
    clearTimeout(timer);
    pendingState = null;
  }

  function write(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      onWriteError?.(error);
      return false;
    }
  }

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  return {
    load() {
      for (const key of [STORAGE_KEY, ...LEGACY_KEYS]) {
        const text = read(key);
        if (!text) continue;
        try {
          return sanitizeProgress(migrateProgress(JSON.parse(text)), ids, fiends);
        } catch {
          try {
            localStorage.setItem(`${STORAGE_KEY}-corrupt-${Date.now()}`, text.slice(0, 500000));
          } catch {
            // Sin espacio para conservar la copia dañada: se continúa con la siguiente clave.
          }
        }
      }
      return sanitizeProgress(migrateProgress({}), ids, fiends);
    },
    scheduleSave(state) {
      pendingState = state;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const next = pendingState;
        pendingState = null;
        if (next) write(next);
      }, SAVE_DELAY);
    },
    // Al salir solo se escribe lo que estaba a medias. Guardar siempre haría que una pestaña vieja
    // pisara, al cerrarse, el progreso hecho en otra.
    flush() {
      const next = pendingState;
      cancelPending();
      return next ? write(next) : true;
    },
    saveNow(state) {
      cancelPending();
      return write(state);
    },
    backupBeforeImport(state) {
      const key = `${RECOVERY_KEY_PREFIX}-${new Date().toISOString()}-${++recoverySequence}`;
      try {
        localStorage.setItem(key, JSON.stringify(state));
        const oldKeys = Object.keys(localStorage)
          .filter((candidate) => candidate.startsWith(RECOVERY_KEY_PREFIX))
          .sort()
          .reverse()
          .slice(3);
        for (const oldKey of oldKeys) localStorage.removeItem(oldKey);
      } catch {
        return "";
      }
      return key;
    },
    reset() {
      cancelPending();
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Almacenamiento no disponible: no hay nada que borrar.
      }
    },
    validate(raw) {
      return sanitizeProgress(migrateProgress(raw), ids, fiends);
    },
  };
}
