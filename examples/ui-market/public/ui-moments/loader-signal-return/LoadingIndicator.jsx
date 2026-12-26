const defaults = {
  "size": 108,
  "color": "#64488c",
  "speed": 2.65
};
const css = ".um-signal-return {\n  display: block;\n  position: relative;\n  width: var(--size);\n  aspect-ratio: 1;\n  color: var(--color);\n}\n@media (prefers-reduced-motion: reduce) {\n  .um-signal-return *, .um-signal-return *::before, .um-signal-return *::after {\n    animation-play-state: paused !important;\n  }\n}\n\n.um-signal-return .route {\n  position: absolute;\n  inset: 0;\n  background: currentColor;\n  clip-path: var(--rail);\n  opacity: .28;\n}\n.um-signal-return .route-out { --rail: polygon(10% 61%, 30.5% 61%, 57.5% 28%, 90% 28%, 90% 30%, 58.5% 30%, 31.5% 63%, 10% 63%); }\n.um-signal-return .route-back { --rail: polygon(10% 72%, 39.5% 72%, 66.5% 39%, 90% 39%, 90% 41%, 67.5% 41%, 40.5% 74%, 10% 74%); }\n.um-signal-return .terminal {\n  position: absolute;\n  top: var(--top);\n  left: var(--left);\n  width: 13%;\n  aspect-ratio: 1;\n  border-radius: 50%;\n  border: 1px solid currentColor;\n  transform: translate(-50%, -50%);\n  animation: um-return-ping var(--period) ease-out var(--delay) infinite;\n}\n.um-signal-return .terminal-start { --top: 67.5%; --left: 10%; --delay: 0s; }\n.um-signal-return .terminal-end { --top: 34.5%; --left: 90%; --delay: calc(var(--period) * -.5); }\n.um-signal-return .signal {\n  position: absolute;\n  inset: 0 auto auto 0;\n  width: 12%;\n  height: 5%;\n  border-radius: 50%;\n  background: currentColor;\n  offset-path: polygon(10% 62%, 31% 62%, 58% 29%, 90% 29%, 90% 40%, 67% 40%, 40% 73%, 10% 73%);\n  animation: um-return-trip var(--period) linear infinite;\n}\n@keyframes um-return-trip {\n  0%, 8% { offset-distance: 0%; }\n  48%, 58% { offset-distance: 50%; }\n  96%, 100% { offset-distance: 100%; }\n}\n@keyframes um-return-ping {\n  0%, 88% { transform: translate(-50%, -50%) scale(.8); opacity: .8; }\n  18%, 76% { transform: translate(-50%, -50%) scale(1.6); opacity: .18; }\n}\n";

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
        className="um-signal-return"
        style={{ '--size': size + 'px', '--color': color, '--period': speed + 's' }}
      >
        <span className="route route-out" />
        <span className="route route-back" />
        <span className="terminal terminal-start" />
        <span className="terminal terminal-end" />
        <span className="signal" />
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
