(() => {
  const root = document.documentElement;
  const form = document.querySelector("#settings");
  const size = form.elements.size;
  const speed = form.elements.speed;
  const color = form.elements.color;
  const indicator = document.querySelector("#demo span");
  let custom = false;

  function paint() {
    if (!custom)
      color.value =
        root.dataset.theme === "dark" ? color.dataset.dark : color.defaultValue;
    indicator.style.setProperty("--size", size.value + "px");
    indicator.style.setProperty("--period", speed.value + "s");
    indicator.style.setProperty("--color", color.value);
    form.querySelector('output[for="size"]').value = size.value + " px";
    form.querySelector('output[for="speed"]').value = speed.value + " s";
  }
  form.addEventListener("input", (event) => {
    if (event.target === color) custom = true;
    paint();
  });
  form.addEventListener("reset", () => {
    custom = false;
    // The browser resets inputs after dispatching reset.
    requestAnimationFrame(paint);
  });
  new MutationObserver(paint).observe(root, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  paint();
  window.atlasUI.ready();
})();
