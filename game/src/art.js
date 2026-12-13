// art.js — every illustration in the game, drawn as inline SVG.
// No image files, no network: gradients, silhouettes and glowing eyes.

let uid = 0;
const gid = () => `g${++uid}`;

// A card's art window: a hue-tinted night sky, a horizon, and one bold motif.
export function cardArt(card) {
  const h = card.hue;
  const g = gid();
  const motif = CARD_MOTIFS[card.art] || CARD_MOTIFS.flame;
  return `<svg viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="hsl(${h},62%,30%)"/>
        <stop offset="0.62" stop-color="hsl(${h},70%,17%)"/>
        <stop offset="1" stop-color="hsl(${h},72%,10%)"/>
      </linearGradient>
      <radialGradient id="${g}r" cx="0.5" cy="0.42" r="0.55">
        <stop offset="0" stop-color="hsl(${h},100%,82%)" stop-opacity="0.95"/>
        <stop offset="0.45" stop-color="hsl(${h},96%,58%)" stop-opacity="0.55"/>
        <stop offset="1" stop-color="hsl(${h},96%,50%)" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="200" height="130" fill="url(#${g})"/>
    <circle cx="100" cy="56" r="62" fill="url(#${g}r)"/>
    <circle cx="34" cy="24" r="1.8" fill="#fff" opacity="0.8"/><circle cx="166" cy="18" r="1.5" fill="#fff" opacity="0.7"/>
    <circle cx="148" cy="40" r="1.2" fill="#fff" opacity="0.6"/><circle cx="52" cy="46" r="1.2" fill="#fff" opacity="0.55"/>
    <path d="M0 112 L46 96 L88 108 L128 94 L168 106 L200 98 L200 130 L0 130 Z" fill="rgba(6,8,26,0.72)"/>
    ${motif(h)}
  </svg>`;
}

const flameShape = (cx, cy, s, h) => `
  <path d="M${cx} ${cy - 34 * s} C ${cx + 16 * s} ${cy - 10 * s}, ${cx + 15 * s} ${cy + 8 * s}, ${cx + 8 * s} ${cy + 20 * s}
           C ${cx + 3 * s} ${cy + 28 * s}, ${cx - 3 * s} ${cy + 28 * s}, ${cx - 8 * s} ${cy + 20 * s}
           C ${cx - 16 * s} ${cy + 6 * s}, ${cx - 12 * s} ${cy - 14 * s}, ${cx} ${cy - 34 * s} Z"
        fill="hsl(${h},98%,58%)"/>
  <path d="M${cx} ${cy - 14 * s} C ${cx + 8 * s} ${cy - 2 * s}, ${cx + 7 * s} ${cy + 10 * s}, ${cx} ${cy + 18 * s}
           C ${cx - 7 * s} ${cy + 10 * s}, ${cx - 8 * s} ${cy - 2 * s}, ${cx} ${cy - 14 * s} Z" fill="hsl(48,100%,84%)"/>`;

