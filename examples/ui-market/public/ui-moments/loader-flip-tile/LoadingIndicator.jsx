const defaults = {
  "size": 72,
  "color": "#18181b",
  "speed": 1.6
};
const css = ".um-flip-tile {\n  display: block;\n  position: relative;\n  width: var(--size);\n  aspect-ratio: 1;\n  color: var(--color);\n}\n@media (prefers-reduced-motion: reduce) {\n  .um-flip-tile *, .um-flip-tile *::before, .um-flip-tile *::after {\n    animation-play-state: paused !important;\n  }\n}\n\n.um-flip-tile { perspective: calc(var(--size) * 3); }\n.um-flip-tile .tile { position: absolute; inset: 26%; border-radius: 12%; background: currentColor; animation: um-flip var(--period) cubic-bezier(.45,0,.55,1) infinite; }\n@keyframes um-flip {\n  0% { transform: rotateX(0) rotateY(0); }\n  50% { transform: rotateX(-180deg) rotateY(0); }\n  100% { transform: rotateX(-180deg) rotateY(-180deg); }\n}\n";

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
        className="um-flip-tile"
        style={{ '--size': size + 'px', '--color': color, '--period': speed + 's' }}
      >
        <span className="tile" />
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
