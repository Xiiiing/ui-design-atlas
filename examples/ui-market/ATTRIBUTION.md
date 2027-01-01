# Upstream sources and adaptations

- **Magic UI contributors**, MIT: https://github.com/magicuidesign/magicui/tree/efe76fc5755eca1142dd4f74c1d6f0ace2887e3c
  - Actual components: `apps/www/registry/magicui/`; actual demos: `apps/www/registry/example/`.
  - The Blur Fade preview uses the upstream `blur-fade-text-demo.tsx`. Bento Grid uses `bento-demo.tsx` and its upstream dependencies.
  - `upstream/magicui/` preserves originals, including the full theme stylesheet. Runtime copies adapt imports, Next.js-only links, local avatars and existing component props for preview controls.
- **Sat Naing and shadcn/ui contributors**, MIT: https://github.com/satnaing/shadcn-admin/tree/e16c87f213a5ba5e45964e9b67c792105ec74d26
  - Shared Radix primitives, utilities, mobile hook and theme variables are copied from the existing archived example. Its copyright and license are retained under `licenses/`.
- **Atlas preview adapters**: bilingual display, local preview data, source navigation, replay, limited parameter controls, same-origin messaging and static deployment. These adaptations do not claim authorship of upstream designs.

Each imported project is pinned in `sources.lock.json`. Dependency notices are included in the built download as `THIRD_PARTY_NOTICES.md`.

ScreenBench’s MIT-licensed Pure AI Native example is included as four standalone
mobile web screens. See [the showcase attribution](public/screenbench/pureai/ATTRIBUTION.md)
for the pinned source and Atlas adaptations.

- **Ant Group and Ant Design contributors**, MIT: https://github.com/ant-design/ant-design/tree/f8f5595ab5e891fff6a2a06c5b3b98af643d008e
  - Official table filtering/sorting and form basic, advanced-search and form-in-modal demos are retained in `upstream/antd/` and adapted in `src/demos/antd/`.
  - Adaptations: bilingual display, visible local-only submit feedback, readable local select values, responsive search columns, and keyboard-accessible expand control. No credentials are stored or logged.
- **Microsoft and Fluent UI contributors**, MIT: https://github.com/microsoft/fluentui/tree/036f9a210cd8d72924c33dd9ff0fbb16d6aae885
  - Original DataGrid Sort, Toolbar OverflowItems, Dialog Default and Toast Intent stories are retained in `upstream/fluent/`.
  - Adapters remove the Storybook dependency, supply FluentProvider and the original light/dark themes, and provide bilingual labels. Dialog confirmation dismisses the dialog and displays local feedback.

- **shadcn and contributors**, MIT: https://github.com/shadcn-ui/ui/tree/25af02b1b467fcd53b63e0c6d6d324c57c16ef18
  - Public `login-01`, `signup-01`, `sidebar-07` and `dashboard-01` blocks, with their original UI dependencies, are retained in `upstream/shadcn/` and used in `src/blocks/`.
  - Adaptations: path aliases, local avatar, Chinese text/date labels, explicit local-only form submission, signup password confirmation/minimum length, and a separate sidebar cookie namespace. Source layout, icons and styles are retained.
  - `sidebar-07` deliberately contains the upstream skeleton content. Dashboard's additional tabs and placeholder links are layout examples, rather than connected business pages; the complete archived Shadcn Admin remains available separately.
  - The dashboard uses the upstream TanStack Table v9 API and Recharts 3.8.0, isolated from the existing Shadcn Admin project's dependencies.

Original Magic UI neutral colour tokens and animation definitions are preserved in `src/styles/source-themes.css` and `magic-animations.css`. The shadcn blocks use their own original scoped colour/chart tokens from `apps/v4/app/globals.css`. Geist is bundled locally (OFL). Thumbnail previews are inert so upstream dialogs never take keyboard focus away from the marketplace; full previews retain normal interaction.

Embedded previews use `embed=1` to omit the standalone adapter toolbar. Atlas exposes only the existing duration, quantity and target-value props beside the preview, using same-origin `atlas:preview-settings` messages. Component source styles are unchanged; the existing theme provider uses a resource-specific storage key to isolate simultaneous cards from one another and from the viewer.

