const defaults = {
  "size": 72,
  "color": "#2f6f86",
  "speed": 1.1
};
const css = ".um-metronome-dot {\n  display: block;\n  position: relative;\n  width: var(--size);\n  aspect-ratio: 1;\n  color: var(--color);\n}\n@media (prefers-reduced-motion: reduce) {\n  .um-metronome-dot *, .um-metronome-dot *::before, .um-metronome-dot *::after {\n    animation-play-state: paused !important;\n  }\n}\n\n.um-metronome-dot .wall {\n  position: absolute;\n  top: 30%;\n  width: 5%;\n  height: 40%;\n  border-radius: 100px;\n  background: currentColor;\n  opacity: .35;\n}\n.um-metronome-dot .wall-left { left: 14%; animation: um-meter-hit var(--period) ease-out infinite; }\n.um-metronome-dot .wall-right { right: 14%; animation: um-meter-hit var(--period) ease-out calc(var(--period) * -.5) infinite; }\n.um-metronome-dot .dot {\n  position: absolute;\n  top: 41%;\n  left: 21%;\n  width: 18%;\n  aspect-ratio: 1;\n  border-radius: 50%;\n  background: currentColor;\n  animation: um-meter-swing var(--period) cubic-bezier(.45,0,.55,1) infinite;\n}\n@keyframes um-meter-swing {\n  0% { transform: translateX(0) scale(.78, 1.16); transform-origin: left; }\n  8% { transform: translateX(0) scale(1); }\n  42% { transform: translateX(255%) scale(1); }\n  50% { transform: translateX(255%) scale(.78, 1.16); }\n  58% { transform: translateX(255%) scale(1); }\n  92% { transform: translateX(0) scale(1); }\n  100% { transform: translateX(0) scale(.78, 1.16); }\n}\n@keyframes um-meter-hit { 0%, 12% { opacity: .9; transform: scaleY(1.15); } 30%, 100% { opacity: .35; transform: none; } }\n";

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
        className="um-metronome-dot"
        style={{ '--size': size + 'px', '--color': color, '--period': speed + 's' }}
      >
        <span className="wall wall-left" />
        <span className="wall wall-right" />
        <span className="dot" />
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
