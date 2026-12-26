# UI Moments

The [gallery](https://guanmo-ai.github.io/ui-moments/) and [source snapshot](https://github.com/guanmo-ai/ui-moments/tree/a82d4693aa965034e676f0abf3bd4fcbdac8243c)
are by 观默 / guanmo-ai. The Atlas catalog describes each example in Chinese and
English, with separate prompts for behavior and visual style. Retain the
upstream notices when reusing the source.

## Original controls and loading indicators

- `ui-moments-controls` follows all 36 entries of `gallery/works.js`. The 23
  [episode 04](https://x.com/guanmo_ai/status/2124714808779972850/video/1)
  IDs and `ui-moments-04` collection are stable. The Atlas slugs `odometer`
  and `checklist` map to `odometer-stepper` and `stroke-checklist`.
- `ui-moments-loaders` follows all 18 entries of `originalLoaders`. Each
  archive includes an offline HTML demo and `LoadingIndicator.jsx` generated
  with the author's React snippet function. The live controls adjust size,
  color and duration. The JSX accepts those as `size`, `color` and `speed`
  (cycle duration in seconds). Its defaults match the light preview.
- The unmodified six source pages, modules, CSS, font and notices live under
  `examples/ui-market/public/ui-moments/upstream/`. The UI Market lockfile
  records the revision and SHA-256 of each input.

After updating the pinned inputs and catalog, regenerate and verify the entries.

```sh
node scripts/sync-ui-moments.mjs
node scripts/sync-ui-moments.mjs --check
```

The generator extracts individual sections and their behavior blocks. It also
builds a classic script from the drag helpers so unpacked demos work over
`file://`. Atlas handles preview framing, theme, localization, visibility and
pause. Copy Button writes the public demo URL and reports clipboard errors.
Hold to Confirm, Pull to Refresh, Code Shake and Download Ring use local state.
The password meter illustrates input feedback using sample data. Scrub Wave
has no audio. Unpack each ZIP with its paths intact and open the HTML path
named in `ATLAS-REUSE.md`. Font bytes, MIT notices and the Geist OFL travel
with each archive.

## React integrations

The [standalone project](../../examples/ui-moments/README.md) merges both
featured lists and the upstream Other index. The same IDs drive the three
collections, live previews, local source panel and downloads.

| Collection | Count | Entry |
| --- | ---: | --- |
| `ui-moments-fluent` | 51 | Fluent UI React 9.75.2 JSX groups |
| `ui-moments-astryx` | 165 | 162 CLI templates plus three UI Moments controls |
| `ui-moments-experimental` | 55 | 26 charts and 29 Lab stories |

The UI Moments project keeps its original English demo labels. Both Atlas
locales include use cases, design notes and separate component and style
prompts. WebGL needs graphics support. Dictation uses browser permissions
only when requested by the visitor. Demo data, actions and prices are local.

On a source update, compare the three upstream catalogs and the two Astryx
revisions in [the credits](../../examples/ui-moments/ATTRIBUTION.md).
Preserve matching hashes for unchanged files in `sources.lock.json`, review
the adapted build scripts and regenerate the editable templates from a
clean tree. Regeneration replaces local template edits. The distributed
project installs no CLI. Use a separate checkout of the pinned UI Moments
revision for the original CLI and its placeholder mappings. Set `UPSTREAM`
to the absolute path of that checkout.

```sh
npm run setup --prefix examples/ui-moments
npm ci --ignore-scripts --prefix "$UPSTREAM/gallery/astryx"
CLI="$UPSTREAM/gallery/astryx/node_modules/@astryxdesign/cli"
npm run sync --prefix examples/ui-moments -- --from "$CLI"
npm run sync --prefix examples/ui-moments -- --check --from "$CLI"
npm run build --prefix examples/ui-moments
```

Review every added entry in `content/resources.json` and the corresponding
collection and delivery allowlist. Keep the preview and selected source file
in sync. The embedded site uses the same materialized TSX, local media,
Storybook source and locked packages as the downloaded project. Capture
both poster themes with `npm run capture:previews` and run `npm run verify`.
