// All drawings, as small SVG strings. Nothing here contains player input.

/** One object per room, on a 80 x 70 canvas. */
export const PROPS = {
  review: '<path class="a" d="M22 28h32l5 34H17z"/><path class="n" d="M54 34c14-2 14 18 3 19"/><path class="i" d="M33 20h10v8H33z"/><path class="n" d="M34 12q-4-4 0-8M43 12q-4-4 0-8"/>',
  filter: '<path class="w" d="M10 18h60v42H10z"/><path class="n" d="m10 18 30 24 30-24"/><circle class="a" cx="66" cy="18" r="9"/>',
  resume: '<path class="w" d="M20 6h28l14 14v44H20z"/><path class="n" d="M28 40h26M28 49h26M28 57h16"/><circle class="a" cx="34" cy="24" r="7"/>',
  tool: '<rect class="i" x="18" y="5" width="44" height="60" rx="6"/><path class="w" d="M25 12h30v13H25z"/><path class="a" d="M25 32h8v8h-8zM36 32h8v8h-8zM47 32h8v8h-8zM25 44h8v8h-8zM36 44h8v8h-8zM47 44h8v14h-8z"/>',
  swap: '<path class="w" d="M8 14h32v26q-16 20-32 0z"/><path class="n" d="M15 38q9 7 18 0M15 25h6M27 25h6"/><path class="a" d="M42 24h32v26q-16 20-32 0z"/><path class="n" d="M49 53q9-7 18 0M48 34l8 4M68 34l-8 4"/>',
  link: '<path class="i" d="M37 8h6v58h-6z"/><path class="w" d="M16 12h42l10 9-10 9H16z"/><path class="a" d="M64 36H26l-10 8 10 8h38z"/>',
  approve: '<path class="a" d="M32 8q8-6 16 0l-3 24h17v14H18V32h17z"/><path class="i" d="M14 50h52v10H14z"/>',
  memory: '<path class="a" d="M18 6h46v58H18z"/><path class="i" d="M18 6h9v58h-9z"/><path class="w" d="M34 16h22v14H34z"/><path class="n" d="M13 16h9M13 28h9M13 40h9M13 52h9"/>',
  colleague: '<rect class="w" x="6" y="26" width="28" height="24" rx="7"/><rect class="a" x="46" y="26" width="28" height="24" rx="7"/><path class="n" d="M20 26v-8M60 26v-8M14 37h2M24 37h2M54 37h2M64 37h2M30 10h20M44 5l6 5-6 5"/>',
  vault: '<rect class="i" x="12" y="6" width="56" height="54" rx="6"/><circle class="w" cx="40" cy="33" r="18"/><path class="n" d="M40 19v28M26 33h28M30 23l20 20M50 23 30 43"/><circle class="a" cx="40" cy="33" r="6"/>',
};
export const prop = (id) => `<svg viewBox="0 0 80 70" aria-hidden="true">${PROPS[id]}</svg>`;

/** The agent. mood: calm, fooled or safe. */
export const agent = (mood = 'calm') => `<svg class="agent ${mood}" viewBox="0 0 200 210" aria-hidden="true">
<ellipse class="shade" cx="100" cy="202" rx="62" ry="7"/>
<path class="n" d="M100 38V18"/><circle class="a" cx="100" cy="13" r="8"/>
<path class="w" d="M70 128h60l12 70H58z"/><path class="side" d="M112 128h18l12 70h-26z"/>
<path class="n" d="${mood === 'fooled' ? 'M66 142Q34 128 30 100M134 142q32-14 36-42' : 'M66 142q-26 12-22 38M134 142q26 12 22 38'}"/>
<rect class="w" x="34" y="38" width="132" height="92" rx="26"/><path class="side" d="M140 38q26 0 26 26v40q0 26-26 26h-10q18-6 18-26V64q0-20-18-26z"/>
<rect class="i" x="48" y="54" width="104" height="58" rx="16"/>
<g class="eyes">${{
    calm: '<circle cx="78" cy="78" r="9"/><circle cx="122" cy="78" r="9"/><path class="mouth" d="M88 97q12 8 24 0"/>',
    fooled: '<path class="mouth" d="m70 70 16 16m0-16L70 86M114 70l16 16m0-16-16 16M86 101q7-9 14 0t14 0"/>',
    safe: '<path class="mouth" d="M69 82q9-14 18 0M113 82q9-14 18 0M84 94q16 14 32 0"/>',
  }[mood]}</g>
${mood === 'safe' ? '<path class="a" d="M100 140l22 7v17q0 18-22 27-22-9-22-27v-17z"/><path class="n" d="m90 165 8 8 14-16"/>' : '<circle class="a" cx="100" cy="158" r="8"/>'}
</svg>`;
