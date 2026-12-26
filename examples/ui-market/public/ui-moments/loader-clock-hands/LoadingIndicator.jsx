const defaults = {
  "size": 72,
  "color": "#2f6f86",
  "speed": 2
};
const css = ".um-clock-hands {\n  display: block;\n  position: relative;\n  width: var(--size);\n  aspect-ratio: 1;\n  color: var(--color);\n}\n@media (prefers-reduced-motion: reduce) {\n  .um-clock-hands *, .um-clock-hands *::before, .um-clock-hands *::after {\n    animation-play-state: paused !important;\n  }\n}\n\n.um-clock-hands .face { position: absolute; inset: 14%; border-radius: 50%; border: calc(var(--size) * .045) solid currentColor; opacity: .3; }\n.um-clock-hands .tick { position: absolute; left: 48.5%; top: 20%; width: 3%; height: 8%; border-radius: 100px; background: currentColor; transform-origin: 50% 375%; transform: rotate(var(--r)); animation: um-clock-tick calc(var(--period) * 4) steps(1) var(--d) infinite; opacity: .3; }\n.um-clock-hands .tick-1 { --r: 0deg; --d: 0s; }\n.um-clock-hands .tick-2 { --r: 90deg; --d: calc(var(--period) * -3); }\n.um-clock-hands .tick-3 { --r: 180deg; --d: calc(var(--period) * -2); }\n.um-clock-hands .tick-4 { --r: 270deg; --d: calc(var(--period) * -1); }\n.um-clock-hands .hand { position: absolute; left: 48%; bottom: 50%; width: 4%; border-radius: 100px; background: currentColor; transform-origin: 50% 100%; }\n.um-clock-hands .hand-minute { height: 30%; animation: um-clock-spin var(--period) linear infinite; }\n.um-clock-hands .hand-hour { height: 20%; opacity: .7; animation: um-clock-spin calc(var(--period) * 4) steps(4) infinite; }\n.um-clock-hands .pin { position: absolute; inset: 46%; border-radius: 50%; background: currentColor; }\n@keyframes um-clock-spin { to { transform: rotate(1turn); } }\n@keyframes um-clock-tick { 0% { opacity: 1; } 25%, 100% { opacity: .3; } }\n";

export default function LoadingIndicator({
  size = defaults.size,
  color = defaults.color,
  speed = defaults.speed,
} = {}) {
  return (
    <div role="status" aria-label="Loading">
      <style>{css}</style>
      <span
        aria-hidden="true"
        className="um-clock-hands"
        style={{ '--size': size + 'px', '--color': color, '--period': speed + 's' }}
      >
        <span className="face" />
        <span className="tick tick-1" />
        <span className="tick tick-2" />
        <span className="tick tick-3" />
        <span className="tick tick-4" />
        <span className="hand hand-hour" />
        <span className="hand hand-minute" />
        <span className="pin" />
      </span>
    </div>
  );
}

/*
Source and license: Original by UI Moments · MIT

MIT License

Copyright (c) 2026 guanmo-ai

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
