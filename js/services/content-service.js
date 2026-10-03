const ROOT = new URL("../../data/", import.meta.url);

async function json(relative) {
  const response = await fetch(new URL(relative, ROOT));
  if (!response.ok) throw new Error(`No se pudo cargar ${relative} (${response.status}).`);
  return response.json();
}

export async function loadCoreContent() {
  const manifest = await json("data-manifest.json");
  const [metadata, chapters, museum, monsters, sources, ...taskGroups] = await Promise.all([
    json("metadata.json"),
    json("chapters.json"),
    json("museum.json"),
    json("monster-zones.json"),
    json("sources.json"),
    ...manifest.taskFiles.map(json),
  ]);
  const tasks = taskGroups.flat();
  const fiends = Object.values(monsters).flat();
  return {
    manifest,
    metadata,
    chapters,
    museum,
    monsterZones: monsters,
    fiends,
    sources,
    tasks,
    taskById: new Map(tasks.map((task) => [task.id, task])),
    categories: ["Todas", ...new Set(tasks.map((task) => task.category).sort())],
  };
}

export async function loadCatalog(name) {
  return json(`${name}.json`);
}
