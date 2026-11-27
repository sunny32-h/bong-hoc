// Gấu Bông: mascot vẽ bằng SVG để đổi biểu cảm (bản vẽ lại: có khối, lông, mắt long lanh, đệm chân).
// Lông caramel sữa, mõm kem, má hồng phấn. Khóa Đức: khăn lavender + mũ len. Khóa Anh: khăn xanh trời + ba lô.
// Giữ nguyên vị trí đầu (64,62), tai (30,34)/(98,34), mắt (48,58)/(80,58) để mũ, kính, khăn vẫn vừa.

const FUR = '#E2B98F', FUR_LIGHT = '#F1D3AE', FUR_DARK = '#BF8A5C', FUR_LINE = '#A9744A';
const MUZZLE = '#F8E9D6', MUZZLE_SHADE = '#EBCFAF', CHEEK = '#F7B6CF', INK = '#3A2A33', NOSE = '#5A3A2E', PAD = '#F2B9C4';

let uid = 0;

// Lớp gradient cho mỗi lần vẽ (id riêng để nhiều gấu trên một trang không đè nhau)
function defs(id) {
  return `<defs>
    <radialGradient id="${id}f" cx="42%" cy="35%" r="70%"><stop offset="0" stop-color="${FUR_LIGHT}"/><stop offset=".62" stop-color="${FUR}"/><stop offset="1" stop-color="${FUR_DARK}"/></radialGradient>
    <radialGradient id="${id}b" cx="45%" cy="30%" r="75%"><stop offset="0" stop-color="${FUR_LIGHT}"/><stop offset=".7" stop-color="${FUR}"/><stop offset="1" stop-color="${FUR_DARK}"/></radialGradient>
    <radialGradient id="${id}m" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="#FFF8EE"/><stop offset=".7" stop-color="${MUZZLE}"/><stop offset="1" stop-color="${MUZZLE_SHADE}"/></radialGradient>
    <radialGradient id="${id}e" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#F6BFAF"/><stop offset="1" stop-color="#E0A386"/></radialGradient>
    <radialGradient id="${id}c" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${CHEEK}" stop-opacity=".95"/><stop offset="1" stop-color="${CHEEK}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}n" cx="40%" cy="30%" r="70%"><stop offset="0" stop-color="#8A5C49"/><stop offset="1" stop-color="${NOSE}"/></radialGradient>
  </defs>`;
}

// Vài nét lông ở mép đầu và thân cho cảm giác mềm, thật
const tufts = (top) => `<g stroke="${FUR_LINE}" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".45">
    ${top ? '<path d="M56 27q2-4 5-5M64 26q1-4 4-5M71 27q2-3 5-3"/>' : ''}
    <path d="M29.5 62q-3 2-3 6M31 73q-3 2-2 6M98.5 62q3 2 3 6M97 73q3 2 2 6"/>
    <path d="M44 112q-1 3 1 5M84 112q1 3-1 5"/>
  </g>`;

function eyes(mood) {
  if (mood === 'sleepy') return `<path d="M42 59q6 4 12 0M74 59q6 4 12 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M42 59l-2-1.5M86 59l2-1.5" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`;
  if (mood === 'celebrate') return `<path d="M42 60q6-8 12 0M74 60q6-8 12 0" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  const brow = mood === 'sad'
    ? `<path d="M41 49q5-3 10 0M77 49q5-3 10 0" stroke="${FUR_LINE}" stroke-width="2" fill="none" stroke-linecap="round" transform="rotate(8 46 49) rotate(-16 82 49)"/>`
    : `<path d="M42 48q5-3 10-1M76 47q5-2 10 1" stroke="${FUR_LINE}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".55"/>`;
  return `${brow}
    <ellipse cx="48" cy="58" rx="5.6" ry="6.6" fill="${INK}"/><ellipse cx="80" cy="58" rx="5.6" ry="6.6" fill="${INK}"/>
    <ellipse cx="48" cy="60" rx="4" ry="4.4" fill="#5B3B44" opacity=".55"/><ellipse cx="80" cy="60" rx="4" ry="4.4" fill="#5B3B44" opacity=".55"/>
    <circle cx="50.2" cy="55.4" r="2.2" fill="#fff"/><circle cx="82.2" cy="55.4" r="2.2" fill="#fff"/>
    <circle cx="46.2" cy="61.2" r="1" fill="#fff" opacity=".85"/><circle cx="78.2" cy="61.2" r="1" fill="#fff" opacity=".85"/>`;
}

