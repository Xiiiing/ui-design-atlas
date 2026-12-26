const defaults = {
  "size": 72,
  "color": "#a4492f",
  "speed": 2.6
};
const css = ".um-sand-turn {\n  display: block;\n  position: relative;\n  width: var(--size);\n  aspect-ratio: 1;\n  color: var(--color);\n}\n@media (prefers-reduced-motion: reduce) {\n  .um-sand-turn *, .um-sand-turn *::before, .um-sand-turn *::after {\n    animation-play-state: paused !important;\n  }\n}\n\n.um-sand-turn { animation: um-sand-flip var(--period) cubic-bezier(.6,0,.3,1) infinite; }\n.um-sand-turn .cap { position: absolute; left: 24%; right: 24%; height: 7%; border-radius: 100px; background: currentColor; }\n.um-sand-turn .cap-top { top: 14%; }\n.um-sand-turn .cap-bottom { bottom: 14%; }\n.um-sand-turn .bulb { position: absolute; left: 29%; right: 29%; height: 29%; background: currentColor; opacity: .2; }\n.um-sand-turn .bulb-top { top: 21%; clip-path: polygon(0 0, 100% 0, 58% 100%, 42% 100%); }\n.um-sand-turn .bulb-bottom { bottom: 21%; clip-path: polygon(42% 0, 58% 0, 100% 100%, 0 100%); }\n.um-sand-turn .sand { position: absolute; left: 33%; right: 33%; background: currentColor; }\n.um-sand-turn .sand-top {\n  top: 23%;\n  height: 25%;\n  clip-path: polygon(0 0, 100% 0, 50% 100%);\n  transform-origin: bottom;\n  animation: um-sand-drain var(--period) linear infinite;\n}\n.um-sand-turn .sand-bottom {\n  bottom: 21%;\n  height: 25%;\n  clip-path: polygon(50% 0, 100% 100%, 0 100%);\n  transform-origin: bottom;\n  animation: um-sand-fill var(--period) linear infinite;\n}\n.um-sand-turn .stream { position: absolute; left: 49%; width: 2%; top: 49%; height: 28%; background: currentColor; animation: um-sand-stream var(--period) linear infinite; }\n@keyframes um-sand-drain { 0% { transform: scale(1); } 70%, 100% { transform: scale(0); } }\n@keyframes um-sand-fill { 0% { transform: scale(0); } 70%, 100% { transform: scale(1); } }\n@keyframes um-sand-stream { 0%, 68% { opacity: .8; } 70%, 100% { opacity: 0; } }\n@keyframes um-sand-flip { 0%, 72% { transform: rotate(0); } 100% { transform: rotate(.5turn); } }\n";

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
        className="um-sand-turn"
        style={{ '--size': size + 'px', '--color': color, '--period': speed + 's' }}
      >
        <span className="cap cap-top" />
        <span className="cap cap-bottom" />
        <span className="bulb bulb-top" />
        <span className="bulb bulb-bottom" />
        <span className="sand sand-top" />
        <span className="sand sand-bottom" />
        <span className="stream" />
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
