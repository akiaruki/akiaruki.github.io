/* Aki Studio landing page: the Look picker. The pictures were rendered with the app's own Look engine;
   each one is decoded off screen before the picture, label and selection change together. */
(() => {
  "use strict";
  const finder = document.querySelector("#finder");
  const image = document.querySelector("#look-result");
  const label = document.querySelector("#look-name");
  const status = document.querySelector("#look-status");
  const buttons = [...document.querySelectorAll("[data-look]")];
  if (!finder || !image || !label || !buttons.length) return;
  const decoded = new Map();
  let request = 0;
  const load = (slug) => {
    if (!decoded.has(slug)) {
      const img = new Image();
      img.src = `assets/look-v3-${slug}.webp`;
      decoded.set(slug, img.decode().then(() => img).catch((error) => { decoded.delete(slug); throw error; }));
    }
    return decoded.get(slug);
  };
  const select = async (button) => {
    const mine = ++request;
    const name = button.dataset.name;
    finder.setAttribute("aria-busy", "true");
    try {
      const img = await load(button.dataset.look);
      if (mine !== request) return;
      image.src = img.src;
      image.alt = button.dataset.look === "original"
        ? "Yellow flower photograph before a Look"
        : `Yellow flower photograph with the ${name} Look`;
      label.textContent = name;
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      if (status) status.textContent = "";
    } catch {
      if (mine === request && status) status.textContent = `${name} could not load. Select it again to retry.`;
    } finally {
      if (mine === request) finder.setAttribute("aria-busy", "false");
    }
  };
  buttons.forEach((button) => button.addEventListener("click", () => select(button)));
})();
