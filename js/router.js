import { DEFAULT_ROUTE, ROUTES } from "./config.js";

const validRoutes = new Set(ROUTES.map(([id]) => id));
export function currentRoute() {
  const route = location.hash.replace(/^#\/?/, "").split("?")[0];
  return validRoutes.has(route) ? route : DEFAULT_ROUTE;
}
export function navigate(route) {
  location.hash = `#/${validRoutes.has(route) ? route : DEFAULT_ROUTE}`;
}
export function startRouter(callback, initialRoute = DEFAULT_ROUTE) {
  const handler = () => callback(currentRoute());
  addEventListener("hashchange", handler);
  if (!location.hash)
    history.replaceState(null, "", `#/${validRoutes.has(initialRoute) ? initialRoute : DEFAULT_ROUTE}`);
  handler();
  return () => removeEventListener("hashchange", handler);
}
