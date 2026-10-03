export function clampCapture(value) {
  return Math.max(0, Math.min(10, Number.isFinite(value) ? Math.trunc(value) : 0));
}

export function dependenciesMet(task, statuses) {
  return !(task.dependencies || task.dependsOn || []).some((id) => statuses[id] !== "done");
}

export function effectiveTaskState(task, progress) {
  const explicit = progress.statuses[task.id];
  if (["done", "active", "postponed", "missed", "verify"].includes(explicit)) return explicit;
  if (!dependenciesMet(task, progress.statuses)) return "blocked";
  if (progress.chapter < (task.availabilityChapter || task.chapter || 17)) return "unavailable";
  if (progress.chapter === (task.recommendedChapter || task.chapter || 17)) return "recommended";
  return "available";
}

export function calculateProgress(tasks, fiends, progress) {
  const counted = tasks.filter((task) => task.countsForCompletion);
  const completedTasks = counted.filter((task) => progress.statuses[task.id] === "done").length;
  const captured = fiends.reduce((total, name) => total + clampCapture(progress.captures[name] || 0), 0);
  const totalUnits = counted.length + fiends.length * 10;
  const totalDone = completedTasks + captured;
  return {
    completedTasks,
    countedTasks: counted.length,
    captured,
    captureUnits: fiends.length * 10,
    totalUnits,
    totalDone,
    percent: totalUnits ? Math.min(100, Math.round((totalDone / totalUnits) * 100)) : 0,
  };
}
