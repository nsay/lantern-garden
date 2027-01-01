// Shared lighting is defined once in the wardrobe's SVG palette.
const star = '<path fill="#ffe08c" d="M0-6 1.6-2 6 0 1.6 1.5 0 6-1.6 1.5-6 0-1.6-2Z"/>';
const shirt = '<path fill="var(--fabric)" d="M23 9 11 14 3 28Q6 33 15 34L18 28 16 54Q32 59 48 54L46 28 49 34Q58 33 61 28L53 14 41 9Z"/>';
const collar = '<path fill="#fff4df" d="M22 9 Q32 15 42 9 Q40 22 32 16 Q24 22 22 9"/>';
const pants = '<path fill="var(--fabric)" d="M13 8Q32 11 51 8L56 54Q48 59 37 56L32 29 27 56Q16 59 8 54Z"/><path fill="none" stroke="#fff" opacity=".32" stroke-width="2" d="M14 14Q32 17 50 14M12 20Q22 22 22 15M42 15Q42 22 52 20M10 50L27 52M37 52L54 50"/><circle cx="32" cy="12" r="2" fill="#ffce81"/>';
const boot = '<path fill="#613c32" d="M3 44H31V49Q30 54 7 52Q2 52 3 44"/><path fill="var(--fabric)" d="M10 14H30V45Q29 50 5 48Q0 46 4 38Q6 34 11 33Z"/><rect x="8" y="12" width="24" height="9" rx="4" fill="var(--fabric)"/><path d="M7 40Q8 37 13 37" fill="none" stroke="#fff" stroke-width="3" opacity=".4"/>';
const garments = {
  shirt: shirt + collar + '<path d="M35 29H43V36Q39 40 35 36Z" fill="#fff" opacity=".27"/>',
  pants,
  shoes: boot + '<g transform="translate(64 2) scale(-1 1)">' + boot + '</g>',
  dress: '<path fill="var(--fabric)" d="M24 5 13 9 6 21Q9 26 17 26L20 20 21 26Q10 38 6 54Q32 64 58 54Q54 38 43 26L44 20 47 26Q55 26 58 21L51 9 40 5Z"/><path fill="#331b40" opacity=".17" d="M22 28 14 56 20 57ZM42 28 44 57 50 56ZM32 29 28 58H36Z"/><path d="M20 26H44" stroke="#fff" opacity=".4" stroke-width="3"/><g transform="translate(0 -4)">' + collar + '</g>',
};

const extras = {
  None: '<g stroke="#ffe8ba" stroke-width="5" fill="none"><circle cx="32" cy="32" r="22"/><path d="M16 48 48 16"/></g>',
  Sprout: '<path d="M32 55Q35 40 26 31L35 26" fill="none" stroke="#81a342" stroke-width="6"/><path fill="url(#leaf)" d="M31 37Q6 43 3 17Q28 13 31 37M32 32Q32 6 61 7Q60 33 32 32"/><path stroke="#628641" stroke-width="2" fill="none" d="M14 25 31 37M32 32 51 16"/>',
  Sunhat: '<g transform="rotate(-12 32 32)"><ellipse cx="32" cy="41" rx="31" ry="12" fill="url(#straw)"/><path fill="url(#straw)" d="M12 39Q11 10 32 10T52 39Q32 47 12 39"/><path fill="#e77760" d="M12 30Q32 36 52 30V38Q32 45 12 38Z"/></g>',
  Bow: '<path fill="url(#ribbon)" d="M32 32Q4 0 4 28T32 35Q60 59 60 28T32 32M30 33 14 51 24 49 28 56 32 39 38 56 42 49 52 51 35 33Z"/><circle fill="#ffaf95" cx="32" cy="31" r="8"/>',
  Cap: '<rect x="18" y="26" width="28" height="30" rx="10" fill="url(#ivory)"/><path fill="url(#ribbon)" d="M2 36C4-4 60-4 62 36Q62 44 32 43T2 36"/><g fill="#fff5d5"><circle cx="31" cy="14" r="6"/><circle cx="15" cy="29" r="6"/><circle cx="48" cy="32" r="7"/></g>',
  "Bunny ears": '<path stroke="#ffe1b5" stroke-width="7" fill="none" d="M11 59C11 29 53 29 53 59"/>' + [-1,1].map(side => `<g transform="translate(${32 + 14 * side} 22) rotate(${side * 20})"><ellipse rx="10" ry="21" fill="url(#ivory)"/><ellipse rx="5" ry="15" fill="#f69389"/></g>`).join(""),
  "Blue plume": '<path fill="#619deb" d="M6 40Q3 18 32 18T58 42Z"/><ellipse cx="32" cy="43" rx="30" ry="9" fill="#284983"/><path fill="#adf3ff" d="M41 36Q35 10 61 4L57 16 49 20 56 20Q53 31 41 36"/><circle cx="41" cy="35" r="5" fill="#ffc852"/>',
  Glasses: '<g fill="#ffffff30" stroke="#f3b480" stroke-width="4"><circle cx="16" cy="33" r="13"/><circle cx="48" cy="33" r="13"/><path d="M29 32Q32 29 35 32M1 27H5M59 27H63" fill="none"/></g>',
  Scarf: '<path fill="url(#ribbon)" d="M17 22H36L26 59 10 54Z"/><rect x="5" y="10" width="54" height="26" rx="12" fill="url(#ribbon)"/><path d="M8 21Q30 30 56 19M13 47 28 52" stroke="#ffab91" stroke-width="3" fill="none"/>',
  Daisy: '<use href="#daisy" width="64" height="64"/>',
};

