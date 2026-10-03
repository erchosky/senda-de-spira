import { calculateProgress, effectiveTaskState } from "../services/progress-service.js";

export function createSelectors(content, store) {
  let revision = -1;
  let cache = {};
  function memo() {
    if (revision !== store.getRevision()) {
      revision = store.getRevision();
      cache = {};
    }
    return cache;
  }
  return {
    globalProgress() {
      const current = memo();
      return (current.global ||= calculateProgress(content.tasks, content.fiends, store.getState()));
    },
    taskState(task) {
      return effectiveTaskState(task, store.getState());
    },
    isFavorite(task) {
      return store.getState().favorites.includes(task.id);
    },
    nextTask() {
      const current = memo();
      if (!current.next) {
        current.next =
          content.tasks.find(
            (task) =>
              task.category !== "Certificación" &&
              ["recommended", "active"].includes(effectiveTaskState(task, store.getState())),
          ) ||
          content.tasks.find(
            (task) =>
              task.category !== "Certificación" &&
              ["available", "verify"].includes(effectiveTaskState(task, store.getState())),
          );
      }
      return current.next;
    },
    categoryProgress(category) {
      const tasks = content.tasks.filter((task) => task.category === category && task.countsForCompletion);
      const done = tasks.filter((task) => store.getState().statuses[task.id] === "done").length;
      return { done, total: tasks.length, percent: tasks.length ? Math.round((done / tasks.length) * 100) : 0 };
    },
  };
}
