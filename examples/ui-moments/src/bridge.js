(() => {
  const params = new URLSearchParams(location.search);
  const root = document.documentElement;
  const family = document.currentScript.dataset.family;
  const resourceId = "ui-moments-" + family + "-" + params.get("sample");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const send = (type) => {
    if (parent !== window)
      parent.postMessage(
        { type, resourceId, theme: root.dataset.theme },
        location.origin,
      );
  };
  root.dataset.theme = params.get("theme") === "dark" ? "dark" : "light";
  let inView = true;
  function update() {
    root.dataset.galleryActive = String(
      inView && !document.hidden && !reduced.matches,
    );
    if (root.dataset.galleryActive === "false")
      document.querySelectorAll("video").forEach((video) => video.pause());
  }
  reduced.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  update();

  addEventListener("message", (event) => {
    if (event.origin !== location.origin || event.source !== parent) return;
    const data = event.data;
    if (data?.resourceId && data.resourceId !== resourceId) return;
    if (data?.type === "atlas:preview-config") {
      if (["light", "dark"].includes(data.theme))
        root.dataset.theme = data.theme;
      send("atlas:resource-state");
    } else if (data?.type === "atlas:replay") location.reload();
  });
  // Do not close the Atlas viewer when Escape belongs to a nested popup.
  addEventListener(
    "keydown",
    (event) => {
      if (
        event.key !== "Escape" ||
        event.repeat ||
        event.isComposing ||
        params.has("inline")
      )
        return;
      const overlays =
        'dialog[open],[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"],[popover]:popover-open';
      if (
        [...document.querySelectorAll(overlays)].some(
          (node) =>
            node.getClientRects().length &&
            getComputedStyle(node).visibility !== "hidden",
        )
      )
        return;
      setTimeout(() => {
        if (!event.defaultPrevented) send("atlas:escape");
      }, 0);
    },
    true,
  );
  // Interactions may change the demo, but example links must not navigate the host.
  addEventListener(
    "click",
    (event) => {
      if (event.target.closest?.("a[href]")) event.preventDefault();
    },
    true,
  );
  addEventListener("submit", (event) => event.preventDefault());

  let settled = false;
  function settle(state) {
    if (settled) return;
    settled = true;
    observer.disconnect();
    root.dataset.atlasState = state;
    send("atlas:inline-" + state);
  }
  const selector = family === "fluent" ? "#demo .demo-stage" : "#sample .stage";
  function mounted() {
    if (document.querySelector("#sample > [role=alert]"))
      return settle("error");
    const stage = document.querySelector(selector);
    // Fluent renders the provider before lazy() resolves. Wait for actual content.
    if (
      !stage?.querySelector(":scope > :not(style,script,.card-preview-title)")
    )
      return;
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }).observe(stage);
    update();
    settle("ready");
  }
  const observer = new MutationObserver(mounted);
  observer.observe(root, { childList: true, subtree: true });
  addEventListener("error", () => settle("error"));
  addEventListener("unhandledrejection", () => settle("error"));
})();
