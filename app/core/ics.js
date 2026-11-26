// Xuất lịch học ra file .ics (mở được bằng Lịch Google, Lịch iPhone…).

const DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

function pad(n) { return String(n).padStart(2, '0'); }

function stamp(d) {
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;
}

function escapeText(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

/**
 * events: [{ title, description, weekdays: [0..6] (0 = Thứ Hai), time: "19:30", minutes, startDay: "YYYY-MM-DD" }]
 * Giờ ghi theo "giờ trôi nổi" (không múi giờ) để lịch hiện đúng giờ địa phương.
 */
export function buildIcs(events, now = new Date()) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//song-ngu-de-en//VI', 'CALSCALE:GREGORIAN'];
  events.forEach((ev, i) => {
    const [h, m] = ev.time.split(':').map(Number);
    const [y, mo, d] = ev.startDay.split('-').map(Number);
    const start = `${y}${pad(mo)}${pad(d)}T${pad(h)}${pad(m)}00`;
    const endDate = new Date(y, mo - 1, d, h, m + ev.minutes);
    const end = `${endDate.getFullYear()}${pad(endDate.getMonth() + 1)}${pad(endDate.getDate())}T${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;
    lines.push(
      'BEGIN:VEVENT',
      `UID:song-ngu-${i}-${stamp(now)}@local`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `RRULE:FREQ=WEEKLY;BYDAY=${ev.weekdays.map((w) => DAYS[w]).join(',')}`,
      `SUMMARY:${escapeText(ev.title)}`,
      `DESCRIPTION:${escapeText(ev.description || '')}`,
      'END:VEVENT',
    );
  });
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}
