import { normalizeText } from "../utils/formatting.js";

export function createSearchIndex(tasks) {
  const rows = tasks.map((task) => ({
    task,
    haystack: normalizeText(
      [
        task.title,
        task.detail,
        task.category,
        task.phase,
        task.region,
        task.zone,
        task.subzone,
        task.screen,
        ...(task.tags || []),
      ].join(" "),
    ),
  }));
  return {
    search(query) {
      const terms = normalizeText(query).split(/\s+/).filter(Boolean);
      if (!terms.length) return tasks;
      return rows.filter((row) => terms.every((term) => row.haystack.includes(term))).map((row) => row.task);
    },
  };
}
