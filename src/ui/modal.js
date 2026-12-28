export function createModal() {
  const backdrop = document.getElementById("modal-backdrop");
  const title = document.getElementById("modal-title");
  const kicker = document.getElementById("modal-kicker");
  const content = document.getElementById("modal-content");
  const actions = document.getElementById("modal-actions");

  function close() {
    backdrop.hidden = true;
    content.replaceChildren();
    actions.replaceChildren();
  }

  function open({ label, heading, body = "", buttons = [] }) {
    kicker.textContent = label;
    title.textContent = heading;
    content.innerHTML = body;
    actions.replaceChildren();
    buttons.forEach(({ text, onClick, secondary = false }) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `modal-action${secondary ? " secondary" : ""}`;
      button.textContent = text;
      button.addEventListener("click", onClick);
      actions.append(button);
    });
    backdrop.hidden = false;
  }

  function activatePrimary() {
    const form = content.querySelector("form");
    if (form) {
      form.requestSubmit();
      return;
    }
    actions.querySelector(".modal-action:not(.secondary)")?.click();
  }

  document.getElementById("modal-close").addEventListener("click", close);
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });

  return { open, close, content, activatePrimary };
}
