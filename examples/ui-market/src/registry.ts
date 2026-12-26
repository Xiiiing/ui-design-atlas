import { lazy } from "react";
export const demos = {
  "input-otp-six-digits": lazy(() => import("./demos/essentials/input-otp")),
  "number-flow-seat-total": lazy(
    () => import("./demos/essentials/number-flow"),
  ),
  "embla-carousel-palettes": lazy(() => import("./demos/essentials/embla")),
  "dnd-kit-agenda": lazy(() => import("./demos/essentials/sortable")),
  "react-day-picker-review": lazy(
    () => import("./demos/essentials/date-range"),
  ),
  "react-dropzone-cover": lazy(() => import("./demos/essentials/dropzone")),
  "tanstack-table-projects": lazy(() => import("./demos/essentials/table")),
  "floating-ui-quota": lazy(() => import("./demos/essentials/tooltip")),
  "headless-ui-export-help": lazy(
    () => import("./demos/essentials/disclosure"),
  ),
  "react-resizable-panels-reading": lazy(
    () => import("./demos/essentials/panels"),
  ),
  "react-hook-form-invitation": lazy(() => import("./demos/essentials/form")),
  "react-hot-toast-save": lazy(() => import("./demos/essentials/toast")),
  "react-select-topics": lazy(() => import("./demos/essentials/select")),
  "swiper-quick-start": lazy(() => import("./demos/essentials/swiper")),
  "react-markdown-preview": lazy(() => import("./demos/essentials/markdown")),

  "radix-file-menu": lazy(() => import("./demos/ui-references/radix-menu")),
  "cmdk-workspace-command": lazy(
    () => import("./demos/ui-references/command-menu"),
  ),
  "sonner-toast-stack": lazy(
    () => import("./demos/ui-references/sonner-stack"),
  ),
  "vaul-sort-sheet": lazy(() => import("./demos/ui-references/vaul-sheet")),
  "tabler-icon-browser": lazy(
    () => import("./demos/ui-references/tabler-icons"),
  ),
  "tremor-delivery-kpi": lazy(() => import("./demos/ui-references/tremor-kpi")),
  "mantine-list-density": lazy(
    () => import("./demos/ui-references/mantine-settings"),
  ),
  "daisyui-theme-switcher": lazy(
    () => import("./demos/ui-references/daisy-themes"),
  ),
  "boardui-agent-thinking": lazy(
    () => import("./demos/intake/boardui-thinking"),
  ),
  "bencho-slide-confirm": lazy(
    () => import("./demos/intake/bencho-slide-confirm"),
  ),
  "bencho-context-meter": lazy(
    () => import("./demos/intake/bencho-context-meter"),
  ),
  "libraries-thinking-orb": lazy(
    () => import("./demos/intake/libraries-thinking-orb"),
  ),
  "watermelon-frequency-selector": lazy(
    () => import("./demos/intake/watermelon-frequency"),
  ),
  "beui-expandable-tabs": lazy(
    () => import("./demos/intake/beui-expandable-tabs"),
  ),

  "atlas-upload": lazy(() => import("./demos/atlas/upload")),
  "atlas-steps": lazy(() => import("./demos/atlas/steps")),
  "atlas-search": lazy(() => import("./demos/atlas/search")),
  "atlas-feedback": lazy(() => import("./demos/atlas/feedback")),
  "atlas-pattern-cta": lazy(() => import("./demos/atlas/pattern-cta")),
  "atlas-pattern-footer": lazy(() => import("./demos/atlas/pattern-footer")),
  "atlas-pattern-gradient": lazy(() => import("./demos/atlas/pattern-gradient")),
  "atlas-file-workspace": lazy(() => import("./demos/atlas/file-workspace")),
  "atlas-onboarding-page": lazy(() => import("./demos/atlas/onboarding-page")),
  "atlas-product-page": lazy(() => import("./demos/atlas/product-page")),
  "magicui-word-rotate": lazy(() => import("./demos/magicui/word-rotate")),
  "magicui-shine-border": lazy(() => import("./demos/magicui/shine-border")),
  "magicui-meteors": lazy(() => import("./demos/magicui/meteors")),
  "magicui-border-beam": lazy(() => import("./demos/magicui/border-beam")),
  "magicui-shimmer-button": lazy(
    () => import("./demos/magicui/shimmer-button"),
  ),
  "magicui-ripple-button": lazy(() => import("./demos/magicui/ripple-button")),
  "magicui-marquee": lazy(() => import("./demos/magicui/marquee")),
  "magicui-number-ticker": lazy(() => import("./demos/magicui/number-ticker")),
  "magicui-magic-card": lazy(() => import("./demos/magicui/magic-card")),
  "magicui-dock": lazy(() => import("./demos/magicui/dock")),
  "magicui-blur-fade": lazy(() => import("./demos/magicui/blur-fade")),
  "magicui-animated-list": lazy(() => import("./demos/magicui/animated-list")),
  "magicui-text-animate": lazy(() => import("./demos/magicui/text-animate")),
  "magicui-particles": lazy(() => import("./demos/magicui/particles")),
  "magicui-bento-grid": lazy(() => import("./demos/magicui/bento-grid")),
  "antd-table": lazy(() => import("./demos/antd/table")),
  "antd-form": lazy(() => import("./demos/antd/form")),
  "antd-search": lazy(() => import("./demos/antd/search")),
  "antd-modal-form": lazy(() => import("./demos/antd/modal-form")),
  "fluent-data-grid": lazy(() => import("./demos/fluent/data-grid")),
  "fluent-toolbar": lazy(() => import("./demos/fluent/toolbar")),
  "fluent-dialog": lazy(() => import("./demos/fluent/dialog")),
  "fluent-toast": lazy(() => import("./demos/fluent/toast")),
  "shadcn-login-01": lazy(() => import("./demos/shadcn/login-01")),
  "shadcn-signup-01": lazy(() => import("./demos/shadcn/signup-01")),
  "shadcn-sidebar-07": lazy(() => import("./demos/shadcn/sidebar-07")),
  "shadcn-dashboard-01": lazy(() => import("./demos/shadcn/dashboard-01")),
};
