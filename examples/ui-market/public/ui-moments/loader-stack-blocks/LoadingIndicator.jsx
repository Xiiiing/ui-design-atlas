const defaults = {
  "size": 72,
  "color": "#a4492f",
  "speed": 2.2
};
const css = ".um-stack-blocks {\n  display: block;\n  position: relative;\n  width: var(--size);\n  aspect-ratio: 1;\n  color: var(--color);\n}\n@media (prefers-reduced-motion: reduce) {\n  .um-stack-blocks *, .um-stack-blocks *::before, .um-stack-blocks *::after {\n    animation-play-state: paused !important;\n  }\n}\n\n.um-stack-blocks .block {\n  position: absolute;\n  left: 32%;\n  width: 36%;\n  height: 18%;\n  border-radius: 12%;\n  background: currentColor;\n  bottom: var(--rest);\n  animation: um-stack-drop var(--period) cubic-bezier(.5,0,.3,1) infinite;\n  animation-delay: var(--delay);\n  opacity: 0;\n}\n.um-stack-blocks .block-1 { --rest: 18%; --delay: 0s; }\n.um-stack-blocks .block-2 { --rest: 40%; --delay: calc(var(--period) * .12); }\n.um-stack-blocks .block-3 { --rest: 62%; --delay: calc(var(--period) * .24); }\n.um-stack-blocks .block-2 { filter: opacity(.72); }\n.um-stack-blocks .block-3 { filter: opacity(.48); }\n@keyframes um-stack-drop {\n  0% { transform: translateY(-120%); opacity: 0; }\n  10% { opacity: 1; }\n  22% { transform: translateY(0) scale(1.08, .86); opacity: 1; }\n  30%, 66% { transform: translateY(0); opacity: 1; }\n  86%, 100% { transform: translateX(160%); opacity: 0; }\n}\n";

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
        className="um-stack-blocks"
        style={{ '--size': size + 'px', '--color': color, '--period': speed + 's' }}
      >
        <span className="block block-1" />
        <span className="block block-2" />
        <span className="block block-3" />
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
