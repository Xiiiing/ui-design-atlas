// Lucide UI icons, ISC licensed. See vendor/lucide/LICENSE.
// GitHub brand mark below is separately owned by GitHub, Inc.
const nodes = {
  // Atlas category symbols, drawn on the same 24px grid.
  "kind-buttons": [["path", { d: "M10 17H5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v4M12 11l3 10 2-4 4-2z" }]],
  "kind-switches": [["rect", { x: 2, y: 6, width: 20, height: 12, rx: 6 }], ["circle",{cx:16,cy:12,r:2.5}]],
  "kind-forms": [["path", { d: "M10 4h4m-2 0v16m-2 0h4M8 7H2v10h6m8-10h6v10h-6" }]],
  "kind-navigation": [["path", { d: "M3 12 21 3l-8 18-2-8z" }]],
  "kind-cards": [["path", { d: "M3 7h18v13H3zM6 3h12M7 12h5" }]],
  "kind-icons": [["circle", { cx: 12, cy: 12, r: 9 }], ["circle", { cx: 12, cy: 10, r: 3 }], ["path", { d: "M6 18.7a6.5 6.5 0 0 1 12 0" }]],
  "kind-data": [["path", { d: "M4 4v16h17M9 15v-5m5 5V4m5 11v-3" }]],
  "kind-feedback": [["path", { d: "M3 4h18v13H9l-6 4zM7 9h10M7 12h5" }]],
  "kind-loading": [["path", { d: "M12 3a9 9 0 1 1-9 9M4 8l.2-.4M7 4.5l.4-.2" }]],
  "kind-backgrounds": [["path", { d: "M3 3h18v18H3zM4 10l6-6M4 17 17 4M7 21 21 7M14 21l7-7" }]],
  "kind-text": [["path", { d: "M4 8V5h16v3m-8-3v15m-4 0h8" }]],
  "kind-effects": [["path", { d: "M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 2v6m-3-3h6" }]],
  "layout-template": [
    [
      "rect",
      {
        width: "18",
        height: "7",
        x: "3",
        y: "3",
        rx: "1",
      },
    ],
    [
      "rect",
      {
        width: "9",
        height: "7",
        x: "3",
        y: "14",
        rx: "1",
      },
    ],
    [
      "rect",
      {
        width: "5",
        height: "7",
        x: "16",
        y: "14",
        rx: "1",
      },
    ],
  ],
  "arrow-right": [
    ["path", { d: "M5 12h14" }],
    ["path", { d: "m12 5 7 7-7 7" }],
  ],
  "arrow-left": [
    [
      "path",
      {
        d: "m12 19-7-7 7-7",
      },
    ],
    [
      "path",
      {
        d: "M19 12H5",
      },
    ],
  ],
  "arrow-up-right": [
    [
      "path",
      {
        d: "M7 7h10v10",
      },
    ],
    [
      "path",
      {
        d: "M7 17 17 7",
      },
    ],
  ],
  "chevron-left": [
    [
      "path",
      {
        d: "m15 18-6-6 6-6",
        key: "1wnfg3",
      },
    ],
  ],
  "chevron-right": [
    [
      "path",
      {
        d: "m9 18 6-6-6-6",
        key: "mthhwq",
      },
    ],
  ],
  monitor: [
    [
      "rect",
      {
        width: "20",
        height: "14",
        x: "2",
        y: "3",
        rx: "2",
      },
    ],
    [
      "line",
      {
        x1: "8",
        x2: "16",
        y1: "21",
        y2: "21",
      },
    ],
    [
      "line",
      {
        x1: "12",
        x2: "12",
        y1: "17",
        y2: "21",
      },
    ],
  ],
  tablet: [
    [
      "rect",
      {
        width: "16",
        height: "20",
        x: "4",
        y: "2",
        rx: "2",
        ry: "2",
      },
    ],
    [
      "line",
      {
        x1: "12",
        x2: "12.01",
        y1: "18",
        y2: "18",
      },
    ],
  ],
  smartphone: [
    [
      "rect",
      {
        width: "14",
        height: "20",
        x: "5",
        y: "2",
        rx: "2",
        ry: "2",
      },
    ],
    [
      "path",
      {
        d: "M12 18h.01",
      },
    ],
  ],
  "panel-right": [
    [
      "rect",
      {
        width: "18",
        height: "18",
        x: "3",
        y: "3",
        rx: "2",
      },
    ],
    [
      "path",
      {
        d: "M15 3v18",
      },
    ],
  ],
  sun: [
    [
      "circle",
      {
        cx: "12",
        cy: "12",
        r: "4",
        key: "4exip2",
      },
    ],
    [
      "path",
      {
        d: "M12 2v2",
        key: "tus03m",
      },
    ],
    [
      "path",
      {
        d: "M12 20v2",
        key: "1lh1kg",
      },
    ],
    [
      "path",
      {
        d: "m4.93 4.93 1.41 1.41",
        key: "149t6j",
      },
    ],
    [
      "path",
      {
        d: "m17.66 17.66 1.41 1.41",
        key: "ptbguv",
      },
    ],
    [
      "path",
      {
        d: "M2 12h2",
        key: "1t8f8n",
      },
    ],
    [
      "path",
      {
        d: "M20 12h2",
        key: "1q8mjw",
      },
    ],
    [
      "path",
      {
        d: "m6.34 17.66-1.41 1.41",
        key: "1m8zz5",
      },
    ],
    [
      "path",
      {
        d: "m19.07 4.93-1.41 1.41",
        key: "1shlcs",
      },
    ],
  ],
  moon: [
    [
      "path",
      {
        d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
        key: "kfwtm",
      },
    ],
  ],
  maximize: [
    [
      "path",
      {
        d: "M8 3H5a2 2 0 0 0-2 2v3",
        key: "1dcmit",
      },
    ],
    [
      "path",
      {
        d: "M21 8V5a2 2 0 0 0-2-2h-3",
        key: "1e4gt3",
      },
    ],
    [
      "path",
      {
        d: "M3 16v3a2 2 0 0 0 2 2h3",
        key: "wsl5sc",
      },
    ],
    [
      "path",
      {
        d: "M16 21h3a2 2 0 0 0 2-2v-3",
        key: "18trek",
      },
    ],
  ],
  minimize: [
    [
      "path",
      {
        d: "M8 3v3a2 2 0 0 1-2 2H3",
      },
    ],
    [
      "path",
      {
        d: "M21 8h-3a2 2 0 0 1-2-2V3",
      },
    ],
    [
      "path",
      {
        d: "M3 16h3a2 2 0 0 1 2 2v3",
      },
    ],
    [
      "path",
      {
        d: "M16 21v-3a2 2 0 0 1 2-2h3",
      },
    ],
  ],
  "rotate-cw": [
    [
      "path",
      {
        d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",
      },
    ],
    [
      "path",
      {
        d: "M21 3v5h-5",
      },
    ],
  ],
  search: [
    [
      "path",
      {
        d: "m21 21-4.34-4.34",
        key: "14j7rj",
      },
    ],
    [
      "circle",
      {
        cx: "11",
        cy: "11",
        r: "8",
        key: "4ej97u",
      },
    ],
  ],
  x: [
    [
      "path",
      {
        d: "M18 6 6 18",
        key: "1bl5f8",
      },
    ],
    [
      "path",
      {
        d: "m6 6 12 12",
        key: "d8bk6v",
      },
    ],
  ],
  menu: [
    [
      "path",
      {
        d: "M4 5h16",
      },
    ],
    [
      "path",
      {
        d: "M4 12h16",
      },
    ],
    [
      "path",
      {
        d: "M4 19h16",
      },
    ],
  ],
  bookmark: [
    [
      "path",
      {
        d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z",
      },
    ],
  ],
  check: [
    [
      "path",
      {
        d: "M20 6 9 17l-5-5",
      },
    ],
  ],
  copy: [
    [
      "rect",
      {
        width: "14",
        height: "14",
        x: "8",
        y: "8",
        rx: "2",
        ry: "2",
      },
    ],
    [
      "path",
      {
        d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
      },
    ],
  ],
  "code-xml": [
    [
      "path",
      {
        d: "m18 16 4-4-4-4",
      },
    ],
    [
      "path",
      {
        d: "m6 8-4 4 4 4",
      },
    ],
    [
      "path",
      {
        d: "m14.5 4-5 16",
      },
    ],
  ],
  download: [
    [
      "path",
      {
        d: "M12 15V3",
      },
    ],
    [
      "path",
      {
        d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",
      },
    ],
    [
      "path",
      {
        d: "m7 10 5 5 5-5",
      },
    ],
  ],
  expand: [
    [
      "path",
      {
        d: "m15 15 6 6",
      },
    ],
    [
      "path",
      {
        d: "m15 9 6-6",
      },
    ],
    [
      "path",
      {
        d: "M21 16v5h-5",
      },
    ],
    [
      "path",
      {
        d: "M21 8V3h-5",
      },
    ],
    [
      "path",
      {
        d: "M3 16v5h5",
      },
    ],
    [
      "path",
      {
        d: "m3 21 6-6",
      },
    ],
    [
      "path",
      {
        d: "M3 8V3h5",
      },
    ],
    [
      "path",
      {
        d: "M9 9 3 3",
      },
    ],
  ],
  "grid-2x2": [
    [
      "path",
      {
        d: "M12 3v18",
      },
    ],
    [
      "path",
      {
        d: "M3 12h18",
      },
    ],
    [
      "rect",
      {
        x: "3",
        y: "3",
        width: "18",
        height: "18",
        rx: "2",
      },
    ],
  ],
  "sliders-horizontal": [
    [
      "path",
      {
        d: "M10 5H3",
      },
    ],
    [
      "path",
      {
        d: "M12 19H3",
      },
    ],
    [
      "path",
      {
        d: "M14 3v4",
      },
    ],
    [
      "path",
      {
        d: "M16 17v4",
      },
    ],
    [
      "path",
      {
        d: "M21 12h-9",
      },
    ],
    [
      "path",
      {
        d: "M21 19h-5",
      },
    ],
    [
      "path",
      {
        d: "M21 5h-7",
      },
    ],
    [
      "path",
      {
        d: "M8 10v4",
      },
    ],
    [
      "path",
      {
        d: "M8 12H3",
      },
    ],
  ],
  layers: [
    [
      "path",
      {
        d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
        key: "zw3jo",
      },
    ],
    [
      "path",
      {
        d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
        key: "1wduqc",
      },
    ],
    [
      "path",
      {
        d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
        key: "kqbvx6",
      },
    ],
  ],
  "rotate-ccw": [
    [
      "path",
      {
        d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
        key: "1357e3",
      },
    ],
    [
      "path",
      {
        d: "M3 3v5h5",
        key: "1xhq8a",
      },
    ],
  ],
  play: [
    [
      "path",
      {
        d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
        key: "10ikf1",
      },
    ],
  ],
  link: [
    [
      "path",
      {
        d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",
        key: "1cjeqo",
      },
    ],
    [
      "path",
      {
        d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
        key: "19qd67",
      },
    ],
  ],
  "arrow-down": [
    [
      "path",
      {
        d: "M12 5v14",
        key: "s699le",
      },
    ],
    [
      "path",
      {
        d: "m19 12-7 7-7-7",
        key: "1idqje",
      },
    ],
  ],
};

