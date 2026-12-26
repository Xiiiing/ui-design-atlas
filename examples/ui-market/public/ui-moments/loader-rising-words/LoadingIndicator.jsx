const defaults = {
  "size": 72,
  "color": "#18181b",
  "speed": 1.8
};
const css = ".um-rising-words {\n  display: block;\n  position: relative;\n  width: var(--size);\n  aspect-ratio: 1;\n  color: var(--color);\n}\n@media (prefers-reduced-motion: reduce) {\n  .um-rising-words *, .um-rising-words *::before, .um-rising-words *::after {\n    animation-play-state: paused !important;\n  }\n}\n\n.um-rising-words {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: calc(var(--size) * 1.5);\n  font: 600 calc(var(--size) * .22) / 1 system-ui, -apple-system, 'Segoe UI', sans-serif;\n  letter-spacing: .01em;\n}\n.um-rising-words .ch { animation: um-words-rise var(--period) cubic-bezier(.3,.7,.3,1) infinite; }\n.um-rising-words .ch-0 { animation-delay: calc(var(--period) * 0.00); }\n.um-rising-words .ch-0::before { content: 'L'; }\n.um-rising-words .ch-1 { animation-delay: calc(var(--period) * 0.07); }\n.um-rising-words .ch-1::before { content: 'o'; }\n.um-rising-words .ch-2 { animation-delay: calc(var(--period) * 0.14); }\n.um-rising-words .ch-2::before { content: 'a'; }\n.um-rising-words .ch-3 { animation-delay: calc(var(--period) * 0.21); }\n.um-rising-words .ch-3::before { content: 'd'; }\n.um-rising-words .ch-4 { animation-delay: calc(var(--period) * 0.28); }\n.um-rising-words .ch-4::before { content: 'i'; }\n.um-rising-words .ch-5 { animation-delay: calc(var(--period) * 0.35); }\n.um-rising-words .ch-5::before { content: 'n'; }\n.um-rising-words .ch-6 { animation-delay: calc(var(--period) * 0.42); }\n.um-rising-words .ch-6::before { content: 'g'; }\n@keyframes um-words-rise {\n  0%, 50%, 100% { transform: translateY(0); opacity: .4; }\n  20% { transform: translateY(-22%); opacity: 1; }\n  32% { transform: translateY(4%); opacity: .85; }\n}\n";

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
        className="um-rising-words"
        style={{ '--size': size + 'px', '--color': color, '--period': speed + 's' }}
      >
        <span className="ch ch-0" />
        <span className="ch ch-1" />
        <span className="ch ch-2" />
        <span className="ch ch-3" />
        <span className="ch ch-4" />
        <span className="ch ch-5" />
        <span className="ch ch-6" />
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
