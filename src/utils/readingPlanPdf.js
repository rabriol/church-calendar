import { bibleBooks } from '../data/bibleBooks.js';
import { formatPassages } from './reading.js';
import { getDashboardStrings } from '../i18n/readingDashboardStrings.js';

const WIDTH = 612, HEIGHT = 792; // US Letter, in points
const encoder = new TextEncoder();
const strings = {
  pt: { title: 'Bíblia em um ano', day: 'Dia', reading: 'Leitura', days: '365 dias', page: 'Página', locale: 'pt-BR' },
  en: { title: 'Bible in a year', day: 'Day', reading: 'Reading', days: '365 days', page: 'Page', locale: 'en-US' },
  es: { title: 'Biblia en un año', day: 'Día', reading: 'Lectura', days: '365 días', page: 'Página', locale: 'es' },
  ro: { title: 'Biblia într-un an', day: 'Ziua', reading: 'Lectură', days: '365 de zile', page: 'Pagina', locale: 'ro' },
  zh: { title:'一年读完圣经', day:'日期', reading:'读经', days:'365 天', page:'页', locale:'zh-CN' },
  pa: { title:'ਇੱਕ ਸਾਲ ਵਿੱਚ ਬਾਈਬਲ', day:'ਦਿਨ', reading:'ਪਾਠ', days:'365 ਦਿਨ', page:'ਸਫ਼ਾ', locale:'pa-IN' },
};

// Six printable sheets, two consecutive months per sheet. No personal progress is exported.
export function planPdfModel(plan, language) {
  const s = strings[language] || strings.pt;
  const lang = strings[language] ? language : 'pt';
  const year = plan.days[0].date.slice(0, 4);
  const monthFormat = new Intl.DateTimeFormat(s.locale, { month: 'long', timeZone: 'UTC' });
  const months = Array.from({ length: 12 }, (_, month) => ({
    title: monthFormat.format(new Date(Date.UTC(Number(year), month, 1))),
    rows: plan.days.filter(day => Number(day.date.slice(5, 7)) === month + 1).map(day => ({
      date: day.date, day: day.date.slice(8), rest: !day.passages.length, reading: formatPassages(day.passages, bibleBooks, lang) || getDashboardStrings(lang).restDay,
    })),
  }));
  return { ...s, year, name: getDashboardStrings(lang).planNames[plan.kind || plan.id], credit: plan.credit || '', note: plan.days.some(day => day.passages.some(p => p.fromPart || p.toPart)) ? getDashboardStrings(lang).halfVerseNote : '',
    pages: Array.from({ length: 6 }, (_, i) => months.slice(i * 2, i * 2 + 2)),
    filename: `NCC-Biblia-${year}-${plan.id}-${lang}.pdf` };
}

// A small PDF 1.4 writer for high-resolution page images; no network or external service.
export function encodePdf(images) {
  const parts = [], offsets = [0];
  let length = 0;
  const add = value => { const bytes = typeof value === 'string' ? encoder.encode(value) : value; parts.push(bytes); length += bytes.length; };
  const obj = (id, body, stream) => {
    offsets[id] = length; add(`${id} 0 obj\n${body}`);
    if (stream) { add('\nstream\n'); add(stream); add('\nendstream'); }
    add('\nendobj\n');
  };
  add('%PDF-1.4\n');
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Count ${images.length} /Kids [${images.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`);
  images.forEach(({ bytes, width, height }, i) => {
    const page = 3 + i * 3, image = page + 1, content = page + 2;
    obj(page, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${WIDTH} ${HEIGHT}] /Resources << /XObject << /Im0 ${image} 0 R >> >> /Contents ${content} 0 R >>`);
    obj(image, `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>`, bytes);
    const commands = encoder.encode(`q\n${WIDTH} 0 0 ${HEIGHT} 0 0 cm\n/Im0 Do\nQ\n`);
    obj(content, `<< /Length ${commands.length} >>`, commands);
  });
  const xref = length;
  add(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  offsets.slice(1).forEach(offset => add(`${String(offset).padStart(10, '0')} 00000 n \n`));
  add(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}

const COLORS = { ink: '#1A1A1A', accent: '#2B4C7E', muted: '#5F5E5A', line: '#E6E3DD', tint: '#E4E9F2' };
function wrap(ctx, text, width) {
  const lines = []; let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function drawPage(ctx, model, months, pageIndex, logo) {
  const { ink, accent, muted, line, tint } = COLORS;
  const text = (str, x, y, size, color = ink, bold = false) => {
    ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`; ctx.fillStyle = color; ctx.fillText(str, x, y);
  };
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.drawImage(logo, 36, 30, 44, 44);
  text('NCC', 92, 49, 23, accent, true);
  text(model.year, 522, 55, 22, accent, true);
  ctx.fillStyle = accent; ctx.fillRect(36, 83, 540, 2);
  text(model.title, 36, 112, 23, ink, true);
  text(`${model.name} · ${model.days}`, 36, 131, 12, muted);
  const colWidth = 260, readingWidth = 218, startY = 180, bottom = 724;
  months.forEach((month, i) => {
    const x = 36 + 280 * i;
    ctx.fillStyle = tint; ctx.fillRect(x, 146, colWidth, 25);
    text(month.title.charAt(0).toUpperCase() + month.title.slice(1), x + 10, 163, 13, accent, true);
    // Fit the whole month without clipping, including long thematic combinations.
    let size = 10, rows, step;
    do {
      ctx.font = `${size}px Arial, sans-serif`;
      rows = month.rows.map(row => ({ ...row, lines: wrap(ctx, row.reading, readingWidth) }));
      step = size + 1.7;
      if (rows.reduce((sum, row) => sum + Math.max(15, row.lines.length * step + 3), 0) <= bottom - startY || size <= 7) break;
      size -= 0.25;
    } while (true);
    let y = startY;
    rows.forEach((row) => {
      const height = Math.max(15, row.lines.length * step + 3);
      ctx.strokeStyle = muted; ctx.lineWidth = 0.65; if (!row.rest) ctx.strokeRect(x + 2, y + 1, 8, 8);
      text(row.day, x + 15, y + size, size, muted, true);
      row.lines.forEach((reference, j) => text(reference, x + 38, y + size + j * step, size));
      ctx.fillStyle = line; ctx.fillRect(x, y + height - 1, colWidth, 0.4); y += height;
    });
  });
  ctx.fillStyle = line; ctx.fillRect(36, 739, 540, 0.7);
  ctx.font = '8px Arial, sans-serif';
  wrap(ctx, [model.credit, model.note].filter(Boolean).join(' · '), 440).forEach((creditLine, i) => text(creditLine, 36, 752 + i * 10, 8, muted));
  text(`${model.page} ${pageIndex + 1}/${model.pages.length}`, 512, 752, 8, muted);
}

export async function downloadReadingPlanPdf(plan, language, logoUrl) {
  const model = planPdfModel(plan, language);
  const logo = new Image(); logo.src = logoUrl; await logo.decode();
  const canvas = document.createElement('canvas');
  const scale = 3; canvas.width = WIDTH * scale; canvas.height = HEIGHT * scale;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.scale(scale, scale);
  const images = [];
  for (const [i, months] of model.pages.entries()) {
    drawPage(ctx, model, months, i, logo);
    const jpeg = await new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PDF page rendering failed')), 'image/jpeg', 0.92));
    images.push({ bytes: new Uint8Array(await jpeg.arrayBuffer()), width: canvas.width, height: canvas.height });
  }
  const url = URL.createObjectURL(encodePdf(images));
  const a = document.createElement('a'); a.href = url; a.download = model.filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