function mouth(mood) {
  const philtrum = `<path d="M64 71.5v3.5" stroke="${NOSE}" stroke-width="2" stroke-linecap="round"/>`;
  switch (mood) {
    case 'sad': return philtrum + `<path d="M57.5 80q6.5-5 13 0" stroke="${NOSE}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    case 'sleepy': return philtrum + `<ellipse cx="64" cy="79" rx="2.6" ry="3.2" fill="${NOSE}"/>`;
    case 'celebrate': return `<path d="M64 71.5v2" stroke="${NOSE}" stroke-width="2" stroke-linecap="round"/><path d="M55.5 74.5q8.5 12.5 17 0Z" fill="${NOSE}"/><path d="M59.5 79.5q4.5 3.8 9 0q-4.5-2-9 0Z" fill="#F39BB3"/>`;
    case 'cheer': return philtrum + `<path d="M56 75q4 5 8 0q4 5 8 0" stroke="${NOSE}" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M61 76.5q3 3.5 6 0" fill="#F39BB3"/>`;
    default: return philtrum + `<path d="M57.5 75q3.2 3.6 6.5 0q3.3 3.6 6.5 0" stroke="${NOSE}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
}

function extras(mood) {
  if (mood === 'sleepy') return `<text x="98" y="30" font-family="Baloo 2, sans-serif" font-size="16" font-weight="800" fill="#7B66C9">z</text><text x="108" y="18" font-family="Baloo 2, sans-serif" font-size="12" font-weight="800" fill="#B9A8E8">z</text>`;
  if (mood === 'celebrate') return `<path d="M14 30l4 4M114 30l-4 4M8 52h6M114 52h6" stroke="#F7B6CF" stroke-width="3" stroke-linecap="round"/><path d="M20 14l1.6 3.4 3.4 1.6-3.4 1.6L20 24l-1.6-3.4L15 19l3.4-1.6Z" fill="#F7D774"/><path d="M110 10l1.3 2.7 2.7 1.3-2.7 1.3-1.3 2.7-1.3-2.7-2.7-1.3 2.7-1.3Z" fill="#B9A8E8"/>`;
  if (mood === 'sad') return `<path d="M87.5 63q2.6 6.5 0 10q-3.4-3.5 0-10Z" fill="#9FD0EE"/><circle cx="86.8" cy="69" r=".9" fill="#fff"/>`;
  return '';
}

// Tay: giơ lên khi vui/cổ vũ, buông xuống ôm bụng khi bình thường. Có đệm lòng bàn tay.
function arms(mood, id) {
  if (mood === 'celebrate' || mood === 'cheer') {
    return `<g><ellipse cx="25" cy="90" rx="9.5" ry="15.5" fill="url(#${id}b)" transform="rotate(38 25 90)"/><ellipse cx="18.5" cy="80" rx="4.6" ry="3.8" fill="${PAD}" transform="rotate(38 18.5 80)"/></g>
      <g><ellipse cx="103" cy="90" rx="9.5" ry="15.5" fill="url(#${id}b)" transform="rotate(-38 103 90)"/><ellipse cx="109.5" cy="80" rx="4.6" ry="3.8" fill="${PAD}" transform="rotate(-38 109.5 80)"/></g>`;
  }
  return `<ellipse cx="35" cy="104" rx="9.5" ry="13.5" fill="url(#${id}b)" transform="rotate(14 35 104)"/>
    <ellipse cx="93" cy="104" rx="9.5" ry="13.5" fill="url(#${id}b)" transform="rotate(-14 93 104)"/>
    <path d="M37 114q2 2 5 1M91 114q-2 2-5 1" stroke="${FUR_LINE}" stroke-width="1.2" fill="none" opacity=".5" stroke-linecap="round"/>`;
}

// Chân ngồi: hai bàn chân tròn có đệm hồng
const feet = (id) => `<ellipse cx="45" cy="121" rx="12" ry="7.5" fill="url(#${id}b)"/><ellipse cx="83" cy="121" rx="12" ry="7.5" fill="url(#${id}b)"/>
    <ellipse cx="45" cy="122" rx="5.2" ry="3.6" fill="${PAD}"/><ellipse cx="83" cy="122" rx="5.2" ry="3.6" fill="${PAD}"/>
    <g fill="${PAD}"><circle cx="38.5" cy="118" r="1.7"/><circle cx="42.5" cy="116.6" r="1.7"/><circle cx="47.5" cy="116.6" r="1.7"/><circle cx="51.5" cy="118" r="1.7"/>
    <circle cx="76.5" cy="118" r="1.7"/><circle cx="80.5" cy="116.6" r="1.7"/><circle cx="85.5" cy="116.6" r="1.7"/><circle cx="89.5" cy="118" r="1.7"/></g>`;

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
  const id = `bong${uid++}`;
  return `<svg viewBox="0 -6 128 134" role="img" aria-label="${label}">
    ${defs(id)}
    <ellipse cx="64" cy="126" rx="38" ry="4.5" fill="#3A3550" opacity=".1"/>
    <circle cx="30" cy="34" r="14" fill="url(#${id}f)"/><circle cx="31" cy="35" r="7.5" fill="url(#${id}e)"/>
    <circle cx="98" cy="34" r="14" fill="url(#${id}f)"/><circle cx="97" cy="35" r="7.5" fill="url(#${id}e)"/>
    <path d="M34 104q0-22 30-22t30 22q0 18-30 18t-30-18Z" fill="url(#${id}b)"/>
    <ellipse cx="64" cy="108" rx="17" ry="12" fill="url(#${id}m)"/>
    ${feet(id)}
    ${arms(mood, id)}
    <ellipse cx="64" cy="61" rx="37" ry="35" fill="url(#${id}f)"/>
    <ellipse cx="64" cy="75" rx="17.5" ry="13" fill="url(#${id}m)"/>
    <path d="M58.5 67.5q5.5-3 11 0q.5 4-5.5 5.5q-6-1.5-5.5-5.5Z" fill="url(#${id}n)"/>
    <ellipse cx="62" cy="67.8" rx="2.2" ry="1.1" fill="#fff" opacity=".55"/>
    ${eyes(mood)}
    <ellipse cx="38.5" cy="72" rx="8" ry="5.5" fill="url(#${id}c)"/>
    <ellipse cx="89.5" cy="72" rx="8" ry="5.5" fill="url(#${id}c)"/>
    ${mouth(mood)}
    ${tufts(!(course === 'de' && (!hat || hat === 'glasses' || hat === 'bow')) && !(hat && hat !== 'glasses' && hat !== 'bow'))}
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