const CARD_MOTIFS = {
  flame: (h) => flameShape(100, 62, 1.25, h),
  everflame: (h) => flameShape(100, 60, 1.45, h) + `<circle cx="100" cy="62" r="46" fill="none" stroke="hsl(${h},95%,70%)" stroke-width="2.5" stroke-dasharray="5 7" opacity="0.85"/>`,
  core: (h) => flameShape(100, 64, 1.05, h) + `<circle cx="100" cy="62" r="40" fill="none" stroke="hsl(${h},90%,72%)" stroke-width="3" opacity="0.8"/>`,
  shield: (h) => `<path d="M100 22 L140 36 L140 72 C140 96 122 108 100 116 C78 108 60 96 60 72 L60 36 Z"
      fill="hsl(${h},58%,42%)" stroke="hsl(${h},85%,78%)" stroke-width="3.5"/>
    <path d="M100 34 L128 44 L128 70 C128 88 116 97 100 103 C84 97 72 88 72 70 L72 44 Z" fill="hsl(${h},64%,30%)"/>${flameShape(100, 66, 0.55, 34)}`,
  glass: (h) => `<path d="M100 18 L144 34 L144 74 C144 100 124 112 100 120 C76 112 56 100 56 74 L56 34 Z"
      fill="hsl(${h},80%,66%)" fill-opacity="0.38" stroke="hsl(${h},95%,84%)" stroke-width="3.5"/>
    <path d="M74 40 L96 100 M96 34 L118 96" stroke="hsl(${h},95%,88%)" stroke-width="4" opacity="0.55" stroke-linecap="round"/>`,
  ward: (h) => `<circle cx="100" cy="66" r="42" fill="none" stroke="hsl(${h},85%,76%)" stroke-width="3.5"/>
    <circle cx="100" cy="66" r="31" fill="none" stroke="hsl(${h},85%,70%)" stroke-width="2" stroke-dasharray="6 6"/>
    <path d="M100 38 L108 58 L129 58 L112 71 L118 92 L100 79 L82 92 L88 71 L71 58 L92 58 Z" fill="hsl(${h},90%,72%)"/>`,
  flask: (h) => `<rect x="92" y="24" width="16" height="14" rx="3" fill="#8a6a42"/>
    <path d="M93 38 L107 38 L118 66 C126 86 116 108 100 108 C84 108 74 86 82 66 Z" fill="hsl(${h},90%,52%)" fill-opacity="0.85" stroke="hsl(${h},95%,78%)" stroke-width="3"/>
    <circle cx="94" cy="84" r="5" fill="hsl(48,100%,84%)" opacity="0.9"/><circle cx="107" cy="94" r="3.6" fill="hsl(48,100%,84%)" opacity="0.8"/>
    <circle cx="102" cy="70" r="2.8" fill="#fff" opacity="0.85"/>`,
  twigs: (h) => `<path d="M58 108 L128 52 M70 112 L142 64 M52 96 L118 44" stroke="hsl(28,45%,32%)" stroke-width="7" stroke-linecap="round"/>
    ${flameShape(96, 58, 0.85, h)}${flameShape(126, 76, 0.55, h)}`,
  arc: (h) => `<path d="M34 104 A 78 78 0 0 1 166 104" fill="none" stroke="hsl(${h},98%,60%)" stroke-width="11" stroke-linecap="round"/>
    <path d="M52 104 A 56 56 0 0 1 148 104" fill="none" stroke="hsl(48,100%,80%)" stroke-width="6" stroke-linecap="round"/>
    ${flameShape(100, 34, 0.7, h)}`,
  wave: (h) => `<path d="M16 92 C44 56 70 116 100 78 C130 40 156 100 186 62 L186 118 L16 118 Z" fill="hsl(${h},95%,52%)" opacity="0.9"/>
    <path d="M16 104 C48 76 76 122 108 92 C136 66 158 106 186 82 L186 118 L16 118 Z" fill="hsl(42,100%,64%)" opacity="0.85"/>`,
  smoke: (h) => `<ellipse cx="78" cy="78" rx="42" ry="26" fill="hsl(${h},45%,72%)" opacity="0.55"/>
    <ellipse cx="122" cy="62" rx="46" ry="30" fill="hsl(${h},50%,80%)" opacity="0.5"/>
    <ellipse cx="100" cy="92" rx="52" ry="24" fill="hsl(${h},40%,62%)" opacity="0.55"/>${flameShape(100, 70, 0.6, 32)}`,
  shears: (h) => `<path d="M66 108 L132 34 M134 108 L68 34" stroke="hsl(${h},30%,82%)" stroke-width="7" stroke-linecap="round"/>
    <circle cx="62" cy="112" r="11" fill="none" stroke="hsl(${h},70%,62%)" stroke-width="6"/>
    <circle cx="138" cy="112" r="11" fill="none" stroke="hsl(${h},70%,62%)" stroke-width="6"/>
    ${flameShape(100, 40, 0.55, h)}`,
  boot: (h) => `<path d="M78 26 L108 26 L108 74 L142 92 L142 108 L72 108 L72 92 L78 84 Z" fill="hsl(${h},55%,34%)" stroke="hsl(${h},80%,66%)" stroke-width="3"/>
    ${flameShape(66, 100, 0.5, h)}${flameShape(146, 102, 0.42, h)}`,
  sparks: (h) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = (i / 8) * Math.PI * 2;
      const x1 = 100 + Math.cos(a) * 16, y1 = 64 + Math.sin(a) * 13;
      const x2 = 100 + Math.cos(a) * 46, y2 = 64 + Math.sin(a) * 38;
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="hsl(${h},100%,68%)" stroke-width="5" stroke-linecap="round"/>`;
    }).join('') + flameShape(100, 66, 0.62, h),
  sun: (h) => `<circle cx="100" cy="64" r="27" fill="hsl(${h},100%,64%)"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      return `<line x1="${100 + Math.cos(a) * 34}" y1="${64 + Math.sin(a) * 34}" x2="${100 + Math.cos(a) * 50}" y2="${64 + Math.sin(a) * 50}" stroke="hsl(${h},100%,70%)" stroke-width="6" stroke-linecap="round"/>`;
    }).join('')}`,
  dawn: (h) => `<path d="M44 104 A 56 56 0 0 1 156 104 Z" fill="hsl(${h},100%,66%)"/>
    <path d="M22 104 L178 104" stroke="hsl(${h},90%,76%)" stroke-width="5" stroke-linecap="round"/>
    <path d="M100 22 L100 38 M56 34 L66 47 M144 34 L134 47" stroke="hsl(${h},100%,78%)" stroke-width="6" stroke-linecap="round"/>`,
  sunfall: (h) => `<circle cx="100" cy="52" r="30" fill="hsl(${h},100%,66%)"/>
    <path d="M58 92 L76 74 L88 92 L100 72 L112 92 L124 74 L142 92 L142 112 L58 112 Z" fill="hsl(${h},95%,54%)"/>`,
  swing: (h) => `<path d="M44 30 A 66 66 0 0 1 158 88" fill="none" stroke="hsl(${h},98%,64%)" stroke-width="8" stroke-linecap="round" stroke-dasharray="3 12"/>
    <rect x="128" y="66" width="34" height="44" rx="7" fill="rgba(20,16,40,0.85)" stroke="hsl(${h},90%,70%)" stroke-width="3"/>
    ${flameShape(145, 90, 0.55, h)}`,
  heart: (h) => `<path d="M100 112 C58 84 52 52 72 38 C88 27 100 40 100 50 C100 40 112 27 128 38 C148 52 142 84 100 112 Z"
      fill="hsl(${h},82%,56%)" stroke="hsl(${h},95%,78%)" stroke-width="3"/>${flameShape(100, 68, 0.6, 34)}`,
  brand: (h) => `<circle cx="100" cy="64" r="40" fill="none" stroke="hsl(${h},95%,60%)" stroke-width="7"/>
    <path d="M100 30 L100 98 M70 48 L130 80 M130 48 L70 80" stroke="hsl(${h},98%,66%)" stroke-width="7" stroke-linecap="round"/>`,
  bellows: (h) => `<path d="M52 40 L124 58 L124 78 L52 96 Z" fill="hsl(28,48%,36%)" stroke="hsl(${h},70%,70%)" stroke-width="3"/>
    <path d="M124 58 L158 64 L158 72 L124 78 Z" fill="hsl(${h},60%,62%)"/>
    <path d="M52 40 L34 30 M52 96 L34 106" stroke="hsl(28,48%,30%)" stroke-width="8" stroke-linecap="round"/>`,
  mirror: (h) => `<ellipse cx="100" cy="60" rx="36" ry="44" fill="hsl(${h},85%,74%)" fill-opacity="0.5" stroke="hsl(${h},90%,84%)" stroke-width="4"/>
    <path d="M82 34 L104 86 M98 28 L118 74" stroke="#fff" stroke-width="5" opacity="0.65" stroke-linecap="round"/>
    <rect x="94" y="102" width="12" height="16" rx="4" fill="hsl(42,70%,52%)"/>`,
  phoenix: (h) => `<path d="M100 44 C84 22 52 18 34 34 C52 40 58 52 56 66 C70 58 84 62 92 74 L100 96 L108 74 C116 62 130 58 144 66 C142 52 148 40 166 34 C148 18 116 22 100 44 Z"
      fill="hsl(${h},95%,56%)"/>${flameShape(100, 76, 0.72, h)}`,
  hammer: (h) => `<rect x="58" y="30" width="84" height="34" rx="9" fill="hsl(${h},45%,52%)" stroke="hsl(${h},85%,80%)" stroke-width="3"/>
    <rect x="93" y="60" width="14" height="56" rx="6" fill="hsl(28,45%,34%)"/>
    <path d="M100 38 l4 9 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 Z" fill="hsl(48,100%,82%)"/>`,
};

// The lantern itself, for the title screen.
export function lanternArt(size = 150) {
  const g = gid();
  return `<svg viewBox="0 0 150 190" width="${size}" height="${size * 1.27}" aria-hidden="true">
    <defs><radialGradient id="${g}" cx="0.5" cy="0.55" r="0.55">
      <stop offset="0" stop-color="#fff6d8"/><stop offset="0.4" stop-color="#ffb347"/>
      <stop offset="0.78" stop-color="#ff7a3c" stop-opacity="0.55"/><stop offset="1" stop-color="#ff7a3c" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="75" cy="102" r="72" fill="url(#${g})"/>
    <path d="M75 6 a14 14 0 1 1 -0.1 0 M75 34 L75 48" stroke="#c9a86a" stroke-width="5" fill="none"/>
    <path d="M44 52 L106 52 L114 66 L36 66 Z" fill="#3a2c18"/>
    <rect x="40" y="66" width="70" height="88" rx="10" fill="rgba(255,190,90,0.16)" stroke="#c9a86a" stroke-width="4"/>
    <path d="M58 66 L58 154 M75 66 L75 154 M92 66 L92 154" stroke="#c9a86a" stroke-width="3" opacity="0.8"/>
    ${flameShape(75, 112, 1.35, 32)}
    <path d="M36 154 L114 154 L106 170 L44 170 Z" fill="#3a2c18"/>
  </svg>`;
}

// The player: a hooded keeper with a tall lantern staff.
export function keeperArt() {
  return `<svg viewBox="0 0 200 230" width="196" height="225" aria-hidden="true">
    <defs><radialGradient id="kp-glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#ffcf87" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="146" cy="66" r="58" fill="url(#kp-glow)"/>
    <path d="M62 226 L72 118 C74 92 84 76 100 76 C116 76 126 92 128 118 L138 226 Z" fill="#232a5e"/>
    <path d="M62 226 L72 118 C74 92 84 76 100 76 L100 226 Z" fill="#2c3570"/>
    <path d="M76 226 L84 140 L116 140 L124 226 Z" fill="#1a2050" opacity="0.65"/>
    <path d="M70 128 L130 128 L132 142 L68 142 Z" fill="#8a5a24"/>
    <rect x="94" y="128" width="14" height="14" rx="3" fill="#ffc95e"/>
    <circle cx="100" cy="58" r="27" fill="#f2c79b"/>
    <path d="M68 66 C66 34 82 20 100 20 C118 20 134 34 132 66 C124 48 114 42 100 42 C86 42 76 48 68 66 Z" fill="#31408a"/>
    <path d="M68 66 C60 92 64 112 74 124 L84 96 C76 88 72 78 68 66 Z" fill="#28336e"/>
    <path d="M132 66 C140 92 136 112 126 124 L116 96 C124 88 128 78 132 66 Z" fill="#28336e"/>
    <circle cx="91" cy="60" r="3.2" fill="#241a12"/><circle cx="109" cy="60" r="3.2" fill="#241a12"/>
    <path d="M92 73 Q100 78 108 73" stroke="#a86a42" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M124 108 C136 100 142 92 144 82" stroke="#f2c79b" stroke-width="11" fill="none" stroke-linecap="round"/>
    <line x1="146" y1="30" x2="146" y2="226" stroke="#6a4a22" stroke-width="6" stroke-linecap="round"/>
    <rect x="128" y="36" width="36" height="46" rx="7" fill="rgba(255,190,90,0.22)" stroke="#c9a86a" stroke-width="3.5"/>
    <path d="M124 36 L168 36 L160 24 L132 24 Z" fill="#3a2c18"/>
    ${flameShape(146, 62, 0.72, 32)}
    <path d="M74 108 C64 122 60 140 62 158" stroke="#2c3570" stroke-width="15" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// Enemy portraits: one silhouette family per creature, glowing eyes,
