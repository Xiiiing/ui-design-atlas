const defaults = {
  "size": 72,
  "color": "#434eaa",
  "speed": 1.6
};
const css = ".um-tide-ring {\n  display: block;\n  position: relative;\n  width: var(--size);\n  aspect-ratio: 1;\n  color: var(--color);\n}\n@media (prefers-reduced-motion: reduce) {\n  .um-tide-ring *, .um-tide-ring *::before, .um-tide-ring *::after {\n    animation-play-state: paused !important;\n  }\n}\n\n@property --um-sweep { syntax: '<percentage>'; inherits: false; initial-value: 10%; }\n.um-tide-ring .track, .um-tide-ring .arc {\n  position: absolute;\n  inset: 12%;\n  border-radius: 50%;\n  border: calc(var(--size) * .08) solid currentColor;\n}\n.um-tide-ring .track { opacity: .16; }\n.um-tide-ring .arc {\n  -webkit-mask: conic-gradient(#000 var(--um-sweep), transparent 0);\n  mask: conic-gradient(#000 var(--um-sweep), transparent 0);\n  animation: um-tide-sweep var(--period) cubic-bezier(.55,.1,.35,.95) infinite, um-tide-turn calc(var(--period) * 1.5) linear infinite;\n}\n@keyframes um-tide-sweep { 0%, 100% { --um-sweep: 8%; } 50% { --um-sweep: 72%; } }\n@keyframes um-tide-turn { to { transform: rotate(1turn); } }\n";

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
        className="um-tide-ring"
        style={{ '--size': size + 'px', '--color': color, '--period': speed + 's' }}
      >
        <span className="track" />
        <span className="arc" />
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
