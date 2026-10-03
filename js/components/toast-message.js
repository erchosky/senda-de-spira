import { el } from "../utils/dom.js";

export function createToastService(region) {
  return (message) => {
    const toast = el("div", { class: "toast", role: "status", text: message });
    region.append(toast);
    setTimeout(() => toast.remove(), 4200);
  };
}