// rust / tide / brass palettes. Sized by the enemy's `scale`.
export function enemyArt(kind, scale = 1) {
  const w = Math.round(190 * scale);
  const body = ENEMY_BODIES[kind] || ENEMY_BODIES.hound;
  return `<svg viewBox="0 0 200 200" width="${w}" height="${w}" aria-hidden="true">${body}</svg>`;
}

const eyes = (x1, x2, y, color = '#ffd166', r = 4.4) =>
  `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>
   <circle cx="${x1}" cy="${y}" r="${r * 2.3}" fill="${color}" opacity="0.22"/><circle cx="${x2}" cy="${y}" r="${r * 2.3}" fill="${color}" opacity="0.22"/>`;

const ENEMY_BODIES = {
  hound: `
    <path d="M38 128 C30 96 52 74 92 72 L138 70 C158 70 172 84 174 102 L176 118 L150 122 L146 140 L128 140 L124 124 L78 126 L72 146 L52 146 L48 130 Z" fill="#5a4030"/>
    <path d="M38 128 C30 96 52 74 92 72 L110 71 L108 126 L78 126 L72 146 L52 146 L48 130 Z" fill="#6e4f38"/>
    <path d="M150 70 L138 44 L162 58 L176 40 L180 74 C172 66 160 66 150 70 Z" fill="#4a3426"/>
    <path d="M40 96 C22 88 14 70 20 54 C32 66 40 78 46 90 Z" fill="#4a3426"/>
    <circle cx="98" cy="98" r="17" fill="none" stroke="#c98a4a" stroke-width="6" stroke-dasharray="7 6"/>
    <circle cx="98" cy="98" r="6" fill="#8a5a24"/>
    <path d="M158 112 l6 12 6-12 6 12" stroke="#e8dcc0" stroke-width="4" fill="none" stroke-linejoin="round"/>
    ${eyes(152, 168, 92, '#ff9a3c', 4)}`,
  wraith: `
    <path d="M100 22 C132 22 150 52 148 92 L154 168 L132 146 L118 172 L100 148 L82 172 L68 146 L46 168 L52 92 C50 52 68 22 100 22 Z" fill="#2a5e6e" opacity="0.92"/>
    <path d="M100 22 C132 22 150 52 148 92 L150 130 C126 112 74 112 50 130 L52 92 C50 52 68 22 100 22 Z" fill="#35808f" opacity="0.85"/>
    <ellipse cx="100" cy="74" rx="34" ry="40" fill="#0e2c38"/>
    ${eyes(86, 114, 70, '#7df2e2', 5)}
    <ellipse cx="100" cy="96" rx="9" ry="14" fill="#06202a"/>
    <path d="M52 108 C34 118 26 134 30 150 C44 140 52 128 56 116 Z" fill="#2a5e6e"/>
    <path d="M148 108 C166 118 174 134 170 150 C156 140 148 128 144 116 Z" fill="#2a5e6e"/>
    <circle cx="66" cy="150" r="4" fill="#7df2e2" opacity="0.7"/><circle cx="138" cy="158" r="3" fill="#7df2e2" opacity="0.6"/>`,
  spider: `
    <path d="M62 96 L22 66 M64 112 L16 104 M66 128 L28 152 M138 96 L178 66 M136 112 L184 104 M134 128 L172 152" stroke="#3a3358" stroke-width="9" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="112" r="46" fill="#453d6e"/>
    <circle cx="100" cy="112" r="46" fill="none" stroke="#8a7fd8" stroke-width="3" stroke-dasharray="10 8"/>
    <circle cx="100" cy="66" r="27" fill="#554a86"/>
    <circle cx="100" cy="112" r="19" fill="#2c2650"/>
    <path d="M100 93 L100 131 M81 112 L119 112 M87 99 L113 125 M113 99 L87 125" stroke="#c9a86a" stroke-width="5" stroke-linecap="round"/>
    ${eyes(88, 112, 62, '#ff6a6a', 5)}${eyes(76, 124, 76, '#ff6a6a', 3.4)}
    <path d="M88 84 l5 14 6-11 6 11 5-14" stroke="#e8dcc0" stroke-width="4" fill="none" stroke-linejoin="round"/>`,
  imp: `
    <path d="M64 176 C60 132 72 106 100 104 C128 106 140 132 136 176 Z" fill="#7a2e1e"/>
    <circle cx="100" cy="76" r="36" fill="#9c3d24"/>
    <path d="M72 52 C54 40 46 22 52 8 C66 22 76 34 80 46 Z" fill="#e8cfa0"/>
    <path d="M128 52 C146 40 154 22 148 8 C134 22 124 34 120 46 Z" fill="#e8cfa0"/>
    <path d="M64 82 L38 70 L58 98 Z" fill="#7a2e1e"/><path d="M136 82 L162 70 L142 98 Z" fill="#7a2e1e"/>
    ${eyes(86, 114, 72, '#ffe08a', 5.4)}
    <path d="M82 94 Q100 106 118 94 L112 106 L104 96 L96 106 L88 96 Z" fill="#f2e4c4"/>
    <path d="M66 128 C48 138 42 154 48 168 M134 128 C152 138 158 154 152 168" stroke="#7a2e1e" stroke-width="13" fill="none" stroke-linecap="round"/>
    ${flameShape(100, 148, 0.8, 26)}`,
  archer: `
    <path d="M70 186 L78 108 C80 88 88 78 100 78 C112 78 120 88 122 108 L130 186 Z" fill="#2e4a44"/>
    <circle cx="100" cy="56" r="25" fill="#cfe8dd" opacity="0.92"/>
    <path d="M72 62 C70 32 84 20 100 20 C116 20 130 32 128 62 C120 44 112 38 100 38 C88 38 80 44 72 62 Z" fill="#1e3630"/>
    ${eyes(91, 109, 58, '#7df2c8', 3.8)}
    <path d="M146 26 C172 62 172 122 146 158" stroke="#8a6a42" stroke-width="7" fill="none" stroke-linecap="round"/>
    <line x1="146" y1="26" x2="146" y2="158" stroke="#d8e8e0" stroke-width="2.4"/>
    <line x1="104" y1="92" x2="150" y2="92" stroke="#c9a86a" stroke-width="5" stroke-linecap="round"/>
    <path d="M150 92 l-14 -7 M150 92 l-14 7" stroke="#e8f4ee" stroke-width="4" stroke-linecap="round"/>
    <path d="M118 96 C130 94 138 93 144 92 M82 104 C92 98 98 95 104 92" stroke="#cfe8dd" stroke-width="10" fill="none" stroke-linecap="round"/>`,
  bell: `
    <path d="M100 18 L100 40" stroke="#6a5a3a" stroke-width="8"/>
    <path d="M100 36 C132 36 146 66 146 104 L158 140 L42 140 L54 104 C54 66 68 36 100 36 Z" fill="#5e6e5a"/>
    <path d="M100 36 C132 36 146 66 146 104 L150 122 C118 106 82 106 50 122 L54 104 C54 66 68 36 100 36 Z" fill="#71856c"/>
    <path d="M42 140 L158 140 L164 156 L36 156 Z" fill="#48563f"/>
    <circle cx="100" cy="168" r="14" fill="#3a4633"/>
    <path d="M64 66 C58 88 58 108 64 126 M136 66 C142 88 142 108 136 126" stroke="#39452f" stroke-width="5" fill="none" opacity="0.7"/>
    ${eyes(82, 118, 92, '#c8f2a8', 5)}
    <path d="M84 116 Q100 108 116 116" stroke="#26301f" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="52" r="4" fill="#9fd8c8" opacity="0.8"/><circle cx="146" cy="76" r="3.4" fill="#9fd8c8" opacity="0.7"/>`,
  golem: `
    <path d="M52 186 L58 104 L142 104 L148 186 Z" fill="#4e4a63"/>
    <path d="M58 104 L142 104 L138 140 L62 140 Z" fill="#5e5978"/>
    <rect x="70" y="44" width="60" height="52" rx="12" fill="#5e5978"/>
    <path d="M34 104 C22 132 24 158 36 178 L58 172 C50 148 50 126 56 108 Z" fill="#453f5c"/>
    <path d="M166 104 C178 132 176 158 164 178 L142 172 C150 148 150 126 144 108 Z" fill="#453f5c"/>
    <circle cx="100" cy="146" r="24" fill="#2c2844"/>
    <circle cx="100" cy="146" r="24" fill="none" stroke="#c9a86a" stroke-width="7" stroke-dasharray="9 7"/>
    <circle cx="100" cy="146" r="8" fill="#ffb347"/>
    ${eyes(86, 114, 68, '#ffb347', 5)}
    <path d="M84 86 L116 86" stroke="#2c2844" stroke-width="6" stroke-linecap="round"/>
    <circle cx="52" cy="96" r="15" fill="none" stroke="#8a7a4a" stroke-width="6" stroke-dasharray="6 5"/>
    <circle cx="148" cy="96" r="15" fill="none" stroke="#8a7a4a" stroke-width="6" stroke-dasharray="6 5"/>`,
  widow: `
    <path d="M58 108 L18 78 M60 126 L14 122 M64 142 L30 170 M142 108 L182 78 M140 126 L186 122 M136 142 L170 170" stroke="#2c2138" stroke-width="9" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="128" rx="48" ry="42" fill="#3a2c4e"/>
    <circle cx="100" cy="128" r="30" fill="#f2e4c4"/>
    <circle cx="100" cy="128" r="30" fill="none" stroke="#c9a86a" stroke-width="3"/>
    <path d="M100 128 L100 106 M100 128 L116 136" stroke="#3a2c4e" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="76" r="28" fill="#4a3866"/>
    <path d="M76 58 C84 40 116 40 124 58 L118 70 C108 60 92 60 82 70 Z" fill="#2c2138"/>
    ${eyes(88, 112, 74, '#e8a8ff', 5)}${eyes(78, 122, 88, '#e8a8ff', 3.2)}
    <path d="M90 92 l4 12 6-9 6 9 4-12" stroke="#f2e4c4" stroke-width="4" fill="none" stroke-linejoin="round"/>`,
  extinguisher: `
    <path d="M48 190 L60 96 C64 66 78 50 100 50 C122 50 136 66 140 96 L152 190 Z" fill="#1c2438"/>
    <path d="M60 96 C64 66 78 50 100 50 L100 190 L48 190 Z" fill="#242f4a"/>
    <ellipse cx="100" cy="44" rx="34" ry="30" fill="#d8dde8"/>
    <path d="M66 44 C66 20 82 8 100 8 C118 8 134 20 134 44 C122 30 78 30 66 44 Z" fill="#2c3852"/>
    ${eyes(86, 114, 46, '#7dc8f2', 5.2)}
    <path d="M88 64 Q100 58 112 64" stroke="#5a6a8a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <path d="M138 104 C158 96 168 82 170 64" stroke="#242f4a" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M170 64 L186 30 L196 34 L182 70 Z" fill="#8a94a8"/>
    <path d="M186 30 C196 18 198 8 194 0 C186 10 182 20 186 30 Z" fill="#b8e2f8" opacity="0.9"/>
    <path d="M62 104 C46 118 40 140 46 162" stroke="#1c2438" stroke-width="17" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="128" r="21" fill="#0e1424"/>
    <circle cx="100" cy="128" r="21" fill="none" stroke="#5a7aa8" stroke-width="3.5"/>
    <path d="M100 112 C108 122 108 134 100 142 C92 134 92 122 100 112 Z" fill="#3a5a7a"/>
    <path d="M74 84 L126 84" stroke="#5a7aa8" stroke-width="4" opacity="0.7"/>`,
};

