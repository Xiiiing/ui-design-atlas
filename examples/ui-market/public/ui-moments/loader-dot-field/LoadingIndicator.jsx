const defaults = {
  "size": 72,
  "color": "#2f6f86",
  "speed": 1.4
};
const css = ".um-dot-field {\n  display: block;\n  position: relative;\n  width: var(--size);\n  aspect-ratio: 1;\n  color: var(--color);\n}\n@media (prefers-reduced-motion: reduce) {\n  .um-dot-field *, .um-dot-field *::before, .um-dot-field *::after {\n    animation-play-state: paused !important;\n  }\n}\n\n.um-dot-field {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 9%;\n  padding: 20%;\n}\n.um-dot-field .cell {\n  border-radius: 50%;\n  background: currentColor;\n  aspect-ratio: 1;\n  animation: um-field-wave var(--period) ease-in-out infinite;\n}\n.um-dot-field .cell-1 { animation-delay: calc(var(--period) * .1); }\n.um-dot-field .cell-2 { animation-delay: calc(var(--period) * .2); }\n.um-dot-field .cell-3 { animation-delay: calc(var(--period) * .3); }\n.um-dot-field .cell-4 { animation-delay: calc(var(--period) * .4); }\n@keyframes um-field-wave { 0%, 60%, 100% { transform: scale(.45); opacity: .35; } 25% { transform: scale(1); opacity: 1; } }\n";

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
        className="um-dot-field"
        style={{ '--size': size + 'px', '--color': color, '--period': speed + 's' }}
      >
        <span className="cell cell-0" />
        <span className="cell cell-1" />
        <span className="cell cell-2" />
        <span className="cell cell-1" />
        <span className="cell cell-2" />
        <span className="cell cell-3" />
        <span className="cell cell-2" />
        <span className="cell cell-3" />
        <span className="cell cell-4" />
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