Interactive cards use `embed=1&inline=1` with real pointer, input and keyboard handling. The archive viewport adapts padding and decorative particle height to phone cards; source typography and interaction are retained. The bridge reports readiness/errors with resource identity; MotionConfig and existing reduced-motion styles respect user preferences. Static `thumb=1` capture remains inert.

## Additional Atlas compositions and Magic UI resources

Atlas file selection, step flow, document search, recoverable feedback, file workspace,
onboarding and product/pricing pages are original compositions of the existing pinned
Ant Design dependency. They are not official Ant Design example pages. Their own
source is licensed under `licenses/atlas-compositions-LICENSE`; Ant Design retains
its original license and attribution. Inputs and files stay local to the browser.

Word Rotate, Shine Border and Meteors use the existing Magic UI commit
`efe76fc5755eca1142dd4f74c1d6f0ace2887e3c`. Unmodified originals and hashes are in
`upstream/magicui/components` and `sources.lock.json`. Atlas supplies bilingual demo
wrappers, pause controls, reduced-motion handling and the required animation CSS.

The Bento Grid demo's notification backdrop uses Motion-managed 75%/90% scaling,
so its AnimatedList layout projections share the same scale coordinates. This
removes the insertion jump caused by a CSS-scaled ancestor; source notification
items, timing, card hover behavior and the other backgrounds are retained.

## Expressive UI intake

The following public MIT sources supply real local previews. Exact originals,
commit IDs and SHA-256 hashes are retained in `upstream/` and `sources.lock.json`;
licenses are retained in `licenses/` and the delivered source bundles.

- **BoardUI / Mertcan Dundar Esmergul**, `ec5c5eb3e29c2441be63b9422cd54f411ef23466`:
  `components/application/agent-thinking/agent-thinking.tsx` and the relevant rules
  from `styles/globals.css`. Atlas removes the documentation-only localization
  wrapper, maps typography and color tokens, and supplies variant/pause controls.
  The public MIT repository is used; BoardUI Pro is not imported.
- **Bencho / Lorenzo Cabra**, `27ac3159201fa48eb16ef65faa5d8078963a9a61`:
  Slide Confirm and Context Meter from `blocks/`, with their styles, README files,
  original token definitions and third-party notice. Atlas uses `motion/react`
  instead of `framer-motion`, supplies translated labels and scoped theme tokens,
  makes the dot field responsive, and adds keyboard confirmation and reduced-motion
  spatial behavior. No Bencho trademarks, photographs, sounds or Pro-only blocks
  are included. See https://github.com/cabralorenzo/bencho.
- **Libraries.dev / Jakub Antalik and Alexandr Brinza**,
  `9a42e88847dab0ac145733f15cf90535e9cb59ab`: the MIT Thinking Orbs package
  (`packages/thinking-orbs`, version 0.3.2). The runtime source remains unchanged;
  Atlas adds a nine-state selector, translated status labels and a pause button.
  This is the public Canvas engine, without Studio Pro or models. See
  https://github.com/Jakubantalik/Libraries.dev.
