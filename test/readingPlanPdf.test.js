import test from 'node:test';
import assert from 'node:assert/strict';
import { readingPlans } from '../src/data/readingPlans.js';
import { planPdfModel, encodePdf } from '../src/utils/readingPlanPdf.js';

test('PDF contains every date in order, localized references, and plan attribution', () => {
  for (const plan of readingPlans) for (const lang of ['pt','en','es','ro','zh','pa']) {
    const model = planPdfModel(plan, lang);
    const rows = model.pages.flat(1).flatMap(month => month.rows);
    assert.equal(model.pages.length, 6);
    assert.deepEqual(rows.map(row => row.date), plan.days.map(day => day.date));
    assert.ok(rows.every(row => row.reading.length));
    assert.equal(model.credit, plan.credit || '');
    assert.match(model.filename, new RegExp(`NCC-Biblia-2027-${plan.id}-${lang}\\.pdf$`));
  }
  assert.match(planPdfModel(readingPlans[0], 'pt').pages[0][0].rows[0].reading, /Gênesis/);
  assert.match(planPdfModel(readingPlans[0], 'ro').pages[0][0].rows[0].reading, /Geneza/);
  assert.match(planPdfModel(readingPlans[0], 'zh').pages[0][0].rows[0].reading, /创世记/);
  assert.match(planPdfModel(readingPlans[0], 'pa').pages[0][0].rows[0].reading, /ਉਤਪਤ/);
});

test('PDF writer produces a page tree and correct byte offsets', async () => {
  const image = { bytes: new Uint8Array([255, 216, 255, 217]), width: 2, height: 2 };
  const pdf = encodePdf([image, image]);
  assert.equal(pdf.type, 'application/pdf');
  const data = Buffer.from(await pdf.arrayBuffer()).toString('latin1');
  assert.match(data, /^%PDF-1\.4/);
  assert.match(data, /\/Count 2/);
  const xref = Number(data.match(/startxref\n(\d+)/)[1]);
  assert.equal(data.slice(xref, xref + 4), 'xref');
  for (const [i, match] of [...data.matchAll(/^(\d{10}) 00000 n /gm)].entries()) {
    assert.equal(data.slice(Number(match[1]), Number(match[1]) + 7), `${i + 1} 0 obj`);
  }
});