// Sunken arches and a flooded floor behind the fighters.
export function arenaArches() {
  const arch = (x, w, h, o) => `
    <path d="M${x} 460 L${x} ${460 - h} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${460 - h} L${x + w} 460 Z"
          fill="rgba(24,32,78,${o})" stroke="rgba(140,150,220,${o + 0.18})" stroke-width="3"/>`;
  return `<svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    ${arch(60, 190, 300, 0.34)}${arch(320, 230, 360, 0.26)}${arch(640, 230, 360, 0.26)}${arch(940, 190, 300, 0.34)}
    <circle cx="600" cy="86" r="46" fill="rgba(220,228,255,0.14)"/>
    <circle cx="600" cy="86" r="46" fill="none" stroke="rgba(200,210,255,0.4)" stroke-width="3"/>
    <path d="M600 40 L600 132 M554 86 L646 86 M568 54 L632 118 M632 54 L568 118" stroke="rgba(200,210,255,0.32)" stroke-width="3"/>
    <ellipse cx="600" cy="446" rx="560" ry="26" fill="rgba(63,216,199,0.10)"/>
    <path d="M120 438 q40 -8 80 0 M420 450 q40 -8 80 0 M760 440 q40 -8 80 0 M980 452 q40 -8 80 0"
          stroke="rgba(140,230,220,0.35)" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}
