export function formatDate(value) {
  if (!value) return "Todavía no creada";
  return new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function percent(done, total) {
  return total ? Math.min(100, Math.round((done / total) * 100)) : 0;
}

export function locationText(task) {
  return [task.region, task.zone, task.subzone, task.screen].filter(Boolean).join(" › ");
}

export function normalizeText(value = "") {
  return String(value)
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("es");
}
