import { loadCatalog, loadCoreContent } from "./services/content-service.js";
import { createSearchIndex } from "./services/search-service.js";
import { createStorageService } from "./services/storage-service.js";
import { downloadProgress, readProgressFile } from "./services/import-export-service.js";
import { createStore } from "./state/store.js";
import { createSelectors } from "./state/selectors.js";
import { effectiveTaskState, clampCapture } from "./services/progress-service.js";
import { startRouter, navigate } from "./router.js";
import { renderHeader } from "./components/app-header.js";
import { renderNavigation } from "./components/navigation-tabs.js";
import { ensureProgressPanel, renderProgressPanel } from "./components/progress-card.js";
import { patchTaskCard } from "./components/task-card.js";
import { createDialogService } from "./components/modal-dialog.js";
import { createToastService } from "./components/toast-message.js";
import { debounce } from "./utils/debounce.js";
import { el, clear } from "./utils/dom.js";

const viewLoaders = {
  dashboard: () => import("./views/dashboard-view.js"),
  guide: () => import("./views/guide-view.js"),
  steps: () => import("./views/steps-view.js"),
  missables: () => import("./views/missables-view.js"),
  route: () => import("./views/route-view.js"),
  museum: () => import("./views/museum-view.js"),
  collections: () => import("./views/collections-view.js"),
  blitzball: () => import("./views/blitzball-view.js"),
  arena: () => import("./views/arena-view.js"),
  postgame: () => import("./views/postgame-view.js"),
  record: () => import("./views/record-view.js"),
  sources: () => import("./views/sources-view.js"),
};

const main = document.querySelector("#app-main");
const header = document.querySelector("#app-header");
const navigation = document.querySelector("#app-navigation");
const status = document.querySelector("#app-status");
const updateBanner = document.querySelector("#update-banner");
const dialog = createDialogService(document.querySelector("#app-dialog"));
const toast = createToastService(document.querySelector("#toast-region"));
let content;
let store;
let selectors;
let storage;
let search;
let route = "dashboard";
let currentView;
let renderToken = 0;
let waitingWorker;
let applyingUpdate = false;
let storageWarningShown = false;

try {
  content = await loadCoreContent();
  assertCoreContent(content);
  storage = createStorageService(content, { onWriteError: warnStorageUnavailable });
  store = createStore(storage.load());
  applyTheme(store.getState().preferences.theme);
  selectors = createSelectors(content, store);
  search = createSearchIndex(content.tasks);
  content.dependents = dependencyIndex(content.tasks);
  const panel = ensureProgressPanel(header);
  renderHeader(header, content, store.getState());
  renderProgressPanel(panel, selectors.globalProgress());
  bindEvents();
  store.subscribe(onStoreChange);
  startRouter(async (nextRoute) => {
    route = nextRoute;
    renderNavigation(navigation, route);
    if (store.getState().lastRoute !== route) {
      store.update(
        (progress) => ({ ...progress, lastRoute: route, updatedAt: new Date().toISOString() }),
        "navigation-memory",
      );
    }
    await renderCurrent();
  }, store.getState().lastRoute);
  registerServiceWorker();
  updateOnlineState();
} catch (error) {
  showFatal(error);
}

function context() {
  return { content, store, selectors, search, loadCatalog, rerender: renderCurrent, toast, dialog };
}

async function renderCurrent() {
  const token = ++renderToken;
  status.textContent = "Cargando sección";
  try {
    currentView = await viewLoaders[route]();
    const node = await currentView.render(context());
    if (token !== renderToken) return;
    const focus = describeFocus();
    clear(main, node);
    restoreFocus(focus);
    status.textContent = `Sección ${route} cargada`;
    document.title = `${navigation.querySelector("[aria-current=page]")?.textContent || "Senda de Spira"} · Chosky`;
  } catch (error) {
    clear(
      main,
      el(
        "section",
        { class: "workspace" },
        el("div", { class: "empty-state" }, [
          el("h2", { text: "No se pudo abrir esta sección" }),
          el("p", { text: error instanceof Error ? error.message : "Error desconocido" }),
          el("button", { "data-action": "retry", text: "Reintentar" }),
        ]),
      ),
    );
  }
}

function bindEvents() {
  main.addEventListener("click", handleClick);
  main.addEventListener("change", handleChange);
  main.addEventListener("input", handleInput);
  header.addEventListener("change", handleChange);
  updateBanner.addEventListener("click", handleClick);
  addEventListener("online", updateOnlineState);
  addEventListener("offline", updateOnlineState);
  addEventListener("pagehide", saveImmediately);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveImmediately();
  });
  globalThis.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
    if (store.getState().preferences.theme === "system") applyTheme("system");
  });
}

function saveImmediately() {
  storage.saveNow(store.getState());
}

