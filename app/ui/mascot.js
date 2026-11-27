// Gấu Bông: mascot vẽ bằng SVG để đổi biểu cảm.
// Lông caramel sữa, má hồng phấn. Khóa Đức: khăn lavender + mũ len. Khóa Anh: khăn xanh trời + ba lô.

const FUR = '#E2B98F', FUR_DARK = '#C9976A', MUZZLE = '#F6E3CC', CHEEK = '#F7B6CF', INK = '#3A3550';

function eyes(mood) {
  if (mood === 'sleepy') return `<path d="M42 58q6 4 12 0M74 58q6 4 12 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (mood === 'celebrate') return `<path d="M42 60q6-8 12 0M74 60q6-8 12 0" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  return `<circle cx="48" cy="58" r="4.6" fill="${INK}"/><circle cx="80" cy="58" r="4.6" fill="${INK}"/><circle cx="49.6" cy="56.4" r="1.4" fill="#fff"/><circle cx="81.6" cy="56.4" r="1.4" fill="#fff"/>`;
}

function mouth(mood) {
  switch (mood) {
    case 'sad': return `<path d="M58 80q6-5 12 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'sleepy': return `<ellipse cx="64" cy="80" rx="3" ry="3.6" fill="${INK}"/>`;
    case 'celebrate': return `<path d="M55 74q9 13 18 0Z" fill="${INK}"/><path d="M59 79q5 4 10 0" fill="#F7B6CF"/>`;
    case 'cheer': return `<path d="M56 75q8 9 16 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    default: return `<path d="M58 76q6 6 12 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
}

function extras(mood) {
  if (mood === 'sleepy') return `<text x="98" y="30" font-family="Baloo 2, sans-serif" font-size="16" font-weight="800" fill="#7B66C9">z</text><text x="108" y="18" font-family="Baloo 2, sans-serif" font-size="12" font-weight="800" fill="#B9A8E8">z</text>`;
  if (mood === 'celebrate') return `<path d="M16 34l4 4M112 34l-4 4M10 54h6M112 54h6" stroke="#F7B6CF" stroke-width="3" stroke-linecap="round"/>`;
  if (mood === 'sad') return `<path d="M88 62q2 6 0 9q-3-3 0-9Z" fill="#BFE0F5"/>`;
  return '';
}

function arms(mood) {
  if (mood === 'celebrate' || mood === 'cheer') {
    return `<ellipse cx="26" cy="92" rx="9" ry="15" fill="${FUR}" transform="rotate(35 26 92)"/><ellipse cx="102" cy="92" rx="9" ry="15" fill="${FUR}" transform="rotate(-35 102 92)"/>`;
  }
  return `<ellipse cx="32" cy="104" rx="9" ry="13" fill="${FUR}"/><ellipse cx="96" cy="104" rx="9" ry="13" fill="${FUR}"/>`;
}

// Đồ mua bằng mật ong (xem core/rewards.js)
export const HATS = {
  bow: `<path d="M100 22l-13-8v16Z" fill="#F7B6CF"/><path d="M100 22l13-8v16Z" fill="#F7B6CF"/><path d="M100 22l-13-8M100 22l13-8" stroke="#E58DB1" stroke-width="1.5"/><circle cx="100" cy="22" r="4.5" fill="#E58DB1"/>`,
  flower: [[34, 36], [44, 28], [56, 24], [72, 24], [84, 28], [94, 36]].map(([x, y], i) =>
    `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<circle r="3.6" cx="${(4 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(4 * Math.sin(a * Math.PI / 180)).toFixed(1)}" fill="${['#FFFFFF', '#F7B6CF', '#FFF0B3'][i % 3]}"/>`).join('')}<circle r="2.4" fill="#F2C94C"/></g>`).join('') + `<path d="M38 34q26-16 52 0" stroke="#8FCB9B" stroke-width="2" fill="none"/>`,
  glasses: `<circle cx="48" cy="58" r="10" fill="#BFE0F5" fill-opacity=".25" stroke="${INK}" stroke-width="2.6"/><circle cx="80" cy="58" r="10" fill="#BFE0F5" fill-opacity=".25" stroke="${INK}" stroke-width="2.6"/><path d="M58 57q6-4 12 0M38 56l-8-3M90 56l8-3" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
  headphones: `<path d="M26 60q0-44 38-44t38 44" stroke="#9C88DC" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="18" y="52" width="14" height="22" rx="6" fill="#B9A8E8"/><rect x="96" y="52" width="14" height="22" rx="6" fill="#B9A8E8"/><circle cx="25" cy="63" r="3" fill="#F7B6CF"/><circle cx="103" cy="63" r="3" fill="#F7B6CF"/>`,
  party: `<path d="M50 30l18-30 16 30Z" fill="#BFE0F5"/><path d="M50 30l18-30 16 30" stroke="#8CC6EA" stroke-width="1.5" fill="none"/><circle cx="62" cy="20" r="2.6" fill="#F7B6CF"/><circle cx="72" cy="12" r="2.4" fill="#FFF0B3"/><circle cx="74" cy="24" r="2.6" fill="#B9A8E8"/><circle cx="68" cy="1" r="5" fill="#F7B6CF"/>`,
  crown: `<path d="M42 32l4-20 10 12 8-16 8 16 10-12 4 20Z" fill="#F7D774" stroke="#D9A93A" stroke-width="2" stroke-linejoin="round"/><circle cx="64" cy="22" r="3" fill="#F7B6CF"/><circle cx="51" cy="26" r="2.2" fill="#BFE0F5"/><circle cx="77" cy="26" r="2.2" fill="#B9A8E8"/>`,
};

