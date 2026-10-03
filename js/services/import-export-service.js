export function downloadProgress(progress) {
  const snapshot = { ...progress, lastBackup: new Date().toISOString(), updatedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "partida-museo-chosky-vanilla.json";
  document.body.append(anchor);
  anchor.click();
  setTimeout(() => {
    anchor.remove();
    URL.revokeObjectURL(url);
  }, 1000);
  return snapshot;
}

export async function readProgressFile(file, validate) {
  // No se confía en file.type: iOS, Android y algunos escritorios informan
  // "", "text/plain" u "application/octet-stream" para archivos .json válidos.
  if (!file || file.size > 2_000_000) throw new Error("El archivo no es una copia JSON válida.");
  try {
    return validate(JSON.parse(await file.text()));
  } catch {
    throw new Error("El archivo no es una copia JSON válida.");
  }
}
