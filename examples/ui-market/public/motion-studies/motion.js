const media = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const mix = (from, to, x) => from + (to - from) * x;
const ramp = (x, a = 0, b = 1) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
// paint consumes phase only. Reversing a track never resets its position.
function track(paint, duration = 380, initial = 0) {
  let phase = initial,
    goal = initial,
    prev = 0,
    frame = 0;
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function step(now) {
    const distance = goal - phase;
    const delta = Math.max(0, now - prev) / duration;
    prev = now;
    if (media.matches || Math.abs(distance) <= delta) {
      frame = 0;
      phase = goal;
      paint(phase);
    } else {
      phase += Math.sign(distance) * delta;
      frame = requestAnimationFrame(step);
      paint(phase);
    }
  }
  function seek(t) {
    stop();
    phase = goal = clamp(t);
    paint(phase);
  }
  function to(t) {
    goal = clamp(t);
    if (media.matches || goal === phase) return seek(goal);
    if (!frame) {
      prev = performance.now();
      frame = requestAnimationFrame(step);
    }
  }
  return {
    to,
    seek,
    get phase() {
      return phase;
    },
  };
}
// For free manipulation, use a scalar in logical units with velocity per second.
// Changing the target preserves position AND velocity. Cap integration after tab sleep.
function spring(
  paint,
  initial = 0,
  { strength = 245, drag = 30, tolerance = 0.001 } = {},
) {
  let x = initial,
    goal = initial,
    velocity = 0,
    frame = 0,
    prev = 0;
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function set(val) {
    stop();
    velocity = 0;
    paint((x = goal = val));
  }
  function step(now) {
    let dt = clamp((now - prev) / 1000, 0, 0.07);
    prev = now;
    while (dt > 0) {
      const h = Math.min(dt, 1 / 180);
      velocity += (strength * (goal - x) - drag * velocity) * h;
      x += velocity * h;
      dt -= h;
    }
    if (
      media.matches ||
      (Math.abs(velocity) < tolerance * 9 && Math.abs(goal - x) < tolerance)
    )
      return set(goal);
    frame = requestAnimationFrame(step);
    paint(x);
  }
  function to(val, fling) {
    goal = val;
    if (media.matches) return set(val);
    if (fling !== undefined) velocity = fling;
    if (!frame) {
      prev = performance.now();
      frame = requestAnimationFrame(step);
    }
  }
  return {
    to,
    set,
    get value() {
      return x;
    },
  };
}
// start may reject a press. Caller owns the equivalent keyboard actions.
function grab(el, { start, move, finish, cancel }) {
  let id = null,
    x = 0,
    y = 0,
    t = 0,
    v = 0;
  const events = {
    pointerdown(e) {
      if (id !== null || e.button !== 0 || !e.isPrimary || start?.(e) === false)
        return;
      x = e.clientX;
      y = e.clientY;
      t = e.timeStamp;
      v = 0;
      id = e.pointerId;
      el.setPointerCapture(id);
    },
    pointermove(e) {
      if (id !== e.pointerId) return;
      const dx = e.clientX - x,
        dy = e.clientY - y;
      v = 0.35 * v + (0.65 * dx * 1000) / Math.max(5, e.timeStamp - t);
      x = e.clientX;
      y = e.clientY;
      t = e.timeStamp;
      move?.(e, dx, dy);
    },
    pointerup(e) {
      if (id !== e.pointerId) return;
      id = null;
      finish?.(e, e.timeStamp - t < 90 ? v : 0);
    },
    pointercancel(e) {
      if (id === e.pointerId) {
        id = null;
        cancel?.();
      }
    },
  };
  events.lostpointercapture = events.pointercancel;
  for (const [type, fn] of Object.entries(events))
    el.addEventListener(type, fn);
  return () => {
    for (const [type, fn] of Object.entries(events))
      el.removeEventListener(type, fn);
  };
}