async function handleClick(event) {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  const card = target.closest("[data-task-id]");
  const id = target.dataset.taskId || card?.dataset.taskId;
  if (action === "navigate") navigate(target.dataset.route);
  if (action === "resume-task") {
    const task = content.taskById.get(target.dataset.taskId);
    if (task) {
      store.update(
        (progress) => ({
          ...progress,
          filters: {
            ...progress.filters,
            query: task.title,
            category: "Todas",
            state: "all",
            warningsOnly: false,
            favoritesOnly: false,
          },
          updatedAt: new Date().toISOString(),
        }),
        "navigation-memory",
      );
      navigate("route");
    }
  }
  if (action === "retry") renderCurrent();
  if (action === "task-toggle" && id) await toggleTask(id);
  if (action === "task-postpone" && id) updateTask(id, "postponed");
  if (action === "task-details") toggleDetails(target);
  if (action === "warnings-filter") updateFilters({ warningsOnly: target.getAttribute("aria-pressed") !== "true" });
  if (action === "favorites-filter") updateFilters({ favoritesOnly: target.getAttribute("aria-pressed") !== "true" });
  if (action === "favorite" && id) updateFavorite(id);
  if (action === "load-more") {
    currentView?.loadMore?.();
    renderCurrent();
  }
  if (action === "phase-goto") {
    currentView?.gotoPhase?.(Number(target.dataset.phase));
    renderCurrent();
  }
  if (action === "missable-filter") {
    currentView?.setFilter?.(target.dataset.value);
    renderCurrent();
  }
  if (action === "capture") updateCapture(target.dataset.fiend, Number(target.dataset.count));
  if (action === "certify") updateTask(id, store.getState().statuses[id] === "done" ? "available" : "done");
  if (action === "undo") undo();
  if (action === "export") exportBackup();
  if (action === "import") {
    const input = main.querySelector("#progress-file");
    if (input instanceof globalThis.HTMLElement) input.click();
  }
  if (action === "reset") await resetAll();
  if (action === "apply-update" && waitingWorker) {
    applyingUpdate = true;
    target.disabled = true;
    target.textContent = "Actualizando…";
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
  }
}

function handleChange(event) {
  const target = event.target;
  if (target.dataset.action === "chapter-change") changeChapter(Number(target.value));
  if (target.dataset.action === "theme-change") changeTheme(target.value);
  if (target.dataset.action === "task-state") {
    const id = target.closest("[data-task-id]")?.dataset.taskId;
    if (id) updateTask(id, target.value);
  }
  if (target.dataset.filter) {
    if (target.dataset.filter === "query") updateSearch.cancel();
    updateFilters({ [target.dataset.filter]: target.value });
  }
  if (target.dataset.action === "import-file") importBackup(target.files?.[0], target);
}

const updateSearch = debounce((value) => updateFilters({ query: value }), 160);
function handleInput(event) {
  const target = event.target;
  if (target.dataset.filter === "query") updateSearch(target.value);
  if (target.dataset.note) updateNote(target.dataset.note, target.value);
}

async function toggleTask(id) {
  const task = content.taskById.get(id);
  if (!task) return;
  const state = selectors.taskState(task);
  updateTask(id, state === "done" ? "available" : "done");
}

async function updateTask(id, state) {
  const task = content.taskById.get(id);
  if (!task) return;
  if (state === "missed") {
    const accepted = await dialog.confirm({
      heading: "Marcar como perdido",
      message: `¿Registrar “${task.title}” como perdido en esta partida?`,
      confirmLabel: "Marcar perdido",
      danger: true,
    });
    if (!accepted) {
      // El desplegable ya muestra «Perdido»: se repinta para devolverlo a su estado real.
      renderCurrent();
      return;
    }
  }
  const previous = selectors.taskState(task);
  const now = new Date().toISOString();
  store.update(
    (progress) => ({
      ...progress,
      statuses: { ...progress.statuses, [id]: state },
      history: [{ id, title: task.title, state, previous, at: now }, ...progress.history].slice(0, 80),
      updatedAt: now,
    }),
    `task:${id}`,
  );
}

function updateCapture(name, count) {
  if (!content.fiends.includes(name)) return;
  const current = store.getState().captures[name] || 0;
  const value = clampCapture(count <= current ? count - 1 : count);
  store.update(
    (progress) => ({
      ...progress,
      captures: { ...progress.captures, [name]: value },
      updatedAt: new Date().toISOString(),
    }),
    "capture",
  );
}