let defaultHat = null;
export function setMascotHat(id) { defaultHat = HATS[id] ? id : null; }

function accessory(course, hat) {
  if (course === 'en') {
    // khăn xanh trời + quai ba lô
    return `<path d="M90 92l12 26" stroke="#3E8DBF" stroke-width="5" stroke-linecap="round"/>
      <path d="M38 92q26 12 52 0l-2 9q-24 10-48 0Z" fill="#BFE0F5"/>
      <path d="M78 98l6 18 8-3-6-16Z" fill="#8CC6EA"/>`;
  }
  // khăn lavender + mũ len (đội đồ mua thì cất mũ len)
  return `<path d="M38 92q26 12 52 0l-2 9q-24 10-48 0Z" fill="#B9A8E8"/>
    <path d="M78 98l6 18 8-3-6-16Z" fill="#9C88DC"/>` + (hat && hat !== 'glasses' && hat !== 'bow' ? '' : `
    <path d="M36 40q28-26 56 0q-28-6-56 0Z" fill="#B9A8E8"/>
    <path d="M36 40q28-8 56 0" stroke="#E6DEFA" stroke-width="3" fill="none"/>
    <circle cx="64" cy="16" r="6" fill="#E6DEFA"/>`);
}

export function mascotSvg({ mood = 'happy', course = 'de', label = 'Gấu Bông', hat = defaultHat } = {}) {
  return `<svg viewBox="0 -6 128 134" role="img" aria-label="${label}">
    <ellipse cx="64" cy="122" rx="34" ry="4" fill="#3A3550" opacity=".08"/>
    <circle cx="30" cy="34" r="14" fill="${FUR}"/><circle cx="30" cy="34" r="7" fill="${CHEEK}"/>
    <circle cx="98" cy="34" r="14" fill="${FUR}"/><circle cx="98" cy="34" r="7" fill="${CHEEK}"/>
    <ellipse cx="64" cy="108" rx="30" ry="18" fill="${FUR}"/>
    <ellipse cx="64" cy="112" rx="16" ry="10" fill="${MUZZLE}"/>
    ${arms(mood)}
    <circle cx="64" cy="62" r="36" fill="${FUR}"/>
    <ellipse cx="64" cy="74" rx="17" ry="13" fill="${MUZZLE}"/>
    <ellipse cx="64" cy="68" rx="5.5" ry="4" fill="${FUR_DARK}"/>
    ${eyes(mood)}
    <ellipse cx="40" cy="72" rx="6" ry="4" fill="${CHEEK}" opacity=".85"/>
    <ellipse cx="88" cy="72" rx="6" ry="4" fill="${CHEEK}" opacity=".85"/>
    ${mouth(mood)}
    ${accessory(course, hat)}
    ${HATS[hat] || ''}
    ${extras(mood)}
  </svg>`;
}

export function mascotEl(opts = {}) {
  const d = document.createElement('div');
  d.className = 'mascot' + (opts.bounce ? ' bounce' : '');
  d.innerHTML = mascotSvg(opts);
  return d;
}
