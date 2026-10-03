import { el, clear } from "../utils/dom.js";

export function createDialogService(dialog) {
  const title = dialog.querySelector("#dialog-title");
  const content = dialog.querySelector("#dialog-content");
  const actions = dialog.querySelector("#dialog-actions");
  let pending = Promise.resolve();

  function open({ heading, message, confirmLabel, cancelLabel, danger }) {
    title.textContent = heading;
    clear(content, el("p", { text: message }));
    clear(actions, [
      cancelLabel ? el("button", { value: "cancel", text: cancelLabel }) : null,
      el("button", { value: "confirm", class: danger ? "danger" : "primary", text: confirmLabel }),
    ]);
    // Escape o el botón × cierran sin tocar returnValue: hay que limpiar el
    // resultado anterior para que nunca se interprete como una confirmación.
    dialog.returnValue = "";
    dialog.showModal();
    return new Promise((resolve) => {
      dialog.addEventListener("close", () => resolve(dialog.returnValue === "confirm"), { once: true });
    });
  }

  return {
    confirm({ heading, message, confirmLabel = "Confirmar", cancelLabel = "Cancelar", danger = false }) {
      // Encola las peticiones: showModal() lanza si el diálogo ya está abierto.
      const result = pending.then(() => open({ heading, message, confirmLabel, cancelLabel, danger }));
      pending = result.catch(() => false);
      return result;
    },
  };
}
