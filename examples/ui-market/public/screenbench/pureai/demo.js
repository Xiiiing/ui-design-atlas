const page = document.body.dataset.page;
const resourceId = "screenbench-pureai-" + page;
const embedded =
  parent !== window && new URLSearchParams(location.search).has("embed");

if (embedded) {
  parent.postMessage(
    {
      type: "atlas:preview-state",
      caseId: "screenbench-pureai",
      page,
    },
    location.origin,
  );

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (
      !link ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const query = new URLSearchParams(location.search);
    location.replace(link.href + "?" + query);
    event.preventDefault();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !event.defaultPrevented)
      parent.postMessage({ type: "atlas:escape", resourceId }, location.origin);
  });
}

const composer = document.querySelector("#demo-composer");
composer?.addEventListener("submit", (event) => {
  event.preventDefault();
  const message = new FormData(composer).get("message").trim();
  if (!message) return;
  const bubble = document.createElement("p");
  bubble.className = "user-msg";
  bubble.textContent = message;
  document.querySelector("#demo-messages").append(bubble);
  composer.reset();
  bubble.scrollIntoView({ block: "center" });
});

const thinking = document.querySelector("#aiThink");
const steps = [
  "Thinking · 2.4s",
  "Reading tokens…",
  "Composing WeatherCard…",
  "Verifying build…",
];
let currentStep = 0;
thinking?.addEventListener("click", () => {
  currentStep = (currentStep + 1) % steps.length;
  thinking.querySelector("#aiThinkTx").textContent = steps[currentStep];
});

for (const button of document.querySelectorAll("[data-result]")) {
  button.addEventListener("click", () => {
    document.querySelector("#demo-result").textContent = button.dataset.result;
  });
}