async function changeChapter(chapter) {
  const progress = store.getState();
  if (!Number.isInteger(chapter) || !content.chapters.some((item) => item.n === chapter)) return;
  if (chapter > progress.chapter) {
    const blockers = content.tasks.filter(
      (task) =>
        task.chapter >= progress.chapter &&
        task.chapter < chapter &&
        task.exitRisk &&
        task.exitRisk !== "none" &&
        !["done", "missed"].includes(progress.statuses[task.id]),
    );
    if (blockers.length) {
      // El checklist avisa pero nunca bloquea: la persona decide si avanza.
      const accepted = await dialog.confirm({
        heading: "Quedan decisiones irreversibles abiertas",
        message: `Hay ${blockers.length} acciones irreversibles sin completar ni marcar como perdidas en las zonas que vas a dejar atrás. Revísalas en «Perdibles» o avanza igualmente.`,
        confirmLabel: "Avanzar igualmente",
        cancelLabel: "Quedarme aquí",
      });
      if (!accepted) {
        renderHeader(header, content, store.getState());
        return;
      }
    }
  }
  store.update((current) => ({ ...current, chapter, updatedAt: new Date().toISOString() }), "chapter");
}

function updateFilters(patch) {
  // El buscador emite «input» y después «change» al perder el foco: si nada
  // cambia no se repinta, para no sustituir el botón que se está pulsando.
  const filters = store.getState().filters;
  if (Object.entries(patch).every(([key, value]) => filters[key] === value)) return;
  currentView?.resetPagination?.();
  store.update(
    (progress) => ({ ...progress, filters: { ...progress.filters, ...patch }, updatedAt: new Date().toISOString() }),
    "filters",
  );
}

function updateNote(field, value) {
  if (!["notes", "stats", "gear"].includes(field)) return;
  store.update(
    (progress) => ({ ...progress, [field]: value.slice(0, 12000), updatedAt: new Date().toISOString() }),
    "notes",
  );
}

function toggleDetails(button) {
  const details = document.getElementById(button.getAttribute("aria-controls"));
  if (!details) return;
  const expanded = button.getAttribute("aria-expanded") === "true";
  button.setAttribute("aria-expanded", String(!expanded));
  button.textContent = expanded ? "Abrir ficha de decisión" : "Cerrar ficha";
  details.hidden = expanded;
  const id = button.closest("[data-task-id]")?.dataset.taskId;
  if (!expanded && id) rememberTask(id);
}

function updateFavorite(id) {
  if (!content.taskById.has(id)) return;
  store.update((progress) => {
    const favorites = new Set(progress.favorites);
    if (favorites.has(id)) favorites.delete(id);
    else favorites.add(id);
    return { ...progress, favorites: [...favorites], updatedAt: new Date().toISOString() };
  }, `favorite:${id}`);
}

function rememberTask(id) {
  if (store.getState().lastTaskId === id) return;
  store.update(
    (progress) => ({ ...progress, lastTaskId: id, updatedAt: new Date().toISOString() }),
    "navigation-memory",
  );
}

function changeTheme(theme) {
  if (!["system", "dark", "light"].includes(theme)) return;
  store.update(
    (progress) => ({
      ...progress,
      preferences: { ...progress.preferences, theme },
      updatedAt: new Date().toISOString(),
    }),
    "theme",
  );
}

function applyTheme(preference) {
  const theme =
    preference === "system"
      ? globalThis.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark"
      : preference;
  document.documentElement.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "light" ? "#eef6f7" : "#071827");
}

function undo() {
  const [last, ...history] = store.getState().history;
  if (!last) return;
  store.update(
    (progress) => ({
      ...progress,
      statuses: { ...progress.statuses, [last.id]: last.previous },
      history,
      updatedAt: new Date().toISOString(),
    }),
    `task:${last.id}`,
  );
}

function exportBackup() {
  const snapshot = downloadProgress(store.getState());
  store.replace(snapshot, "backup");
  toast("Copia de seguridad descargada.");
}

async function importBackup(file, input) {
  if (!file) return;
  try {
    const imported = await readProgressFile(file, storage.validate);
    storage.backupBeforeImport(store.getState());
    storage.saveNow(imported);
    store.replace(imported, "import");
    toast("Copia restaurada. Se guardó una copia automática del progreso anterior.");
  } catch (error) {
    toast(error instanceof Error ? error.message : "La copia no es válida.");
  } finally {
    input.value = "";
  }
}

async function resetAll() {
  const accepted = await dialog.confirm({
    heading: "Reiniciar la partida de museo",
    message: "Se borrarán tareas, capturas, notas, estadísticas, equipo e historial de este dispositivo.",
    confirmLabel: "Reiniciar todo",
    danger: true,
  });
  if (!accepted) return;
  storage.reset();
  store.replace(storage.validate({}), "reset");
  toast("El expediente local se ha reiniciado.");
}

