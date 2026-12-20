// @ts-check

// Original diagrams for the four prompt templates, independent of filter order.
/** @type {Record<string, string>} */
const drawings = {
  "visual-quality": `
    <g transform="rotate(-10 90 60)">
      <rect x="40" y="25" width="103" height="76" rx="6" fill="#fff"/>
      <path d="M52 40h36m-36 48h63" stroke-width="4"/>
      <circle cx="92" cy="62" r="21" fill="#c6f56a"/>
      <path d="M92 42q1 19 19 20-18 1-19 20-1-19-19-20 18-1 19-20Z" fill="currentColor"/>
    </g>
    <path d="M140 65l29 21-14 1-7 14z" fill="#2758ff"/> `,
  "marketing-website": `
    <g transform="rotate(8 90 60)">
      <rect x="26" y="14" width="128" height="90" rx="8" fill="#fff"/>
      <path d="M26 30h128M34 22h1m5 0h1m5 0h1M39 52h37M39 61h28"/>
      <rect x="38" y="75" width="27" height="8" rx="4" fill="currentColor"/>
      <path d="M87 39h57v55H87z" fill="#ffb991"/>
      <path d="M120 35l23 59h-46Z" fill="#2854ff"/>
      <circle cx="132" cy="65" r="16" fill="#c6f56a"/>
    </g>`,
  "application-ui": `
    <rect x="27" y="15" width="126" height="92" rx="8" fill="#fff"/>
    <path d="M60 15v92M36 28h13M36 43h10M36 53h13M36 63h9"/>
    <rect x="72" y="25" width="32" height="20" rx="3" fill="#bca9ff"/>
    <rect x="111" y="25" width="32" height="20" rx="3" fill="#ffd0ac"/>
    <rect x="77" y="54" width="89" height="44" rx="5" fill="#c6f56a"/>
    <path d="M88 86l19-18 14 10 14-14 8 8 11-10" stroke-width="3"/>`,
  "interface-reuse": `
    <g transform="rotate(-14 90 60)">
      <rect x="31" y="17" width="81" height="78" rx="8" fill="#bca9ff"/>
      <circle cx="53" cy="39" r="11" fill="currentColor"/>
    </g>
    <g transform="rotate(10 90 60)">
      <rect x="80" y="20" width="72" height="78" rx="8" fill="#fff"/>
      <circle cx="101" cy="42" r="11" fill="#2758ff"/>
      <circle cx="127" cy="42" r="11" fill="#ffb991"/>
      <path d="M92 66h44M92 76h31"/>
    </g>
    <path d="M34 80q9 26 42 20m-10-9 11 9-10 12" stroke-width="4" fill="none"/>`,
};

/** @param {string} id */
export function promptArt(id) {
  if (!Object.hasOwn(drawings, id)) return "";
  return `<div class="prompt-art" aria-hidden="true"><svg viewBox="0 0 180 122" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${drawings[id]}</svg></div>`;
}
