const SVG_NS = "http://www.w3.org/2000/svg";

/** Crea un nodo DOM sin interpretar HTML procedente de datos. */
export function el(tag, attributes = {}, children = []) {
  const node = tag === "svg" ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) setAttribute(node, name, value);
  append(node, children);
  return node;
}

function setAttribute(node, name, value) {
  if (value === undefined || value === null || value === false) return;
  if (name === "class") node.className = value;
  else if (name === "text") node.textContent = String(value);
  else if (name === "dataset") Object.assign(node.dataset, value);
  else if (name.startsWith("on") && typeof value === "function") node.addEventListener(name.slice(2), value);
  else if (name in node && !name.startsWith("aria-") && name !== "role") node[name] = value;
  else node.setAttribute(name, String(value));
}

export function append(parent, children) {
  const list = Array.isArray(children) ? children : [children];
  for (const child of list.flat(Infinity)) {
    if (child === undefined || child === null || child === false) continue;
    parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return parent;
}

export function fragment(children = []) {
  return append(document.createDocumentFragment(), children);
}

export function clear(node, children = []) {
  node.replaceChildren();
  append(node, children);
  return node;
}

export function heading(eyebrow, title, aside = "") {
  return el("header", { class: "section-heading" }, [
    el("div", {}, [el("p", { class: "eyebrow", text: eyebrow }), el("h2", { text: title })]),
    aside ? el("small", { text: aside }) : null,
  ]);
}

export function externalLink(label, url) {
  return el("a", { href: url, target: "_blank", rel: "noopener noreferrer", text: label });
}