function onStoreChange(progress, reason) {
  if (["filters", "notes", "navigation-memory"].includes(reason)) storage.scheduleSave(progress);
  else storage.saveNow(progress);
  if (reason === "navigation-memory") return;
  if (reason === "theme") applyTheme(progress.preferences.theme);
  if (reason !== "notes") {
    renderHeader(header, content, progress);
    renderProgressPanel(document.querySelector("#global-progress"), selectors.globalProgress());
  }
  if (reason === "notes") return;
  if (reason === "backup") {
    // Solo cambia la fecha de la copia: repintar la vista sustituiría el selector
    // de archivo mientras la persona puede estar restaurando una copia.
    const label = main.querySelector("[data-last-backup]");
    if (label) label.textContent = currentView?.lastBackupText?.(progress) ?? label.textContent;
    return;
  }
  if (reason.startsWith("task:") && route === "route") {
    patchAffectedCards(reason.slice(5));
    return;
  }
  if (reason === "filters" && currentView?.refreshResults?.(context(), main)) return;
  renderCurrent();
}

// Conserva el foco del teclado al repintar una vista completa.
const FOCUS_KEYS = ["action", "taskId", "fiend", "count", "value", "phase", "filter", "note", "route"];
function describeFocus() {
  const active = document.activeElement;
  if (!(active instanceof globalThis.HTMLElement) || !main.contains(active)) return null;
  const card = /** @type {HTMLElement | null} */ (active.closest("[data-task-id]"));
  const data = Object.fromEntries(
    FOCUS_KEYS.filter((key) => active.dataset[key]).map((key) => [key, active.dataset[key]]),
  );
  if (!data.taskId && card) data.cardTaskId = card.dataset.taskId;
  if (!Object.keys(data).length && !active.id) return null;
  return { id: active.id, tag: active.tagName, data };
}

function restoreFocus(focus) {
  if (!focus) return;
  let target = focus.id ? document.getElementById(focus.id) : null;
  if (!target) {
    const { cardTaskId, ...data } = focus.data;
    const attributes = Object.entries(data)
      .map(
        ([key, value]) =>
          `[data-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}="${CSS.escape(value)}"]`,
      )
      .join("");
    const scope = cardTaskId ? `[data-task-id="${CSS.escape(cardTaskId)}"] ` : "";
    if (attributes) target = main.querySelector(`${scope}${focus.tag.toLowerCase()}${attributes}`);
  }
  if (target instanceof globalThis.HTMLElement && !target.matches(":disabled")) target.focus({ preventScroll: true });
}

function warnStorageUnavailable() {
  if (storageWarningShown) return;
  storageWarningShown = true;
  toast("No se pudo guardar en este navegador (almacenamiento lleno o bloqueado). Descarga una copia JSON.");
}

function patchAffectedCards(id) {
  for (const affected of [id, ...(content.dependents.get(id) || [])]) {
    const task = content.taskById.get(affected);
    const card = main.querySelector(`[data-task-id="${CSS.escape(affected)}"]`);
    if (task && card) patchTaskCard(card, effectiveTaskState(task, store.getState()));
  }
}

function dependencyIndex(tasks) {
  const map = new Map();
  for (const task of tasks) {
    for (const dependency of task.dependencies) {
      const list = map.get(dependency) || [];
      list.push(task.id);
      map.set(dependency, list);
    }
  }
  return map;
}

function assertCoreContent(value) {
  if (value.tasks.length !== value.metadata.inventory.tasks) throw new Error("El inventario de tareas no coincide.");
  if (new Set(value.tasks.map((task) => task.id)).size !== value.tasks.length)
    throw new Error("Hay identificadores de tarea duplicados.");
}

function updateOnlineState() {
  const banner = document.querySelector("#offline-banner");
  if (banner instanceof globalThis.HTMLElement) banner.hidden = navigator.onLine;
}

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  try {
    const registration = await navigator.serviceWorker.register("./sw.js", { scope: "./" });
    if (registration.waiting && navigator.serviceWorker.controller) showUpdate(registration.waiting);
    registration.addEventListener("updatefound", () => {
      const worker = registration.installing;
      worker?.addEventListener("statechange", () => {
        if (worker.state === "installed" && navigator.serviceWorker.controller) showUpdate(worker);
      });
    });
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (applyingUpdate) location.reload();
    });
  } catch {
    toast("La instalación offline no está disponible en este entorno.");
  }
}

function showUpdate(worker) {
  waitingWorker = worker;
  if (updateBanner instanceof globalThis.HTMLElement) updateBanner.hidden = false;
}

function showFatal(error) {
  clear(
    main,
    el(
      "section",
      { class: "workspace" },
      el("div", { class: "empty-state" }, [
        el("h2", { text: "No se pudo abrir Senda de Spira" }),
        el("p", { text: error instanceof Error ? error.message : "Error desconocido" }),
        el("p", {
          text: "Abre la carpeta desde un servidor estático para permitir la carga segura de los archivos JSON.",
        }),
      ]),
    ),
  );
}
