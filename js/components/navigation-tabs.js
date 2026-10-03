import { ROUTES } from "../config.js";
import { el, clear } from "../utils/dom.js";

export function renderNavigation(container, route) {
  clear(
    container,
    ROUTES.map(([id, label]) =>
      el("a", { href: `#/${id}`, text: label, "aria-current": route === id ? "page" : null }),
    ),
  );
}
