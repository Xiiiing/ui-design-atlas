const defaults = {
  "size": 86,
  "color": "#a44333",
  "speed": 2.4
};
const css = ".um-paper-fold {\n  display: block;\n  position: relative;\n  width: var(--size);\n  aspect-ratio: 1;\n  color: var(--color);\n}\n@media (prefers-reduced-motion: reduce) {\n  .um-paper-fold *, .um-paper-fold *::before, .um-paper-fold *::after {\n    animation-play-state: paused !important;\n  }\n}\n\n.um-paper-fold {\n  display: grid;\n  place-items: center;\n  perspective: calc(var(--size) * 1.7);\n  transform-style: preserve-3d;\n}\n.um-paper-fold .leaf {\n  grid-area: 1 / 1;\n  width: 55%;\n  height: 65%;\n  border: 1px solid currentColor;\n  border-radius: 8% 18% 16% 9%;\n  background: color-mix(in srgb, currentColor var(--ink), transparent);\n  box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 16%, transparent);\n  transform-origin: 8% 88%;\n  transform: translate(18%, var(--shift)) rotateZ(-38deg) rotateY(0deg);\n  animation: um-open-leaf var(--period) cubic-bezier(.58,.03,.24,.99) var(--delay) infinite;\n}\n.um-paper-fold .leaf-back { --shift: 14%; --delay: -0.03s; --ink: 20%; }\n.um-paper-fold .leaf-middle { --shift: 0%; --delay: calc(var(--period) * -.065); --ink: 37%; }\n.um-paper-fold .leaf-front { --shift: -14%; --delay: calc(var(--period) * -.13); --ink: 67%; }\n.um-paper-fold .leaf-front::after {\n  content: '';\n  position: absolute;\n  inset: 16% 20% 66%;\n  border-block: 1px solid currentColor;\n  opacity: .55;\n}\n@keyframes um-open-leaf {\n  0%, 15%, 90%, 100% { transform: translate(18%, var(--shift)) rotateZ(-38deg) rotateY(0deg); }\n  49% { transform: translate(22%, calc(var(--shift) * 1.55 - 12%)) rotateZ(-52deg) rotateY(-68deg); }\n  72% { transform: translate(18%, var(--shift)) rotateZ(-34deg) rotateY(8deg); }\n}\n";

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
        className="um-paper-fold"
        style={{ '--size': size + 'px', '--color': color, '--period': speed + 's' }}
      >
        <span className="leaf leaf-back" />
        <span className="leaf leaf-middle" />
        <span className="leaf leaf-front" />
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
