// @ts-check
// Five scalable style studies. All colour and shape changes stay inside the posters.
/** @param {string} style */
export function styleArt(style) {
  let art;
  switch (style) {
    case "natural":
      art = `<circle cx="165" cy="60" r="33" fill="#ffefae"/>
        <path fill="#a1bf86" d="M0 65Q50 45 128 101T240 92V180H0Z"/>
        <path fill="#538979" d="M0 148Q80 151 162 94T240 56V180H0Z"/>
        <path fill="#205c52" d="M0 85Q46 92 116 133T240 145V180H0Z"/>
        <path fill="#103e39" d="M0 158Q78 159 180 125T240 117V180H0Z"/>`;
      break;
    case "technology":
      art = `<g fill="none" stroke-width="1.4">${Array.from({length: 34}, (_, i) =>
        `<ellipse cx="120" cy="90" rx="102" ry="${16+i}" transform="rotate(${i*3-75} 120 90)" stroke="hsl(${182+3*i} 95% 70%)"/>`).join("")}</g>`;
      break;
    case "editorial":
      art = `<g transform="rotate(-18 120 90)" fill="#212020">
        <circle cx="175" cy="45" r="62" fill="#fa5036"/>
        <path d="M64 171v-6l15-4-13-42H20L6 160l17 5v6h-50v-6l22-5L43 17h20l48 144 15 4v6ZM23 110h40L43 46z" fill-rule="evenodd" transform="translate(36)"/>
        <path d="M163 150a23 23 0 1 1 46 0 23 23 0 1 1-46 0"/></g>`;
      break;
    case "enterprise":
      art = `<defs><linearGradient id="atlas-bars" x2="0" y2="1"><stop stop-color="#a9e7ff"/><stop offset="1" stop-color="#4a64fd"/></linearGradient></defs>
        <g transform="skewY(-24)">${Array.from({length: 7}, (_, i) =>
          `<rect x="${i*38-10}" y="${[134,98,118,62,112,84,50][i]}" width="33" height="220" rx="4" fill="url(#atlas-bars)"/>`).join("")}</g>`;
      break;
    default:
      art = `<defs><linearGradient id="atlas-paper" x2=".87" y2=".5"><stop stop-color="#797979"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>
        <g fill="url(#atlas-paper)">${Array.from({length: 14}, (_, i) =>
          `<circle cx="${50+i*11}" cy="${124-i*5}" r="59"/>`).join("")}</g>`;
  }
  return `<svg aria-hidden="true" viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice">${art}</svg>`;
}
