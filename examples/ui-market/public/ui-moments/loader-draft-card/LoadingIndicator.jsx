const defaults = {
  "size": 72,
  "color": "#434eaa",
  "speed": 1.6
};
const css = ".um-draft-card {\n  display: block;\n  position: relative;\n  width: var(--size);\n  aspect-ratio: 1;\n  color: var(--color);\n}\n@media (prefers-reduced-motion: reduce) {\n  .um-draft-card *, .um-draft-card *::before, .um-draft-card *::after {\n    animation-play-state: paused !important;\n  }\n}\n\n.um-draft-card { width: calc(var(--size) * 1.6); }\n.um-draft-card > * {\n  position: absolute;\n  background: linear-gradient(90deg, color-mix(in srgb, currentColor 18%, transparent) 30%, color-mix(in srgb, currentColor 42%, transparent) 50%, color-mix(in srgb, currentColor 18%, transparent) 70%) 0 0 / 300% 100%;\n  animation: um-draft-shine var(--period) ease-in-out infinite;\n}\n.um-draft-card .avatar { left: 10%; top: 24%; width: 18%; aspect-ratio: 1; border-radius: 50%; }\n.um-draft-card .line { left: 36%; height: 9%; border-radius: 100px; }\n.um-draft-card .line-1 { top: 26%; width: 40%; }\n.um-draft-card .line-2 { top: 46%; width: 54%; left: 10%; animation-delay: calc(var(--period) * .08); }\n.um-draft-card .line-3 { top: 63%; width: 38%; left: 10%; animation-delay: calc(var(--period) * .16); }\n@keyframes um-draft-shine { from { background-position: 100% 0; } to { background-position: 0 0; } }\n";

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
        className="um-draft-card"
        style={{ '--size': size + 'px', '--color': color, '--period': speed + 's' }}
      >
        <span className="avatar" />
        <span className="line line-1" />
        <span className="line line-2" />
        <span className="line line-3" />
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