function hairstyle(style) {
  const curls = style === "Curls" ? Array.from({ length: 7 }, (_, i) =>
    `<circle cx="${11 + i * 7}" cy="${17 + (3-i)**2}" r="8"/>`).join("") : "";
  const buns = style === "Buns" ? '<circle cx="12" cy="16" r="11"/><circle cx="52" cy="16" r="11"/>' : "";
  const bob = style === "Bob" ? '<path d="M6 28Q6 8 32 8T58 28V54Q32 61 6 54Z"/>' : "";
  return `<g fill="url(#locks)">${buns}${bob}<ellipse cx="32" cy="32" rx="25" ry="24"/></g>
    <ellipse cx="32" cy="38" rx="21" ry="20" fill="url(#complexion)"/>
    <g fill="url(#locks)"><path d="M8 36Q4 10 32 9Q60 10 56 36Q42 34 38 21Q32 34 8 36"/>${curls}</g>
    <g fill="#35252f"><ellipse cx="24" cy="39" rx="2.6" ry="3.8"/><ellipse cx="40" cy="39" rx="2.6" ry="3.8"/></g>
    <path d="M29 46Q32 49 35 46" stroke="#713a37" stroke-width="1.6" fill="none"/>`;
}

function artwork(field, label, value) {
  if (field === "style") return hairstyle(label);
  const swatch = '<circle cx="32" cy="32" r="28" fill="var(--fabric)"/>';
  if (field === "skin") return swatch;
  if (field === "hair") return swatch + `<g fill="none" stroke-width="3">
    <path stroke="#fff" opacity=".19" d="M7 32Q14 19 31 15L42 8M10 42Q16 30 30 26T50 13"/>
    <path stroke="#271321" opacity=".18" d="M16 51Q21 40 37 35T56 21M27 58Q31 48 46 43L58 34"/>
  </g>`;
  if (field === "dress" && value === null) return `<g style="--fabric:#486693" transform="translate(12 23) scale(.63)">${pants}</g><g style="--fabric:#85bcaa" transform="translate(12 0) scale(.63)">${shirt}${collar}</g>`;
  if (label === "Starlight") return garments.dress + [[24,36],[41,45],[23,51],[34,20]].map(([x,y]) => `<g transform="translate(${x} ${y}) scale(.7)">${star}</g>`).join("");
  return garments[field] ?? extras[label];
}

export function wardrobeIcon(field, label, value) {
  const icon = artwork(field, label, value);
  if (!icon) return null;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", "0 0 64 64");
  if (typeof value === "number") {
    const id = `fabric-${field}-${value}`;
    const color = "#" + value.toString(16).padStart(6, "0");
    svg.innerHTML = `<defs><radialGradient id="${id}" cx=".36" cy=".24" r=".78">
      <stop stop-color="color-mix(in srgb, ${color}, white 32%)"/>
      <stop offset=".55" stop-color="${color}"/>
      <stop offset="1" stop-color="color-mix(in srgb, ${color}, black 23%)"/>
    </radialGradient></defs>`;
    svg.style.setProperty("--fabric", `url(#${id})`);
  }
  svg.insertAdjacentHTML("beforeend", icon);
  return svg;
}
