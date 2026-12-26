const defaults = {
  "size": 72,
  "color": "#18181b",
  "speed": 1.8
};
const css = ".um-pixel-snake {\n  display: block;\n  position: relative;\n  width: var(--size);\n  aspect-ratio: 1;\n  color: var(--color);\n}\n@media (prefers-reduced-motion: reduce) {\n  .um-pixel-snake *, .um-pixel-snake *::before, .um-pixel-snake *::after {\n    animation-play-state: paused !important;\n  }\n}\n\n.um-pixel-snake { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6%; padding: 18%; }\n.um-pixel-snake .px { border-radius: 22%; background: currentColor; opacity: .14; animation: um-snake var(--period) linear infinite; }\n.um-pixel-snake .px-0 { animation-delay: calc(var(--period) * -1.0000); }\n.um-pixel-snake .px-1 { animation-delay: calc(var(--period) * -0.9375); }\n.um-pixel-snake .px-2 { animation-delay: calc(var(--period) * -0.8750); }\n.um-pixel-snake .px-3 { animation-delay: calc(var(--period) * -0.8125); }\n.um-pixel-snake .px-4 { animation-delay: calc(var(--period) * -0.7500); }\n.um-pixel-snake .px-5 { animation-delay: calc(var(--period) * -0.6875); }\n.um-pixel-snake .px-6 { animation-delay: calc(var(--period) * -0.6250); }\n.um-pixel-snake .px-7 { animation-delay: calc(var(--period) * -0.5625); }\n.um-pixel-snake .px-8 { animation-delay: calc(var(--period) * -0.5000); }\n.um-pixel-snake .px-9 { animation-delay: calc(var(--period) * -0.4375); }\n.um-pixel-snake .px-10 { animation-delay: calc(var(--period) * -0.3750); }\n.um-pixel-snake .px-11 { animation-delay: calc(var(--period) * -0.3125); }\n.um-pixel-snake .px-12 { animation-delay: calc(var(--period) * -0.2500); }\n.um-pixel-snake .px-13 { animation-delay: calc(var(--period) * -0.1875); }\n.um-pixel-snake .px-14 { animation-delay: calc(var(--period) * -0.1250); }\n.um-pixel-snake .px-15 { animation-delay: calc(var(--period) * -0.0625); }\n@keyframes um-snake { 0% { opacity: 1; } 22% { opacity: .14; } 100% { opacity: .14; } }\n";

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
        className="um-pixel-snake"
        style={{ '--size': size + 'px', '--color': color, '--period': speed + 's' }}
      >
        <span className="px px-0" />
        <span className="px px-1" />
        <span className="px px-2" />
        <span className="px px-3" />
        <span className="px px-7" />
        <span className="px px-6" />
        <span className="px px-5" />
        <span className="px px-4" />
        <span className="px px-8" />
        <span className="px px-9" />
        <span className="px px-10" />
        <span className="px px-11" />
        <span className="px px-15" />
        <span className="px px-14" />
        <span className="px px-13" />
        <span className="px px-12" />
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