export function icon(name) {
  // Official GitHub Invertocat; original viewBox and path from
  // https://brand.github.com/GitHub_Logos.zip (SVG/GitHub_Invertocat_Black.svg).
  // GitHub trademarks remain the property of GitHub, Inc. Used to link to our repo:
  // https://brand.github.com/foundations/logo#legal
  if (name === "github")
    return '<svg viewBox="0 0 98 96" fill="currentColor" stroke="none" aria-hidden="true"><path d="M41.4395 69.3848C28.8066 67.8535 19.9062 58.7617 19.9062 46.9902C19.9062 42.2051 21.6289 37.0371 24.5 33.5918C23.2559 30.4336 23.4473 23.7344 24.8828 20.959C28.7109 20.4805 33.8789 22.4902 36.9414 25.2656C40.5781 24.1172 44.4062 23.543 49.0957 23.543C53.7852 23.543 57.6133 24.1172 61.0586 25.1699C64.0254 22.4902 69.2891 20.4805 73.1172 20.959C74.457 23.543 74.6484 30.2422 73.4043 33.4961C76.4668 37.1328 78.0937 42.0137 78.0937 46.9902C78.0937 58.7617 69.1934 67.6621 56.3691 69.2891C59.623 71.3945 61.8242 75.9883 61.8242 81.252L61.8242 91.2051C61.8242 94.0762 64.2168 95.7031 67.0879 94.5547C84.4102 87.9512 98 70.6289 98 49.1914C98 22.1074 75.9883 6.69539e-07 48.9043 4.309e-07C21.8203 1.92261e-07 -1.9479e-07 22.1074 -4.3343e-07 49.1914C-6.20631e-07 70.4375 13.4941 88.0469 31.6777 94.6504C34.2617 95.6074 36.75 93.8848 36.75 91.3008L36.75 83.6445C35.4102 84.2188 33.6875 84.6016 32.1562 84.6016C25.8398 84.6016 22.1074 81.1563 19.4277 74.7441C18.375 72.1602 17.2266 70.6289 15.0254 70.3418C13.877 70.2461 13.4941 69.7676 13.4941 69.1934C13.4941 68.0449 15.4082 67.1836 17.3223 67.1836C20.0977 67.1836 22.4902 68.9063 24.9785 72.4473C26.8926 75.2227 28.9023 76.4668 31.2949 76.4668C33.6875 76.4668 35.2187 75.6055 37.4199 73.4043C39.0469 71.7773 40.291 70.3418 41.4395 69.3848Z"/></svg>';
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    (nodes[name] || nodes["layout-template"])
      .map(
        ([tag, attrs]) =>
          "<" +
          tag +
          " " +
          Object.entries(attrs)
            .map(([k, v]) => k + '="' + v + '"')
            .join(" ") +
          "/>",
      )
      .join("") +
    "</svg>"
  );
}