- **Watermelon Platform Contributors**,
  `b0171095227a67c40e627271a1e0ae67cdc2ed21`: Frequency Selector original source,
  demo and registry description. Atlas adds translation props, keyboard-accessible
  trigger/confirmation, selection semantics, Escape cancellation and focus return.
  Upstream credits **nitishkmrk** (https://x.com/nitishkmrk) for visual inspiration;
  this credit is retained rather than attributing the design solely to Atlas.
  See https://github.com/WatermelonCorp/watermelon-platform.
- **beUI / Saurabh Chauhan**, `090f6e3b5aebbb61a0bd2aaeb9fdae253cf51838`:
  free `components/motion/expandable-tabs.tsx` and `lib/ease.ts`. Atlas changes
  local imports, adds tab keyboard/ARIA relationships and Escape focus handling,
  and provides three localized panels whose rows return local selection feedback.
  This is an MIT alternative from **beUI free**, not a beUI Pro component. See
  https://github.com/starc007/ui-components.

HeroUI Pro and beUI Pro were evaluated visually but their proprietary source was
not imported or reconstructed. The selection and exclusions are documented in
`../../docs/content/ui-intake.md` in the repository.

## Effect Atlas

The four static examples under `public/effect-atlas/` use the original CSS
and JavaScript from [Effect Atlas](https://github.com/effect-atlas/effect-atlas)
at `c0f2b5a148a2803d40ca1bc3c1f44e4db7f95b84`: Pixel Wipe Button, Crosshair
Image Reveal, Shared Element Transition and Scroll Minimap. Copyright (c) 2026
PROJECT Y/O. [Effect Atlas License 1.0](licenses/effect-atlas-LICENSE) applies
to these effects and remains included in each downloadable sample. This is a
selected set of demos; the remaining catalogue, third-party dependencies and
site assets are not redistributed. Atlas provides the preview host and covers.

## UI library selection from @0xclayo

[The repository list](https://x.com/0xclayo/status/2124487017446654447) is
credited to @0xclayo. The layouts and examples under `src/demos/ui-references/`
were written by UI Design Atlas. They use these upstream packages:

- Radix Primitives dropdown menu 2.2.1, cmdk 1.1.1, Sonner 2.0.8, Vaul 1.1.2,
  Tabler Icons React 3.49.0, Mantine 9.8.2, and daisyUI 5.8.2 (MIT).
- Tremor ProgressBar and `cx` at `ca4d588f47820ff3d514d37fa4ee08a4222dec11`
  (Apache-2.0), used directly from `src/vendor/tremor/`. The byte hashes are in
  `sources.lock.json`.

The corresponding licenses are included in `licenses/`. npm package
versions and integrity hashes are recorded in `package-lock.json`.

## Uiverse Galaxy

[Galaxy snapshot adbd2ad](https://github.com/uiverse-io/galaxy/tree/adbd2adde0a299a3956ea288fb444ec01891ca41) · Copyright (c) 2023 Uiverse.io · [MIT](licenses/galaxy-LICENSE)

| Atlas demo | Original contributor and work |
| --- | --- |
| Day & Night | [rishichawda](https://uiverse.io/rishichawda/fluffy-robin-48) |
| Synthwave | [StealthWorm](https://uiverse.io/StealthWorm/polite-mole-15) |
| Typewriter | [Nawsome](https://uiverse.io/Nawsome/kind-mole-87) |
| Bold Username | [0xnihilism](https://uiverse.io/0xnihilism/wise-lizard-57) |
| Tilt Card | [htwarriors108](https://uiverse.io/htwarriors108/proud-fish-6) |
| Cube Pulse | [gsperandio](https://uiverse.io/gsperandio/shaggy-kangaroo-12) |
| Amber Beacon | [Juanes200122](https://uiverse.io/Juanes200122/great-starfish-26) |
| Mosaic Tiles | [csemszepp](https://uiverse.io/csemszepp/old-hound-37) |
| Generate | [AlimurtuzaCodes](https://uiverse.io/AlimurtuzaCodes/average-liger-0) |
| Launch | [nhfiz](https://uiverse.io/nhfiz/unlucky-pug-80) |
| Play Key | [elijahgummer](https://uiverse.io/elijahgummer/proud-goat-69) |
| Tilt Arrow | [Wasim-Rana](https://uiverse.io/Wasim-Rana/lazy-fish-83) |
| Explore Saturn | [Lakshay-art](https://uiverse.io/Lakshay-art/chilly-goat-78) |
| Shortcut Key | [SelfMadeSystem](https://uiverse.io/SelfMadeSystem/tough-fireant-47) |
| Next Arrow | [Li-Deheng](https://uiverse.io/Li-Deheng/shy-moth-10) |
| Download Key | [guilhermeyohan](https://uiverse.io/guilhermeyohan/wet-pug-5) |
| Document Folder | [vinodjangid07](https://uiverse.io/vinodjangid07/evil-chicken-13) |
| Candy Key | [Madflows](https://uiverse.io/Madflows/terrible-catfish-72) |
| Mode Key | [Praashoo7](https://uiverse.io/Praashoo7/cuddly-bat-26) |
| Raised Menu | [Jack17432](https://uiverse.io/Jack17432/shaggy-earwig-15) |
| Playback Ring | [mobinkakei](https://uiverse.io/mobinkakei/tender-badger-3) |
| Lever Switch | [njesenberger](https://uiverse.io/njesenberger/brave-firefox-90) |
| Ivory Switch | [vikramsinghnegi](https://uiverse.io/vikramsinghnegi/sharp-cheetah-12) |
| Spectrum Slider | [PriyanshuGupta28](https://uiverse.io/PriyanshuGupta28/bright-swan-54) |
| Ribbon Loader | [SelfMadeSystem](https://uiverse.io/SelfMadeSystem/pretty-treefrog-77) |
| Rainbow Arcs | [vk-uiux](https://uiverse.io/vk-uiux/light-vampirebat-28) |
| Glass Search | [seyed-mohsen-mousavi](https://uiverse.io/seyed-mohsen-mousavi/average-elephant-52) |
| Orbit Button | [MuhammadHasann](https://uiverse.io/MuhammadHasann/old-wombat-33) |

The original HTML and CSS snippets, including the design inspiration note on Day & Night, are preserved in `public/galaxy/upstream/`. Atlas wraps them for standalone use and adds responsive sizing, keyboard controls, localized labels, motion controls and theme support. Each component ZIP includes the original snippet and license.

## DawnUI

Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)

[DawnUI at 2b27e01](https://github.com/csuyincs-creator/dawnui/tree/2b27e01584b688fb4bef31a63a028d6524c5a272/registry/components) · [PolyForm Noncommercial 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0/). Noncommercial use only. Contact the author for permission before commercial use.

Atlas displays twelve standalone demos and captures of their original interfaces. Each upstream HTML file is stored unchanged under `public/dawnui/<id>/index.html`, with its embedded copyright and third-party notices intact. The individual resource ZIPs include the HTML, reuse notes and a copy of the terms. The general UI Market project download excludes these demos. See `sources.lock.json` for exact upstream paths and checksums.

## iOS 27 Design System

Copyright (c) 2026 Dcode Labs (Seunghan Kim) · [MIT](licenses/ios27-LICENSE) · [React sources at 55fb967](https://github.com/seunghan91/ios27-design-system/tree/55fb967c00c27e416ea4fac51d510f4c6ccdf202/packages/react/src)

The seven TSX controls under `src/vendor/ios27/components` are unchanged. See `sources.lock.json` for the original paths and hashes of the controls, five shared helpers and the license. Atlas supplies the local exports and adapts the focus hook for nullable React 19 refs and Escape inside the preview. Atlas also supplies the styles, Lucide-based examples and SwiftUI views in `src/demos/ios27`. The Swift files call public system APIs in an iOS 27 app target and are independent of the React project.

## glassy-liquid

Copyright (c) 2026 thirtynine · [MIT](licenses/glassy-liquid-LICENSE) · [Upstream selection controls at 2361eb1](https://github.com/9und30/glassy-liquid/blob/2361eb1f03979703db988180028ccc6d5fc23fe5/src/components/selector.ts)

The period picker uses the iOS 26-inspired `glass-segmented` Web Component. The rendering engine, springs and shared modules in `src/vendor/glassy-liquid` are unchanged. Atlas adapted `components/selector.ts` for pointer capture, quick releases, cancellation, focus, assistive clicks, initial layout and reduced motion. The repository keeps the original selector in `upstream/glassy-liquid/selector.ts` and pins all original hashes in `sources.lock.json`. Atlas supplies the React chart and the independent iOS 27 SwiftUI example.

## React glass controls

The demos in `src/demos/react-glass` use four independent distributions. Atlas supplies the scenes, sample data, translations and integration code. The controls are third-party web implementations, independent of Apple.

- [@onlymoein/liquidglass 0.18.2](https://github.com/onlymoein/liquidglass/tree/c1c46ba0e4e0995100f9bbdf855277158ba992a6) by Moein Saharkhiz and Kelvin Zhang, [MIT](licenses/onlymoein-LICENSE). The segmented control is imported from npm.
- [Liquent 0.5.6](https://github.com/sshayanz/liquent/tree/8c5cb39d69db033fdb4ce10beea6fb865295abea) by sshayanz, [MIT](licenses/liquent-LICENSE). The segmented control, page control and stepper come from npm. [NOTICE](licenses/liquent-NOTICE) credits Kelvin Zhang's Glisse.
- [@bitoflab/liquid-glass-react 0.5.0](https://github.com/bitoflab/liquid-glass/tree/882b2e861d129edddc7ff10aeac7ceb608b4f82a) and its core package 0.5.0 by bitoflab, [shared MIT license](licenses/bitoflab-LICENSE). npm supplies the segmented control, range and vertical sliders, dial and timer wheels.
- [FreeDesignMD](https://github.com/tammo1007/freedesignmd-library/tree/ac4258d5449a3c280aed4b1ac737684ce7646ede/library/liquid-glass) by Tammo Elsner, [MIT](licenses/freedesignmd-LICENSE). Four files in `src/vendor/freedesignmd` retain the original tab bar, toggle, slider and glass helper. See `sources.lock.json` for paths and checksums.

## iOS-style interaction studies

The additional examples in `src/demos/react-glass/ios-*.tsx` use the same pinned OnlyMoein, Liquent and bitoflab packages as the React glass controls. Interactions use local data. No device settings, mail, app installs, server orders or media streams are connected.

- [glasscn](https://github.com/TimMikeladze/glasscn/tree/1e9fd4320a944e75819dbf2b6837f667affb6353) by Tim Mikeladze, [MIT](licenses/glasscn-LICENSE). The activity rings and gauge use the original SVG components with imports redirected to the shared Atlas class helper and local `glass-charts.ts`. The chart helpers are unchanged. The draw and fade keyframes in `ios.css` follow the upstream registry stylesheet. Original TSX files are preserved under `upstream/glasscn` in the repository.
- [FreeDesignMD](https://github.com/tammo1007/freedesignmd-library/tree/ac4258d5449a3c280aed4b1ac737684ce7646ede/library/liquid-glass) by Tammo Elsner, [MIT](licenses/freedesignmd-LICENSE). The toolbar is unchanged. The menu trigger always exposes its accessible name and the media controls add Chinese accessible labels. See `upstream/freedesignmd` in the repository and the hashes in `sources.lock.json`.

## Draggable glass controls

The eleven `src/demos/react-glass/drag-*.tsx` examples use MIT-licensed components. Atlas supplies the local data, map and landscape, keyboard integration and theme styles.

- [@moerat/liquid-glass 0.1.0](https://github.com/unzoid/liquid-glass/tree/ed7466e67d78bd644e5c9b0712fb4f32a10683a1/packages/liquid-glass) by Glass HQ and unzoid, [MIT](licenses/moerat-LICENSE). The npm distribution supplies the segmented control, color picker, glass group, surfaces and slider. When its worker cannot paint, Atlas adds CSS indicators and an SVG union. Moerat still handles selection and dragging.
- [@dazecoop/liquid-glass 0.1.3](https://github.com/dazecoop/liquid-glass/tree/3ff980c08e434bc37f4fed63bdee015481220d1c/src) by David Cooper, [MIT](licenses/dazecoop-LICENSE). The React segment, switch, tabs and stylesheet are imported from npm. Atlas adjusts the tab lens for small text and keeps keyboard changes separate from drag-generated clicks.
- [Glassy UI](https://github.com/alexburlis/glassyui/tree/0bfd5deb0527bf5e7c5977a2ca15c2d4c2c162bd/registry/glassyui) by Glassy UI contributors, [MIT](licenses/glassyui-LICENSE). The registry magnifier reads browser accessibility preferences in place of the site provider. Its styles are the magnifier rules from `styles/liquid.css`. The lens original is under `upstream/glassyui`. The map and filter utilities in `src/vendor/glassyui/lib` are unchanged.
- [glassy-liquid](https://github.com/9und30/glassy-liquid/tree/2361eb1f03979703db988180028ccc6d5fc23fe5/src) by thirtynine, [MIT](licenses/glassy-liquid-LICENSE). The slider and sheet use the same engine as the period picker. Atlas adapts pointer cancellation, final position, cleanup and reduced-motion snapping. Unmodified upstream components are in `upstream/glassy-liquid`.
- [Liquid Glass Tab Bar](https://github.com/whjbest/liquid-glass-tabbar/tree/0fc7d74a034ad4f2a04a90cb72e39ec8872ec6dc/src) by whjbest, [MIT](licenses/whjbest-LICENSE). The original [tab bar and optics](upstream/whjbest) are preserved. [Atlas adaptations](src/vendor/whjbest) enlarge the pressed lens, tune tracking and edge refraction, handle cancellation, and magnify the original glyphs by proximity. The demo chooses SVG with CSS fallback to keep labels in the DOM across browsers. The scenery is local to Atlas.
