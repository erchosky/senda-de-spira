(() => {
  let preference = "system";
  try {
    const saved = JSON.parse(localStorage.getItem("senda-spira-vanilla-v4") || "{}");
    if (["system", "dark", "light"].includes(saved?.preferences?.theme)) preference = saved.preferences.theme;
  } catch {
    preference = "system";
  }
  const theme =
    preference === "system"
      ? globalThis.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark"
      : preference;
  document.documentElement.dataset.theme = theme;
})();
