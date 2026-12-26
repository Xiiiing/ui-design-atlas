# UI Moments · Original controls and loaders

[UI Moments](https://github.com/guanmo-ai/ui-moments/tree/a82d4693aa965034e676f0abf3bd4fcbdac8243c)
by 观默 / guanmo-ai. Copyright (c) 2026 guanmo-ai. MIT.
Keep `licenses/ui-moments-LICENSE` and the Geist font license
`licenses/ui-moments-Geist-OFL` (SIL OFL 1.1).

Atlas extracts 36 individual controls from the six original pages and
generates 18 loader demos with the upstream markup and React examples.
The unchanged inputs live in `upstream/`. The full UI Market project records
their hashes in `sources.lock.json`. Each archive includes the relevant
originals and `ATLAS-REUSE.md` with the exact source location.

Atlas adds framing, theme, language, local loader settings, pause and visibility
support in `shared/`. The generated classic drag helpers use the Atlas frame
scheduler. Copy Button uses a public demo URL and reports clipboard errors.
Keep `licenses/ui-moments-adapter-LICENSE` for the Atlas additions.
No backend is connected. Download, deletion, verification and refresh actions
are demonstrations.
