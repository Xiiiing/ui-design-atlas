// @ts-check
import { all, element } from "./dom.js";

/** @param {number} index @param {number} current @param {number} total */
export function phonePosition(index, current, total) {
  const offset = (index - current + total) % total;
  if (offset === 0) return "current";
  if (offset === 1) return "next";
  if (offset === total - 1) return "previous";
  if (total >= 5 && offset === 2) return "next-edge";
  if (total >= 5 && offset === total - 2) return "previous-edge";
  return "behind";
}

/** @param {HTMLElement} carousel @param {MediaQueryList} canAnimate @param {AbortSignal} signal @param {unknown} origin */
export function mountHomeCarousel(carousel, canAnimate, signal, origin) {
  const stage = element("#home-hero-screens", carousel);
  const slides = [...all("a[data-hero-slide]", stage)];
  const rotation = element("button[data-hero-rotation]", carousel);
  const caption = element("[data-hero-caption]", carousel);
  const caseTitle = element("[data-hero-case]", carousel);
  const announcement = element(".home-hero-caption", carousel);
  const pageButtons = [...all("button[data-hero-index]", carousel)];
  const restored = slides.findIndex((slide) => slide.dataset.workflowLink === origin);
  let current = restored >= 0 ? restored : Math.min(1, slides.length - 1);
  let playing = canAnimate.matches && restored < 0 && slides.length > 1;
  let startedWithMotion = canAnimate.matches;
  let hovered = false;
  let inView = true;
  let timer = 0;

  function show() {
    slides.forEach((slide, index) => {
      const selected = index === current;
      slide.dataset.position = phonePosition(index, current, slides.length);
      slide.tabIndex = selected ? 0 : -1;
      pageButtons[index].setAttribute("aria-current", String(selected));
      if (selected) slide.removeAttribute("aria-hidden");
      else slide.setAttribute("aria-hidden", "true");
    });
    caption.textContent = slides[current].dataset.caption || "";
    caseTitle.textContent = slides[current].dataset.caseTitle || "";
  }

  function schedule() {
    clearTimeout(timer);
    if (!playing || hovered || !inView || document.hidden) return;
    timer = window.setTimeout(() => {
      select(current + 1);
      schedule();
    }, 6500);
  }

  /** @param {boolean} value */
  function setPlaying(value) {
    playing = value;
    startedWithMotion = canAnimate.matches;
    rotation.dataset.playing = String(value);
    rotation.setAttribute("aria-label", (value ? rotation.dataset.pauseLabel : rotation.dataset.playLabel) || "");
    announcement.setAttribute("aria-live", value ? "off" : "polite");
    schedule();
  }

  /** @param {number} index */
  function select(index) {
    const moveFocus = document.activeElement === slides[current];
    current = (index + slides.length) % slides.length;
    show();
    if (moveFocus) slides[current].focus({ preventScroll: true });
  }

  /** @param {number} index */
  function choose(index) {
    setPlaying(false);
    select(index);
  }

  show();
  setPlaying(playing);
  if (slides.length < 2) return;

  // A small sliver of the carousel may remain behind the fixed navigation.
  const visibilityThreshold = 0.15;
  const observer = new IntersectionObserver(([entry]) => {
    const visible = entry.intersectionRatio >= visibilityThreshold;
    if (visible === inView) return;
    inView = visible;
    schedule();
  }, { threshold: visibilityThreshold });
  observer.observe(carousel);
  signal.addEventListener("abort", () => {
    observer.disconnect();
    clearTimeout(timer);
  }, { once: true });
  document.addEventListener("visibilitychange", schedule, { signal });
  canAnimate.addEventListener("change", () => {
    if (startedWithMotion && !canAnimate.matches) setPlaying(false);
  }, { signal });

  rotation.addEventListener("click", () => setPlaying(!playing));
  for (const button of all("button[data-hero-step]", carousel))
    button.addEventListener("click", () => choose(current + Number(button.dataset.heroStep)));
  for (const button of pageButtons)
    button.addEventListener("click", () => choose(Number(button.dataset.heroIndex)));
  carousel.addEventListener("focusin", (event) => {
    if (event.target instanceof HTMLElement && event.target.matches(":focus-visible"))
      setPlaying(false);
  });
  carousel.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hovered = true;
    schedule();
  });
  carousel.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse") return;
    hovered = false;
    schedule();
  });
  carousel.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    choose(current + (event.key === "ArrowRight" ? 1 : -1));
  });

  /** @type {{pointer:number; x:number; y:number}|null} */
  let gesture = null;
  let dragged = false;
  stage.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    gesture = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
    setPlaying(false);
  });
  stage.addEventListener("pointermove", (event) => {
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const distance = event.clientX - gesture.x;
    if (!dragged && Math.abs(distance) < Math.max(9, Math.abs(event.clientY - gesture.y))) return;
    if (!dragged) {
      dragged = true;
      stage.setPointerCapture(event.pointerId);
      stage.classList.add("is-dragging");
    }
    stage.style.setProperty("--phone-drag", `${Math.max(-112, Math.min(112, distance))}px`);
  });
  /** @param {PointerEvent} event */
  function endDrag(event) {
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const distance = event.clientX - gesture.x;
    gesture = null;
    stage.classList.remove("is-dragging");
    stage.style.removeProperty("--phone-drag");
    if (event.type === "pointerup" && dragged && Math.abs(distance) > 38)
      choose(current + (distance < 0 ? 1 : -1));
  }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  stage.addEventListener("lostpointercapture", (event) => {
    if (event.target === stage) endDrag(event);
  });
  stage.addEventListener("pointerleave", (event) => {
    if (!stage.hasPointerCapture(event.pointerId)) endDrag(event);
  });
  stage.addEventListener("click", (event) => {
    if (dragged && event.detail) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const target = event.target;
    if (!(target instanceof Element) || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const index = slides.findIndex((slide) => slide.contains(target));
    if (index < 0 || index === current) return;
    event.preventDefault();
    event.stopPropagation();
    choose(index);
    slides[current].focus({ preventScroll: true });
  }, true);
}
