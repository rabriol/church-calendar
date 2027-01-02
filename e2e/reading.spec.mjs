import { test, expect } from '@playwright/test';

// Deterministic fixture: no live Sheets, YouVersion or translation-service requests.
test.beforeEach(async ({ page }, info) => {
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return ['127.0.0.1','localhost','fonts.googleapis.com','fonts.gstatic.com'].includes(url.hostname) ? route.continue() : route.abort();
  });
  await page.clock.setFixedTime(new Date('2025-01-05T18:00:00Z'));
  const useRecorded = /opens a day detail|keeps the open-Bible reader|follows the actual spoken verse|audio options distinguish|keeps narration attribution|reader maximizes text width|automatic mobile reader scrolls/.test(info.title);
  await page.addInitScript(({useRecorded,useLocalText}) => {
    window.deviceSpeechCalls = 0;
    if (window.speechSynthesis) window.speechSynthesis.speak = () => { window.deviceSpeechCalls++; };
    if (useRecorded) window.Audio = class extends EventTarget {
      constructor(){super();this.duration=180;this.dataset={};this.currentTime=0;this.paused=true;this.readyState=1;}
      set src(url){this._src=url;if(this.onloadedmetadata)queueMicrotask(()=>this.onloadedmetadata?.());}
      get src(){return this._src;}
      removeAttribute(){this._src='';}
      load(){}
      play(){this.paused=false;this.dispatchEvent(new Event('playing'));return Promise.resolve();}
      pause(){this.paused=true;this.dispatchEvent(new Event('pause'));}
    };
    if (sessionStorage.getItem('fixture-initialized')) return;
    sessionStorage.setItem('fixture-initialized', '1');
    localStorage.setItem('ncc.language', 'pt');
    localStorage.setItem('leitura2027.version', JSON.stringify({pt:{id:useRecorded && !useLocalText?'local-nbv':'local'}}));
    localStorage.setItem('leitura2027.read', JSON.stringify(['2027-01-01','2027-01-02','2027-01-03','2027-01-04','2027-01-06']));
    localStorage.setItem('leitura2027.chapters', JSON.stringify(['2027-01-07:0-20']));
    localStorage.setItem('leitura2027.position', JSON.stringify({'2027-01-07':{read:'0-21-12',updatedAt:1}}));
  },{useRecorded,useLocalText:info.title.includes('keeps the open-Bible reader')});
});

// These tests exercise the optional original page-turning mode, not the new
// device-dependent automatic default.
const forcePages = page => page.addInitScript(() => {
  if (sessionStorage.getItem('force-pages-initialized')) return;
  sessionStorage.setItem('force-pages-initialized','1');
  localStorage.setItem('leitura2027.text', JSON.stringify({mode:'pages'}));
});

test('keeps distinct tabs and exposes the approved resume and status layout', async ({ page }, info) => {
  await page.goto('?hoje=2027-01-07#agenda');
  await expect(page.getByRole('button', { name: /Todos os locais/ })).toBeVisible();
  await expect(page.getByText('Não foi possível carregar a planilha. Mostrando eventos de exemplo.')).toBeVisible({timeout: 30000});
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path:info.outputPath('agenda.png'), animations:'disabled'});
  await page.getByRole('banner').getByRole('link',{name:'Leitura',exact:true}).click();
  await expect(page.getByRole('combobox',{name:'Plano de leitura',exact:true})).toHaveValue('traditional-price');
  await page.goto('?hoje=2027-01-07#leitura/plano/traditional');
  const passage = page.getByRole('heading', { name: 'Gênesis 20–22', exact: true });
  await expect(passage).toBeVisible();
  await expect(passage).toHaveCSS('font-weight', '700');
  await expect(passage).toHaveCSS('font-size', info.project.name === 'mobile' ? '28px' : '32px');
  const currentReading = page.getByRole('region', { name: 'Leitura do dia', exact: true });
  await expect(currentReading).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  const highlight = currentReading.getByTestId('current-reading-highlight');
  await expect(highlight).toHaveCSS('background-color', 'rgb(228, 233, 242)');
  await expect(highlight.getByRole('heading', {name:'Gênesis 20–22',exact:true})).toBeVisible();
  await expect(highlight.getByRole('progressbar')).toHaveCount(0);
  await expect(highlight.getByRole('link')).toHaveCount(0);
  await expect(currentReading.getByRole('link',{name:'Continuar lendo',exact:true})).toBeVisible();
  await expect(currentReading.getByRole('link',{name:'Ouvir',exact:true})).toHaveCount(0);
  await expect(currentReading.getByRole('link')).toHaveCount(1);
  await expect(page.getByText('Você parou em Gênesis 21:12',{exact:true})).toBeVisible();
  await expect(page.getByRole('progressbar',{name:'Progresso anual'})).toBeVisible();
  const calendar = page.getByRole('region', {name:'Esta semana', exact:true});
  const chapters = page.getByRole('region', {name:'Capítulos', exact:true});
  const calendarBox = await calendar.boundingBox();
  const chapterBox = await chapters.boundingBox();
  if (info.project.name === 'desktop') {
    expect(Math.abs(calendarBox.y - chapterBox.y)).toBeLessThan(2);
    expect(Math.abs(calendarBox.height - chapterBox.height)).toBeLessThan(2);
  } else {
    expect(chapterBox.y).toBeGreaterThanOrEqual(calendarBox.y + calendarBox.height);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path:info.outputPath('reading.png'), animations:'disabled'});
  await page.getByRole('button',{name:/Gênesis 14–16/}).click();
  await expect(page.getByRole('heading',{name:'Gênesis 14–16',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Voltar à leitura atual',exact:true}).click();
  await expect(passage).toBeVisible();
  await page.getByRole('button',{name:/Ver calendário/}).click();
  await page.getByRole('button',{name:/^8 janeiro:/}).click();
  await expect(page.getByRole('heading',{name:'Gênesis 23–26',exact:true})).toBeVisible();
  await page.getByRole('banner').getByRole('link',{name:'Agenda',exact:true}).click();
  await expect(page.getByRole('button',{name:/Todos os locais/})).toBeVisible();
});

test('opens a day detail and stores chapter changes', async ({page}) => {
  await page.goto('?hoje=2027-01-07#leitura/plano/traditional');
  await expect(page.getByRole('heading',{name:'Gênesis 20–22',exact:true})).toBeVisible();
  const checkbox = page.getByRole('button',{name:'Marcar capítulo como lido: Gênesis 21',exact:true});
  await expect(checkbox).toBeVisible();
  await checkbox.click();
  await expect(checkbox).toHaveAttribute('aria-pressed','true');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.chapters')))).toContain('2027-01-07:0-21');
  await page.getByRole('region',{name:'Leitura do dia',exact:true}).getByRole('link',{name:'Continuar lendo',exact:true}).click();
  await expect(page).toHaveURL(/#leitura\/ler\/2027-01-07$/);
  await expect(page.getByTestId('audio-dock')).toHaveCount(0);
  await page.getByTestId('reader-audio-toggle').click();
  await expect(page.getByTestId('audio-dock')).toBeVisible();
});

test('keeps the open-Bible reader and opens an unobtrusive dock', async ({page}, info) => {
  await forcePages(page);
  await page.goto('?hoje=2027-01-05#leitura/ler/2027-01-05');
  const book = page.getByTestId('bible-pages');
  await expect(book.getByRole('heading', {name:'Gênesis 14–16', exact:true})).toBeVisible();
  await expect(page.getByTestId('bible-page-flow')).toHaveCSS('column-count', info.project.name === 'mobile' ? '1' : '2');
  const cap = page.getByTestId('chapter-drop-cap').first();
  await expect(cap).toHaveText('14');
  await expect(cap).toHaveCSS('color', 'rgb(43, 76, 126)');
  await expect(cap).toHaveCSS('font-weight', '700');
  await expect(book.getByRole('combobox', {name:'Versão da Bíblia'})).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path:info.outputPath('bible-reader.png'), animations:'disabled'});
  await page.locator('#v-0-14-1').click();
  await expect(page.getByRole('link', {name:'Compartilhar no WhatsApp'})).toBeVisible();
  await page.getByRole('button', {name:'Fechar',exact:true}).click();
  await page.getByRole('button', {name:'Texto',exact:true}).click();
  const settings = page.getByRole('dialog', {name:'Texto'});
  await expect(settings).toBeVisible();
  await settings.getByRole('button', {name:'Sépia',exact:true}).click();
  await expect(book).toHaveCSS('background-color', 'rgb(248, 240, 220)');
  await settings.getByRole('button', {name:'Aumentar letra'}).click();
  await page.screenshot({path:info.outputPath('text-settings.png'), animations:'disabled'});
  await page.keyboard.press('Escape');
  await expect(settings).toHaveCount(0);
  await page.getByRole('button', {name:'Próxima página'}).click();
  await expect(page.getByText(/^Página 2 de /)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await book.getByRole('combobox',{name:'Versão da Bíblia'}).selectOption('local-nbv');
  await page.goto('?hoje=2027-01-05#leitura/ler/2027-01-05/ouvir');
  const dock = page.getByTestId('audio-dock');
  await expect(dock).toBeVisible();
  await expect(book).toBeVisible();
  await expect(dock.getByRole('heading')).toContainText('Gênesis');
  await expect(dock.getByRole('button',{name:'Ouvir',exact:true})).toBeVisible();
  await expect(book.getByRole('button',{name:'Fechar áudio'})).toHaveAttribute('aria-expanded','true');
  await expect(page.getByRole('button',{name:'Voltar 10 segundos'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Avançar 10 segundos'})).toBeVisible();
  await expect(page.getByRole('button',{name:/^Velocidade:/})).toBeVisible();
  await expect(page.getByRole('button',{name:'Pausar',exact:true})).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.screenshot({path:info.outputPath('audio-player.png'), animations:'disabled'});
});

test('follows the actual spoken verse history at chapter level when only chapter audio is available', async ({page}, info) => {
  await page.goto('?hoje=2027-01-05#leitura/plano/traditional');
  await page.evaluate(() => {
    const positions = JSON.parse(localStorage.getItem('leitura2027.position'));
    positions['2027-01-05'] = {audio:'0-14-3', updatedAt:Date.now()};
    localStorage.setItem('leitura2027.position', JSON.stringify(positions));
  });
  await page.goto('?hoje=2027-01-05#leitura/ler/2027-01-05/ouvir');
  const paper = page.getByTestId('bible-pages');
  const active = paper.locator('[data-verse][aria-current="true"]');
  await expect(active).toHaveCount(0);
  await expect(page.getByTestId('audio-dock').getByRole('heading')).toHaveText('Gênesis 14');
  await expect(paper.locator('#v-0-14-2')).toHaveCount(1);
  await expect(paper.locator('#v-0-14-4')).toHaveCount(1);
  await expect(page.getByTestId('verse-transcript')).toHaveCount(0);
  const dock = page.getByTestId('audio-dock');
  const slider = dock.getByRole('slider',{name:'Posição do áudio'});
  const before = Number(await slider.inputValue());
  await dock.getByRole('button',{name:'Avançar 10 segundos'}).click();
  await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(before);
  await expect(active).toHaveCount(0);
  await expect(dock.getByRole('button',{name:'Pausar',exact:true})).toHaveCount(0);
  await page.screenshot({path:info.outputPath('audio-follow-reader.png'), animations:'disabled'});
});

test('aligns languages with the heading and shows NCC branding in both tabs', async ({page}, info) => {
  await page.goto('#agenda');
  const header = page.getByRole('banner');
  const heading = header.getByTestId('header-heading');
  const languages = header.getByRole('group',{name:'Idioma / Language'});
  const checkHeader = async () => {
    await expect(header.getByText('NCC',{exact:true})).toBeVisible();
    await expect.poll(() => header.locator('img').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    const title = await heading.boundingBox();
    const selector = await languages.boundingBox();
    expect(Math.abs(title.y + title.height / 2 - selector.y - selector.height / 2)).toBeLessThan(2);
    expect(title.x + title.width).toBeLessThanOrEqual(selector.x);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  };
  await checkHeader();
  await heading.getByRole('button').click();
  await header.getByRole('button',{name:'setembro 2025',exact:true}).click();
  for (const language of ['English','Español','Română','Português']) {
    const button = languages.getByRole('button',{name:language,exact:true});
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed','true');
    await checkHeader();
  }
  await page.screenshot({path:info.outputPath('ncc-header-agenda.png'), animations:'disabled'});
  await header.getByRole('link',{name:'Leitura',exact:true}).click();
  // The agenda remains mounted but hidden after the asynchronous hash change.
  // Wait for the reading header, then measure only the active view.
  await expect(heading.getByRole('heading',{name:'Bíblia 2027',exact:true})).toBeVisible();
  await checkHeader();
  await page.screenshot({path:info.outputPath('ncc-header-reading.png'), animations:'disabled'});
});

test('pending days are always visible, without counting future or completed readings', async ({page}) => {
  await page.goto('?hoje=2026-12-29#leitura/plano/traditional');
  const queue = page.getByRole('region',{name:'Dias pendentes',exact:true});
  await expect(queue.getByText('0 dias em aberto',{exact:true})).toBeVisible();
  await expect(queue.getByText(/Nenhum dia pendente/)).toBeVisible();
  await expect(page.getByRole('button',{name:/^Pendentes/})).toBeEnabled();
  await page.getByRole('button',{name:/^Pendentes/}).click();
  await expect(queue).toBeInViewport();

  await page.goto('?hoje=2027-01-06#leitura/plano/traditional');
  await expect(queue.getByText('1 dia em aberto',{exact:true})).toBeVisible();
  await queue.getByRole('button',{name:/Gênesis 14–16/}).click();
  await expect(page.getByRole('heading',{name:'Gênesis 14–16',exact:true})).toBeVisible();
  await page.getByRole('region',{name:'Capítulos',exact:true}).getByRole('button',{name:'Marcar como lido',exact:true}).click();
  await expect(queue.getByText('0 dias em aberto',{exact:true})).toBeVisible();
  await expect(queue.getByText(/Nenhum dia pendente/)).toBeVisible();
});

test('opens the planned chapters, navigates reading days and preserves the saved chapter', async ({page}) => {
  await page.goto('?hoje=2027-01-07#leitura/plano/traditional');
  await page.getByRole('link',{name:'Continuar lendo',exact:true}).click();
  const book = page.getByTestId('bible-pages');
  const chapter = book.getByRole('combobox',{name:'Capítulo da leitura'});
  await expect(book.getByRole('heading',{name:'Gênesis 20–22',exact:true})).toBeVisible();
  await expect(chapter).toHaveValue('0-21');
  await expect(chapter.locator('option')).toHaveCount(3);
  await chapter.selectOption('0-22');
  await expect(chapter).toHaveValue('0-22');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.position'))['2027-01-07'].read)).toBe('0-22');
  const before = await page.evaluate(() => localStorage.getItem('leitura2027.read'));
  await page.getByRole('link',{name:'Próximo dia',exact:true}).first().click();
  await expect(page).toHaveURL(/#leitura\/ler\/2027-01-08$/);
  await expect(book.getByRole('heading',{name:'Gênesis 23–26',exact:true})).toBeVisible();
  await expect(chapter).toHaveValue('0-23');
  await page.getByRole('link',{name:'Dia anterior',exact:true}).first().click();
  await expect(book.getByRole('heading',{name:'Gênesis 20–22',exact:true})).toBeVisible();
  await expect(chapter).toHaveValue('0-22');
  expect(await page.evaluate(() => localStorage.getItem('leitura2027.read'))).toBe(before);
  await page.goto('?hoje=2027-01-07#leitura/ler/2027-01-01');
  await expect(page.getByRole('button',{name:'Dia anterior',exact:true}).first()).toBeDisabled();
  await page.goto('?hoje=2027-01-07#leitura/ler/2027-12-31');
  await expect(page.getByRole('button',{name:'Próximo dia',exact:true}).first()).toBeDisabled();
});

test('audio options distinguish chapter and entire day completion', async ({page}) => {
  await page.goto('?hoje=2027-01-07#leitura/ler/2027-01-07/ouvir');
  const dock = page.getByTestId('audio-dock');
  await dock.getByRole('button',{name:'Opções de áudio'}).click();
  const mark = dock.getByTestId('audio-day-completion');
  await expect(mark).toBeVisible();
  await expect(dock.getByTestId('audio-completion')).toContainText('capítulo');
  await mark.click();
  await expect(mark).toHaveAttribute('aria-pressed','true');
});

test('keeps narration attribution in normal flow, separate from the dock', async ({page}) => {
  await page.goto('?hoje=2027-01-07#leitura/ler/2027-01-07/ouvir');
  const credits = page.getByTestId('narration-credits');
  const paper = page.getByTestId('bible-pages');
  await expect(credits).toBeVisible();
  await expect(credits).toContainText('Nova Bíblia Viva — IA Dora');
  const footerBox = await credits.boundingBox();
  const paperBox = await paper.boundingBox();
  expect(footerBox.y).toBeGreaterThanOrEqual(paperBox.y + paperBox.height);
  await expect(credits).toHaveCSS('position','static');
  await page.getByTestId('audio-dock').getByRole('button',{name:'Fechar áudio'}).click();
  await expect(credits).toHaveCount(0);
  await expect(paper).toBeVisible();
});

test('reading progress persists locally after reload and is isolated between browser contexts', async ({page, browser}) => {
  await page.goto('?hoje=2027-01-07#leitura/plano/traditional');
  const chapters = page.getByRole('region',{name:'Capítulos',exact:true});
  await chapters.getByRole('button',{name:'Marcar como lido',exact:true}).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.read')))).toContain('2027-01-07');
  await page.reload();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.read')))).toContain('2027-01-07');
  await page.goto('?hoje=2027-01-07#leitura/ler/2027-01-07/ouvir');
  await expect(page.getByRole('button',{name:'Desmarcar todo o dia',exact:true})).toHaveAttribute('aria-pressed','true');

  // A separate browser context represents a new user/browser profile.
  const other = await browser.newContext();
  try {
    const otherPage = await other.newPage();
    await otherPage.route('**/*', route => {
      const url = new URL(route.request().url());
      return ['127.0.0.1','localhost','fonts.googleapis.com','fonts.gstatic.com'].includes(url.hostname) ? route.continue() : route.abort();
    });
    await otherPage.goto(page.url());
    await expect(otherPage.getByRole('banner').getByRole('button',{name:'English',exact:true})).toHaveAttribute('aria-pressed','true');
    await expect(otherPage.getByRole('button',{name:'Mark entire day as read',exact:true})).toHaveAttribute('aria-pressed','false');
    const stored = await otherPage.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.read') || '[]'));
    expect(stored).not.toContain('2027-01-07');
  } finally {
    await other.close();
  }
});

test('switches annual reading plans without mixing saved progress or passages', async ({page}) => {
  await page.goto('?hoje=2027-01-01#leitura');
  const selector = page.getByRole('combobox',{name:'Plano de leitura',exact:true});
  await expect(selector).toHaveValue('traditional-price');
  const traditional = await page.evaluate(() => localStorage.getItem('leitura2027.read'));
  await selector.selectOption('thematic');
  await expect(selector).toHaveValue('thematic');
  const daily = page.getByRole('region',{name:'Leitura do dia',exact:true});
  await expect(daily.getByRole('heading',{name:'Gênesis 1–2; Salmos 8; Hebreus 1',exact:true})).toBeVisible();
  await daily.getByRole('link',{name:'Ler',exact:true}).click();
  await expect(page).toHaveURL(/#leitura\/plano\/thematic\/ler\/2027-01-01$/);
  const book = page.getByTestId('bible-pages');
  const chapter = book.getByRole('combobox',{name:'Capítulo da leitura'});
  await expect(chapter.locator('option')).toHaveCount(4);
  await chapter.selectOption('57-1');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.thematic.position'))['2027-01-01'].read)).toBe('57-1');
  await page.getByRole('link',{name:'Próximo dia',exact:true}).first().click();
  await expect(book.getByRole('heading',{name:'Gênesis 3–5; Hebreus 2',exact:true})).toBeVisible();
  await page.getByRole('link',{name:'Dia anterior',exact:true}).first().click();
  await expect(chapter).toHaveValue('57-1');
  await page.getByRole('link',{name:'Voltar',exact:true}).click();
  await page.getByRole('region',{name:'Capítulos',exact:true}).getByRole('button',{name:'Marcar como lido',exact:true}).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.thematic.read')))).toContain('2027-01-01');
  await selector.selectOption('traditional-price');
  await expect(selector).toHaveValue('traditional-price');
  expect(await page.evaluate(() => localStorage.getItem('leitura2027.read'))).toBe(traditional);
  await selector.selectOption('thematic');
  await page.reload();
  await expect(selector).toHaveValue('thematic');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.thematic.read')))).toContain('2027-01-01');
});

test('chronological plan uses the historical itinerary in reader and audio with separate progress', async ({page}) => {
  await page.goto('?hoje=2027-01-17#leitura');
  const selector = page.getByRole('combobox',{name:'Plano de leitura',exact:true});
  await expect(selector.locator('option')).toHaveCount(3);
  const original = await page.evaluate(() => localStorage.getItem('leitura2027.read'));
  await selector.selectOption('chronological-price');
  await expect(selector).toHaveValue('chronological-price');
  const daily = page.getByRole('region',{name:'Leitura do dia',exact:true});
  await expect(daily.getByRole('heading',{name:'Gênesis 25–27:29',exact:true})).toBeVisible();
  await daily.getByRole('link',{name:'Ler',exact:true}).click();
  const book = page.getByTestId('bible-pages');
  await expect(book.getByRole('heading',{name:'Gênesis 25–27:29',exact:true})).toBeVisible();
  await expect(book.locator('#v-0-27-29')).toHaveCount(1);
  await expect(book.locator('#v-0-27-30')).toHaveCount(0);
  await book.getByRole('combobox',{name:'Capítulo da leitura'}).selectOption('0-27');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.chronological-price.position'))['2027-01-17'].read)).toBe('0-27');
  await page.getByRole('link',{name:'Voltar',exact:true}).click();
  await daily.getByRole('link',{name:/^(Ler|Continuar lendo)$/}).click();
  await expect(page).toHaveURL(/#leitura\/plano\/chronological-price\/ler\/2027-01-17$/);
  await expect(page.getByTestId('audio-dock')).toHaveCount(0);
  await expect(page.getByTestId('reader-audio-toggle')).toHaveCount(0);
  await page.getByRole('link',{name:'Voltar',exact:true}).click();
  await page.getByRole('region',{name:'Capítulos',exact:true}).getByRole('button',{name:'Marcar como lido',exact:true}).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.chronological-price.read')))).toContain('2027-01-17');
  expect(await page.evaluate(() => localStorage.getItem('leitura2027.read'))).toBe(original);
  expect(await page.evaluate(() => localStorage.getItem('leitura2027.thematic.read'))).toBeNull();
});

test('downloads a six-page NCC PDF of the selected annual plan', async ({ page }) => {
  await page.goto('?hoje=2027-01-01#leitura');
  await page.getByRole('combobox', { name: 'Plano de leitura', exact: true }).selectOption('thematic');
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar PDF', exact: true }).click();
  const download = await event;
  expect(download.suggestedFilename()).toBe('NCC-Biblia-2027-thematic-pt.pdf');
  const { readFile } = await import('node:fs/promises');
  const bytes = await readFile(await download.path());
  expect(bytes.subarray(0, 8).toString()).toBe('%PDF-1.4');
  expect(bytes.toString('latin1')).toContain('/Count 6');
  expect(await download.failure()).toBeNull();
});

test('new traditional plan offers the rest day without reading or audio buttons', async ({ page }) => {
  await page.goto('?hoje=2027-12-31#leitura/plano/traditional-price/ler/2027-12-31');
  const daily = page.getByRole('region', {name:'Leitura do dia', exact:true});
  await expect(daily.getByRole('heading', {name:'Dia sem leitura', exact:true})).toBeVisible();
  await expect(daily.getByRole('link')).toHaveCount(0);
  await expect(page.getByRole('combobox', {name:'Plano de leitura', exact:true})).toHaveValue('traditional-price');
});

test('defaults to English without a language choice and remembers an explicit alternative', async ({page}) => {
  await page.goto('#leitura');
  await page.evaluate(() => localStorage.removeItem('ncc.language'));
  await page.reload();
  const header = page.getByRole('banner');
  await expect(header.getByRole('button',{name:'English',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  expect(await page.evaluate(() => localStorage.getItem('ncc.language'))).toBeNull();
  await header.getByRole('link',{name:'Events',exact:true}).click();
  await expect(header.getByRole('button',{name:'English',exact:true})).toHaveAttribute('aria-pressed','true');
  await header.getByRole('button',{name:'Português',exact:true}).click();
  await page.reload();
  await expect(header.getByRole('button',{name:'Português',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('html')).toHaveAttribute('lang','pt');
  await header.getByRole('link',{name:'Leitura',exact:true}).click();
  await expect(header.getByRole('heading',{name:'Bíblia 2027',exact:true})).toBeVisible();
});

test('remembers selected language and plan after refresh and reopening a bare reading link', async ({page}) => {
  await page.goto('?lang=en&hoje=2027-01-07#leitura');
  const header = page.getByRole('banner');
  await expect(header.getByRole('button',{name:'English',exact:true})).toHaveAttribute('aria-pressed','true');
  await header.getByRole('button',{name:'Română',exact:true}).click();
  await expect(page).toHaveURL(/lang=ro/);
  await page.locator('#reading-plan').selectOption('chronological-price');
  await expect(page.locator('#reading-plan')).toHaveValue('chronological-price');
  await page.reload();
  await expect(header.getByRole('button',{name:'Română',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#reading-plan')).toHaveValue('chronological-price');
  await page.goto('#agenda');
  await page.getByRole('banner').getByRole('link',{name:'Citire',exact:true}).click();
  await expect(page.locator('#reading-plan')).toHaveValue('chronological-price');
  await page.goto('#leitura');
  await page.reload();
  await expect(header.getByRole('button',{name:'Română',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#reading-plan')).toHaveValue('chronological-price');
  await header.getByRole('button',{name:'Português',exact:true}).click();
  await page.locator('#reading-plan').selectOption('thematic');
  await page.goto('#leitura');
  await page.reload();
  await expect(header.getByRole('button',{name:'Português',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#reading-plan')).toHaveValue('thematic');
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('leitura2027.read')))).toContain('2027-01-01');
});

test('uses the same blue institutional footer at the bottom of both tabs', async ({page}) => {
  await page.goto('#agenda');
  const footer = page.locator('[data-testid="app-footer"]:visible');
  await expect(footer).toHaveCount(1);
  await expect(footer).toHaveCSS('background-color','rgb(43, 76, 126)');
  await expect(footer.getByText('Northern California Conference')).toBeVisible();
  await expect(footer.getByRole('link',{name:'Site da igreja'})).toHaveAttribute('href','https://www.sdarmncc.org/orangevale');
  await footer.getByRole('link',{name:'Leitura',exact:true}).click();
  await expect(footer).toHaveCount(1);
  await expect(footer.getByRole('link',{name:'Leitura',exact:true})).toHaveAttribute('aria-current','page');
  await expect(footer).toHaveCSS('background-color','rgb(43, 76, 126)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('banner').getByRole('button',{name:'English',exact:true}).click();
  await expect(footer.getByRole('link',{name:'Church website'})).toBeVisible();
  await expect(footer.getByRole('link',{name:'Reading',exact:true})).toBeVisible();
  await expect(footer.locator('img')).toBeVisible();
  await footer.getByRole('link',{name:'Events',exact:true}).click();
  await expect(footer.getByRole('link',{name:'Events',exact:true})).toHaveAttribute('aria-current','page');
});

test('Agenda supports multiple locations with shareable URLs and browser history', async ({page}) => {
  await page.goto('?lang=pt#agenda');
  const group = page.getByRole('group',{name:'Filtrar por local'});
  const all = group.getByRole('button',{name:/Todos os locais/});
  const orangevale = group.getByRole('button',{name:/Orangevale/});
  const ncc = group.getByRole('button',{name:/^NCC/});
  const lakeside = group.getByRole('button',{name:/Lakeside/});
  const plymouth = group.getByRole('button',{name:/Plymouth Spanish/});
  await expect(all).toHaveAttribute('aria-pressed','true');
  await orangevale.click();
  await ncc.click();
  await expect(orangevale).toHaveAttribute('aria-pressed','true');
  await expect(ncc).toHaveAttribute('aria-pressed','true');
  await expect(lakeside).toHaveAttribute('aria-pressed','false');
  await expect(all).toHaveAttribute('aria-pressed','false');
  expect(new URL(page.url()).searchParams.get('locations')).toEqual('orangevale,ncc');
  const shared = page.url();
  await page.goto(shared);
  await page.reload();
  await expect(orangevale).toHaveAttribute('aria-pressed','true');
  await expect(ncc).toHaveAttribute('aria-pressed','true');
  await lakeside.click();
  await expect(orangevale).toHaveAttribute('aria-pressed','true');
  await expect(ncc).toHaveAttribute('aria-pressed','true');
  await expect(lakeside).toHaveAttribute('aria-pressed','true');
  await expect(all).toHaveAttribute('aria-pressed','false');
  expect(new URL(page.url()).searchParams.get('locations')).toBe('orangevale,ncc,lakeside');
  await page.reload();
  await expect(lakeside).toHaveAttribute('aria-pressed','true');
  await orangevale.click();
  await expect(orangevale).toHaveAttribute('aria-pressed','false');
  await page.goBack();
  await expect(orangevale).toHaveAttribute('aria-pressed','true');
  await expect(ncc).toHaveAttribute('aria-pressed','true');
  await page.goForward();
  await expect(orangevale).toHaveAttribute('aria-pressed','false');
  await all.click();
  await plymouth.click();
  await expect(plymouth).toHaveAttribute('aria-pressed','true');
  await expect(lakeside).toHaveAttribute('aria-pressed','false');
  expect(new URL(page.url()).searchParams.get('locations')).toBe('plymouth-spanish');
  await all.click();
  await expect(all).toHaveAttribute('aria-pressed','true');
  expect(new URL(page.url()).searchParams.has('locations')).toBe(false);
  expect(new URL(page.url()).searchParams.get('lang')).toBe('pt');
});

test('reader maximizes text width on phone, tablet and desktop without overflow', async ({page}, info) => {
  test.skip(info.project.name !== 'desktop', 'all viewport sizes are covered in one resize test');
  await forcePages(page);
  await page.goto('?hoje=2027-01-07#leitura/ler/2027-01-07/0-21');
  const paper = page.getByTestId('bible-pages');
  const flow = page.getByTestId('bible-page-flow');
  await expect(paper).toBeVisible();
  await expect(paper.getByRole('combobox',{name:'Capítulo da leitura'})).toHaveValue('0-21');
  for (const [width, height, minPaper, minText, columns] of [[1440,900,1220,1150,'2'],[768,1024,740,695,'2'],[390,844,370,345,'1']]) {
    await page.setViewportSize({width,height});
    await expect(flow).toHaveCSS('column-count',columns);
    await expect.poll(async () => (await paper.boundingBox())?.width || 0).toBeGreaterThanOrEqual(minPaper);
    await expect.poll(async () => (await flow.boundingBox())?.width || 0).toBeGreaterThanOrEqual(minText);
    expect(await page.evaluate(()=> document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(paper.getByRole('combobox',{name:'Capítulo da leitura'})).toHaveValue('0-21');
  }
  await page.setViewportSize({width:1440,height:900});
  await page.goto('?hoje=2027-01-07#leitura/ler/2027-01-07/ouvir');
  await expect(page.getByTestId('audio-dock')).toBeVisible();
  expect((await page.getByTestId('audio-dock').boundingBox()).width).toBeLessThanOrEqual(840);
  await expect(paper).toBeVisible();
});

test('reader uses viewport height with compact pagination on tablet and phone', async ({page}, info) => {
  test.skip(info.project.name !== 'desktop', 'all viewport sizes are covered in one resize test');
  await forcePages(page);
  await page.goto('?hoje=2027-01-07#leitura/ler/2027-01-07/0-21');
  const paper = page.getByTestId('bible-pages');
  const flow = page.getByTestId('bible-page-flow');
  await expect(paper).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const [width,height] of [[768,1024],[390,844],[390,750],[390,844],[1440,900]]) {
    await page.setViewportSize({width,height});
    await expect.poll(async () => {
      const bounds = await paper.boundingBox();
      return Math.abs(height - bounds.y - bounds.height - 4);
    }).toBeLessThanOrEqual(2);
    const bounds = await flow.boundingBox();
    expect(height - bounds.y - bounds.height).toBeLessThanOrEqual(width < 1024 ? 62 : 74);
    expect(bounds.height).toBeGreaterThan(250);
    const previous = await paper.getByRole('button',{name:'Página anterior'}).boundingBox();
    const next = await paper.getByRole('button',{name:'Próxima página'}).boundingBox();
    expect(previous.height).toBeGreaterThanOrEqual(44);
    expect(next.height).toBeGreaterThanOrEqual(44);
    expect(next.y + next.height).toBeLessThanOrEqual(height);
    const footer = await page.locator('[data-testid="app-footer"]:visible').boundingBox();
    const paperBounds = await paper.boundingBox();
    expect(footer.y - paperBounds.y - paperBounds.height).toBeCloseTo(width < 1024 ? 24 : 32, 0);
    await expect(paper.getByRole('combobox',{name:'Capítulo da leitura'})).toHaveValue('0-21');
    await page.screenshot({path:info.outputPath(`reader-height-${width}x${height}.png`),animations:'disabled'});
  }
});

test('vertical reader scrolling and mobile browser toolbar changes never turn or reflow a page', async ({page}, info) => {
  await forcePages(page);
  await page.setViewportSize(info.project.name === 'mobile' ? {width:390,height:844} : {width:768,height:1024});
  await page.goto('?hoje=2027-01-05#leitura/ler/2027-01-05');
  const paper = page.getByTestId('bible-pages');
  const flow = page.getByTestId('bible-page-flow');
  await expect(paper).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await paper.getByRole('button',{name:'Próxima página'}).click();
  const pageNumber = paper.locator('[aria-live="polite"]');
  await expect(pageNumber).toHaveText(/^Página 2 de /);
  const snapshot = () => page.evaluate(() => {
    const book = document.querySelector('[data-testid="bible-pages"]');
    const text = document.querySelector('[data-testid="bible-page-flow"]');
    return {
      paperHeight:book.offsetHeight,
      flowHeight:text.clientHeight,
      flowWidth:text.clientWidth,
      transform:text.style.transform,
      font:getComputedStyle(text.querySelector('[data-verse]')).fontSize,
      page:book.querySelector('[aria-live="polite"]').textContent,
      progress:localStorage.getItem('leitura2027.position'),
    };
  });
  const before = await snapshot();
  // Emulate the address bar moving while the large CSS viewport stays unchanged.
  await page.evaluate(() => {
    const book = document.querySelector('[data-testid="bible-pages"]');
    const realHeight = window.innerHeight;
    const realVisualHeight = window.visualViewport.height;
    window.readerTestGesture = (endX,endY,cancel=false,multi=false) => {
      const touch = (x,y,id=1) => new Touch({identifier:id,target:book,clientX:x,clientY:y});
      const start = touch(250,300);
      const end = touch(endX,endY);
      const touches = multi ? [start,touch(260,320,2)] : [start];
      book.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches,changedTouches:touches}));
      if (cancel) book.dispatchEvent(new TouchEvent('touchcancel',{bubbles:true,touches:[],changedTouches:[end]}));
      book.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[],changedTouches:[end]}));
    };
    window.readerTestToolbar = delta => {
      Object.defineProperty(window,'innerHeight',{configurable:true,get:()=>realHeight+delta});
      Object.defineProperty(window.visualViewport,'height',{configurable:true,get:()=>realVisualHeight+delta});
      window.dispatchEvent(new Event('resize'));
      window.visualViewport.dispatchEvent(new Event('resize'));
    };
  });
  for (const delta of [-90,0,-65,0]) {
    await page.evaluate(delta => {
      window.readerTestToolbar(delta);
      window.readerTestGesture(225,delta ? 80 : 530);
      window.scrollTo(0,delta ? 100 : 0);
    },delta);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    expect(await snapshot()).toEqual(before);
  }
  // Canceled horizontal motion and multi-touch must not be interpreted as page turns.
  await page.evaluate(() => {
    window.readerTestGesture(100,300,true);
    window.readerTestGesture(100,300,false,true);
  });
  expect(await snapshot()).toEqual(before);
  // A deliberate horizontal swipe still changes the page, followed by the normal button.
  await page.evaluate(() => window.readerTestGesture(100,300));
  await expect(pageNumber).toHaveText(/^Página 3 de /);
  await paper.getByRole('button',{name:'Página anterior'}).click();
  await expect(pageNumber).toHaveText(/^Página 2 de /);
});

test('automatic mobile reader scrolls, rotates into tablet spreads and keeps the same position', async ({page}, info) => {
  test.skip(info.project.name !== 'mobile', 'touch device and tablet rotation covered here');
  await page.setViewportSize({width:390,height:844});
  await page.goto('?hoje=2027-01-05#leitura/ler/2027-01-05');
  const paper = page.getByTestId('bible-pages');
  await expect(paper).toHaveAttribute('data-reader-layout','immersive');
  await expect(page.getByTestId('bible-scroll-flow')).toBeVisible();
  await expect(paper.getByRole('button',{name:'Próxima página'})).toHaveCount(0);
  const toolbar = page.locator('[data-reader-scroll-toolbar]');
  const assertToolbar = async () => {
    await expect(toolbar.getByRole('link',{name:'Voltar',exact:true})).toBeInViewport();
    await expect(toolbar.getByText('Leitura',{exact:true})).toBeInViewport();
    await expect(toolbar.getByTestId('reader-audio-toggle')).toHaveCount(0);
    await expect(paper.getByTestId('reader-audio-toggle')).toHaveAttribute('aria-expanded','false');
    await expect(toolbar.getByRole('button',{name:'Texto',exact:true})).toBeInViewport();
    await expect(toolbar.getByRole('link',{name:'Dia anterior',exact:true})).toBeInViewport();
    await expect(toolbar.getByRole('link',{name:'Próximo dia',exact:true})).toBeInViewport();
    await expect(toolbar.getByTestId('reader-day')).toBeInViewport();
    await expect(toolbar.getByRole('navigation').locator('[aria-expanded]')).toHaveCount(0);
    await expect(toolbar.getByRole('combobox')).toHaveCount(0);
    await expect(paper.getByRole('combobox',{name:'Capítulo da leitura'})).toHaveCount(1);
    await expect(paper.getByRole('combobox',{name:'Versão da Bíblia'})).toHaveCount(1);
  };
  await assertToolbar();
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path:info.outputPath('reader-mobile-continuous.png'),animations:'disabled'});
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.position'))['2027-01-05']?.read);
  await page.evaluate(() => {
    const target = document.querySelector('#v-0-14-12');
    const toolbar = document.querySelector('[data-reader-scroll-toolbar]');
    window.scrollTo(0,scrollY+target.getBoundingClientRect().top-toolbar.offsetHeight-8);
  });
  await expect.poll(saved).toBe('0-14-12');
  await assertToolbar();
  // Height-only changes from the browser chrome do not change the reading mode.
  await page.setViewportSize({width:390,height:750});
  await expect(paper).toHaveAttribute('data-reader-layout','immersive');
  await expect.poll(saved).toBe('0-14-12');
  for (const [width,height,layout] of [[768,1024,'editorial'],[1024,768,'spreads']]) {
    await page.setViewportSize({width,height});
    await expect(paper).toHaveAttribute('data-reader-layout',layout);
    await assertToolbar();
    await expect(page.locator('#v-0-14-12')).toBeInViewport();
    await expect.poll(saved).toBe('0-14-12');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (layout === 'spreads') {
      await expect(page.getByTestId('bible-spread').first()).toHaveCSS('column-count','2');
      expect(await page.getByTestId('bible-spread').count()).toBeGreaterThan(1);
      await expect(page.locator('#v-0-14-12')).toHaveCount(1);
    }
    await page.screenshot({path:info.outputPath(`reader-${layout}.png`),animations:'disabled'});
  }
  await page.getByRole('button',{name:'Texto',exact:true}).click();
  const settings = page.getByRole('dialog',{name:'Texto'});
  await settings.getByRole('button',{name:'Aumentar letra'}).click();
  await settings.getByRole('button',{name:'Páginas',exact:true}).click();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('bible-page-flow')).toBeVisible();
  await expect.poll(saved).toBe('0-14-12');
  await page.reload();
  await expect(page.getByTestId('bible-page-flow')).toBeVisible();
  await page.getByRole('button',{name:'Texto',exact:true}).click();
  await settings.getByRole('button',{name:'Rolagem contínua',exact:true}).click();
  await page.keyboard.press('Escape');
  await expect(paper).toHaveAttribute('data-reader-layout','spreads');
  await expect(page.locator('#v-0-14-12')).toBeInViewport();
  await expect.poll(saved).toBe('0-14-12');
});

test('reads the requested local editions and remembers the chosen version', async ({page}) => {
  await page.goto('#leitura');
  await page.evaluate(() => localStorage.removeItem('leitura2027.version'));
  const editions = [
    ['pt', 'Versão da Bíblia', 'local-nbv', 'pt-nbv', 'NBV - Nova Bíblia Viva'],
    ['en', 'Bible version', 'local-kjv', 'en-kjv', 'KJV - King James Version'],
    ['en', 'Bible version', 'local-bsb', 'en-bsb', null],
    ['es', 'Versión de la Biblia', 'local', 'es', 'RVR1909 - Reina-Valera 1909'],
    ['es', 'Versión de la Biblia', 'local-vbl', 'es-vbl', null],
    ['es', 'Versión de la Biblia', 'local', 'es', null],
  ];
  for (const [lang, label, id, dir, defaultLabel] of editions) {
    await page.goto(`?lang=${lang}&hoje=2027-01-05#leitura/ler/2027-01-05`);
    const select = page.getByTestId('bible-pages').getByRole('combobox', {name:label});
    await expect(select).toBeVisible();
    if (defaultLabel) {
      await expect(select).toHaveValue(id);
      await expect(select.locator('option').first()).toHaveAttribute('value', id);
      await expect(select.locator('option').first()).toHaveText(`${defaultLabel} (NCC)`);
      await expect(select).toHaveAttribute('title', `${defaultLabel} (NCC)`);
    }
    if (await select.inputValue() !== id) {
      const response = page.waitForResponse(r => new URL(r.url()).pathname.includes(`/bible/${dir}/`) && r.ok());
      await select.selectOption(id);
      await response;
    } else {
      await select.selectOption(id);
    }
    await expect(select).toHaveValue(id);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect.poll(() => page.evaluate(lang => JSON.parse(localStorage.getItem('leitura2027.version'))?.[lang]?.id, lang)).toBe(id);
    await page.reload();
    await expect(select).toHaveValue(id);
    await expect(page.getByTestId('chapter-drop-cap').first()).toBeVisible();
  }
});


test('reading plan card keeps its description and touch controls aligned on narrow screens in every language', async ({page}, info) => {
  test.skip(info.project.name !== 'desktop', 'all viewport widths are covered here');
  test.setTimeout(60000);
  for (const lang of ['en','pt','es','ro']) {
    await page.goto(`?lang=${lang}&hoje=2027-01-01#leitura`);
    const card = page.getByTestId('reading-plan-card');
    const label = card.locator('label');
    const description = card.locator('p').first();
    const selector = card.getByRole('combobox');
    const download = card.getByRole('button');
    await expect(card).toBeVisible();
    for (const width of [320,390,430,768,1440]) {
      await page.setViewportSize({width,height:900});
      await page.evaluate(() => document.fonts.ready);
      const [bounds, heading, copy, select, pdf] = await Promise.all(
        [card,label,description,selector,download].map(item => item.boundingBox())
      );
      for (const control of [select,pdf]) {
        expect(control.height).toBeGreaterThanOrEqual(44);
        expect(control.x).toBeGreaterThanOrEqual(bounds.x);
        expect(control.x + control.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1);
      }
      if (width < 1024) {
        expect(select.y).toBeGreaterThan(copy.y + copy.height);
        expect(Math.abs(heading.x - select.x)).toBeLessThanOrEqual(1);
        if (width < 375) {
          expect(pdf.y).toBeGreaterThan(select.y + select.height);
          expect(Math.abs(select.width - pdf.width)).toBeLessThanOrEqual(1);
        } else {
          expect(Math.abs(select.y - pdf.y)).toBeLessThanOrEqual(1);
          expect(Math.abs(select.height - pdf.height)).toBeLessThanOrEqual(1);
          expect(Math.abs(select.width - pdf.width)).toBeLessThanOrEqual(1);
          expect(pdf.x).toBeGreaterThan(select.x + select.width);
        }
      } else {
        expect(select.x).toBeGreaterThan(heading.x + heading.width);
        expect(pdf.x).toBeGreaterThan(select.x + select.width);
        expect(Math.abs(select.y + select.height / 2 - (pdf.y + pdf.height / 2))).toBeLessThanOrEqual(1);
      }
      if (lang === 'en' && width === 390) await card.screenshot({path:info.outputPath('reading-plan-card-mobile.png'),animations:'disabled'});
    }
  }
});

test('displays original BSB headings in pages, scrolling and landscape spreads without duplicating verses', async ({page}, info) => {
  await page.goto('?lang=en&hoje=2027-01-01#leitura/ler/2027-01-01/0-1');
  const select = page.getByRole('combobox',{name:'Bible version'});
  await expect(select).toBeVisible();
  await select.selectOption('local-bsb');
  const creation = page.locator('[data-verse-block="0-1-1"]');
  const firstDay = page.locator('[data-verse-block="0-1-3"]');
  await expect(creation.getByTestId('bible-section-heading')).toHaveText('The Creation');
  await expect(firstDay.getByTestId('bible-section-heading')).toHaveText('The First Day');
  await expect(page.locator('[data-verse="0-1-1"]')).toHaveCount(1);
  await expect(page.locator('[data-verse="0-1-3"]')).toHaveCount(1);
  await expect(firstDay.locator('[data-verse="0-1-3"]')).not.toContainText('The First Day');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  if (info.project.name === 'desktop') {
    await page.setViewportSize({width:950,height:700});
    await expect(page.getByTestId('bible-spread').first()).toBeVisible();
    await expect(firstDay.getByTestId('bible-section-heading')).toHaveCount(1);
    await expect(page.locator('[data-verse="0-1-3"]')).toHaveCount(1);
  }
  await select.selectOption('local-kjv');
  await expect(page.locator('[data-verse="0-1-1"]')).toHaveCount(1);
  await expect(page.getByTestId('bible-section-heading')).toHaveCount(0);
});

test('KJV loads recorded narration after saved reading progress and never labels pending audio as device voice', async ({page}) => {
  // Reproduce resumed reading with an existing verse anchor but no audio
  // position. Control metadata resolution to assert the pending credit state.
  await page.addInitScript(() => {
    window.pendingKjvMetadata = [];
    window.Audio = class extends EventTarget {
      constructor() { super(); this.duration = 300; this.dataset = {}; }
      set src(url) {
        this._src = url;
        if (this.onloadedmetadata) window.pendingKjvMetadata.push(() => this.onloadedmetadata?.());
      }
      get src() { return this._src; }
      removeAttribute() { this._src = ''; }
      load() {}
      pause() {}
    };
  });
  await page.goto('?lang=en&hoje=2027-01-07#leitura/ler/2027-01-07/ouvir');
  const credits = page.getByTestId('narration-credits');
  await expect(page.getByText('Loading narration…',{exact:true})).toBeVisible();
  await expect(credits).not.toContainText("The voice is your device's.");
  await expect.poll(() => page.evaluate(() => window.pendingKjvMetadata.length)).toBe(3);
  await page.evaluate(() => window.pendingKjvMetadata.splice(0).forEach(resolve => resolve()));
  await expect(credits).toContainText('Recorded narration: King James Version — Dan Wagner');
  await expect(credits.getByRole('link',{name:'Recording terms of use'})).toHaveAttribute('href','https://www.audiotreasure.com/faq.htm');
  await expect(page.getByText('Chapter audio. This recording has no verse-level synchronization.')).toBeVisible();
  await expect(page.getByTestId('audio-dock').getByRole('heading',{name:'Genesis 21',exact:true})).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.position'))['2027-01-07'].read)).toBe('0-21-12');
});

test('Portuguese NBV uses Dora chapter audio and CC BY-SA attribution', async ({page}) => {
  // Deterministic metadata mock; no third-party audio requests in CI.
  await page.addInitScript(() => {
    window.doraMetadata = [];
    window.Audio = class extends EventTarget {
      constructor() { super(); this.duration = 219; this.dataset = {}; }
      set src(url) {
        this._src = url;
        if (this.onloadedmetadata) window.doraMetadata.push({url, resolve: () => this.onloadedmetadata?.()});
      }
      get src() { return this._src; }
      removeAttribute() { this._src = ''; }
      load() {}
      pause() {}
    };
  });
  await page.goto('?lang=pt&hoje=2027-01-01#leitura/plano/traditional-price/ler/2027-01-01/0-1');
  const version = page.getByRole('combobox',{name:'Versão da Bíblia'});
  await expect(version).toBeVisible();
  await version.selectOption('local-nbv');
  await expect(page.locator('[data-verse="0-1-1"]')).toContainText('No princípio Deus criou os céus e a terra.');
  await page.getByTestId('reader-audio-toggle').click();
  const credits = page.getByTestId('narration-credits');
  await expect(page.getByText('Carregando narração…',{exact:true})).toBeVisible();
  await expect(credits).not.toContainText('A voz é a do seu aparelho.');
  await expect.poll(() => page.evaluate(() => window.doraMetadata.map(x=>x.url))).toEqual([
    'https://mp3.only.bible/v3/pt/nbv-pt/ai-pf-dora/gen-001.mp3',
    'https://mp3.only.bible/v3/pt/nbv-pt/ai-pf-dora/gen-002.mp3',
    'https://mp3.only.bible/v3/pt/nbv-pt/ai-pf-dora/gen-003.mp3',
  ]);
  await page.evaluate(() => window.doraMetadata.splice(0).forEach(x=>x.resolve()));
  await expect(credits).toContainText('Narração gravada: Nova Bíblia Viva — IA Dora');
  await expect(credits.getByRole('link',{name:'Termos de uso da gravação'})).toHaveAttribute('href','https://creativecommons.org/licenses/by-sa/4.0/');
  await expect(credits).toContainText('CC BY-SA 4.0');
});

test('audio dock is opt-in, keeps the paper visible, adapts to every screen and stops playback on close', async ({page}, info) => {
  await page.addInitScript(() => {
    window.audioRequests = [];
    window.audioPlays = 0;
    window.audioPauses = 0;
    window.Audio = class extends EventTarget {
      constructor() { super(); this.duration = 219; this.dataset = {}; this.currentTime = 0; this.paused = true; this.readyState = 1; }
      set src(url) { this._src = url; window.audioRequests.push(url); if (this.onloadedmetadata) queueMicrotask(() => this.onloadedmetadata?.()); }
      get src() { return this._src; }
      removeAttribute() { this._src = ''; }
      load() {}
      play() { this.paused = false; window.audioPlays++; this.dispatchEvent(new Event('playing')); return Promise.resolve(); }
      pause() { this.paused = true; window.audioPauses++; this.dispatchEvent(new Event('pause')); }
    };
  });
  await page.goto('?lang=pt&hoje=2027-01-01#leitura/plano/traditional-price/ler/2027-01-01/0-1');
  const paper = page.getByTestId('bible-pages');
  await paper.getByRole('combobox',{name:'Versão da Bíblia'}).selectOption('local-nbv');
  const toggle = paper.getByTestId('reader-audio-toggle');
  const dock = page.getByTestId('audio-dock');
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  await expect(dock).toHaveCount(0);
  expect(await page.evaluate(() => window.audioRequests.length)).toBe(0);
  const header = await toggle.boundingBox();
  expect(header.width).toBeGreaterThanOrEqual(44);
  await toggle.click();
  await expect(dock).toBeVisible();
  await expect(paper).toBeVisible();
  await expect(dock.getByText('Nova Bíblia Viva — IA Dora',{exact:true})).toBeVisible();
  expect(await page.evaluate(() => window.audioPlays)).toBe(0);
  await dock.getByRole('button',{name:'Ouvir',exact:true}).click();
  await expect(dock.getByRole('button',{name:'Pausar',exact:true})).toBeVisible();
  await expect(paper.locator('[data-verse][aria-current="true"]')).toHaveCount(0);
  const sizes = info.project.name === 'mobile' ? [[320,700],[390,844],[768,1024],[1024,768]] : [[1440,900],[1280,800]];
  for (const [width,height] of sizes) {
    await page.setViewportSize({width,height});
    await expect(dock).toBeInViewport();
    await expect(paper).toBeVisible();
    const controls = await Promise.all([
      paper.getByRole('heading',{level:2}).boundingBox(),
      paper.getByRole('combobox',{name:'Capítulo da leitura'}).boundingBox(),
      paper.getByRole('combobox',{name:'Versão da Bíblia'}).boundingBox(),
      toggle.boundingBox(),
    ]);
    for (let i=1;i<controls.length;i++) {
      expect(Math.abs(controls[i].y+controls[i].height/2-controls[0].y-controls[0].height/2)).toBeLessThan(3);
      expect(controls[i].x).toBeGreaterThanOrEqual(controls[i-1].x+controls[i-1].width-1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect.poll(async () => (await dock.boundingBox()).width).toBeLessThanOrEqual(840);
    await page.screenshot({path:info.outputPath(`unified-${width}.png`),animations:'disabled'});
  }
  const pauses = await page.evaluate(() => window.audioPauses);
  await dock.getByRole('button',{name:'Fechar áudio'}).click();
  await expect(dock).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-expanded','false');
  expect(await page.evaluate(() => window.audioPauses)).toBeGreaterThan(pauses);
  await expect(paper).toBeVisible();
  await expect(paper.getByRole('combobox',{name:'Capítulo da leitura'})).toHaveValue('0-1');
  await expect(page.getByTestId('narration-credits')).toHaveCount(0);
  await toggle.click();
  await expect(dock.getByRole('button',{name:'Ouvir',exact:true})).toBeEnabled();
  await dock.getByRole('button',{name:'Ouvir',exact:true}).click();
  const plays = await page.evaluate(() => window.audioPlays);
  await paper.getByRole('combobox',{name:'Versão da Bíblia'}).selectOption('local');
  await expect(dock).toHaveCount(0);
  await expect(toggle).toHaveCount(0);
  expect(await page.evaluate(()=>window.deviceSpeechCalls)).toBe(0);
  expect(await page.evaluate(() => window.audioPlays)).toBe(plays);
});


test('thematic reading plays Genesis, Psalms and Hebrews in order, and chapter navigation and completion stay in sync', async ({page}, info) => {
  await page.addInitScript(() => {
    window.chapterPlays = [];
    window.Audio = class extends EventTarget {
      constructor() { super(); this.duration = 60; this.dataset = {}; this.currentTime = 0; this.paused = true; this.ended = false; this.readyState = 1; }
      set src(url) {
        const previous = this._src;
        this._src = url; this.currentSrc = url; this.currentTime = 0; this.paused = true; this.ended = false;
        if (this.onloadedmetadata) queueMicrotask(() => this.onloadedmetadata?.());
        else queueMicrotask(() => {
          this.dispatchEvent(new Event('loadedmetadata'));
          if (previous) this.dispatchEvent(new Event('pause'));
        });
      }
      get src() { return this._src; }
      removeAttribute() { this._src = ''; }
      load() {}
      play() { this.paused = false; this.ended = false; window.activeNarration = this; window.chapterPlays.push(this._src); this.dispatchEvent(new Event('playing')); return Promise.resolve(); }
      pause() { this.paused = true; this.dispatchEvent(new Event('pause')); }
      finish() { this.currentTime = this.duration; this.ended = true; this.paused = true; this.dispatchEvent(new Event('timeupdate')); this.dispatchEvent(new Event('pause')); this.dispatchEvent(new Event('ended')); }
    };
  });
  await page.goto('?lang=en&hoje=2027-01-01#leitura/plano/thematic/ler/2027-01-01/0-1/ouvir');
  const paper = page.getByTestId('bible-pages');
  const dock = page.getByTestId('audio-dock');
  const chapter = paper.getByRole('combobox',{name:'Reading chapter'});
  const heading = dock.getByRole('heading');
  await expect(dock.getByText('King James Version — Dan Wagner',{exact:true})).toBeVisible();
  await expect(heading).toHaveText('Genesis 1');
  await expect(chapter.locator('option')).toHaveText(['Genesis 1','Genesis 2','Psalms 8','Hebrews 1']);
  // Chapter picker changes both paper and paused audio, without autoplay.
  await chapter.selectOption('57-1');
  await expect(heading).toHaveText('Hebrews 1');
  await expect(chapter).toHaveValue('57-1');
  await expect(paper.locator('#v-57-1-1')).toBeInViewport();
  expect(await page.evaluate(() => window.chapterPlays)).toEqual([]);
  const slider = dock.getByRole('slider',{name:'Audio position'});
  await expect.poll(async () => Number(await slider.inputValue())).toBe(180);
  await dock.getByRole('button',{name:'Forward 10 seconds'}).click();
  await expect.poll(async () => Number(await slider.inputValue())).toBe(190);
  await expect(dock.getByRole('button',{name:'Next audio chapter'})).toBeDisabled();
  await dock.getByRole('button',{name:'Previous audio chapter'}).click();
  await expect(heading).toHaveText('Psalms 8');
  await expect(chapter).toHaveValue('18-8');
  await dock.getByRole('button',{name:'Previous audio chapter'}).click();
  await expect(heading).toHaveText('Genesis 2');
  await dock.getByRole('button',{name:'Previous audio chapter'}).click();
  await expect(heading).toHaveText('Genesis 1');
  await expect(dock.getByRole('button',{name:'Previous audio chapter'})).toBeDisabled();
  await dock.getByRole('button',{name:'Audio options'}).click();
  const mark = dock.getByTestId('audio-completion');
  await expect(mark).toHaveText('Mark chapter as read: Genesis 1');
  await mark.click();
  await expect(mark).toHaveAttribute('aria-pressed','true');
  await expect(dock.getByTestId('audio-day-completion')).toHaveAttribute('aria-pressed','false');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.thematic.chapters')))).toEqual(['2027-01-01:0-1']);
  await dock.getByRole('button',{name:'Audio options'}).click();
  await dock.getByRole('button',{name:'Listen',exact:true}).click();
  for (const [ref,id,url] of [
    ['Genesis 2','0-2','01_Genesis002.mp3'],
    ['Psalms 8','18-8','19_Psalms008.mp3'],
    ['Hebrews 1','57-1','58_Hebrews001.mp3']
  ]) {
    await page.evaluate(() => window.activeNarration.finish());
    await expect(heading).toHaveText(ref);
    await expect(chapter).toHaveValue(id);
    await expect(dock.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.chapterPlays.at(-1))).toContain(url);
  }
  // Going back or forward during real playback does not pause unexpectedly.
  await dock.getByRole('button',{name:'Previous audio chapter'}).click();
  await expect(heading).toHaveText('Psalms 8');
  await expect(dock.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
  await dock.getByRole('button',{name:'Next audio chapter'}).click();
  await expect(heading).toHaveText('Hebrews 1');
  await expect(dock.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
  await chapter.selectOption('0-2');
  await expect(heading).toHaveText('Genesis 2');
  await expect(dock.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
  await chapter.selectOption('57-1');
  await expect(heading).toHaveText('Hebrews 1');
  await page.evaluate(() => window.activeNarration.finish());
  await expect(dock.getByRole('button',{name:'Listen',exact:true})).toBeVisible();
  await expect(heading).toHaveText('Hebrews 1');
  await expect.poll(async () => Number(await slider.inputValue())).toBe(240);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('leitura2027.thematic.read') || '[]'))).not.toContain('2027-01-01');
  if (info.project.name === 'mobile') await page.setViewportSize({width:320,height:700});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path:info.outputPath('thematic-hebrews.png'), animations:'disabled'});
});

// A deterministic provider fixture: text is synthetic, not a copied edition.
test('groups versions by scripture language, preserves cross-language text choices, and resets to interface defaults', async ({page}) => {
  const editions = [
    ['ron_wp','ro-RO','Text demonstrativ'],
    ['cmn_cu1','zh-CN','简体中文示例'],
    ['cmn_cbs','zh-CN','当代译本示例'],
    ['pan_irv','pa-IN','ਪੰਜਾਬੀ ਨਮੂਨਾ'],
    ['pan_bib','pa-IN','ਪੰਜਾਬੀ ਦੂਜਾ ਨਮੂਨਾ'],
  ];
  await page.route('https://bible.helloao.org/api/**', async route => {
    const [,id,book,number]=new URL(route.request().url()).pathname.match(/^\/api\/([^/]+)\/([^/]+)\/(\d+)\.simple\.json$/) || [];
    const found=editions.find(v=>v[0]===id);
    if (!found) return route.abort();
    await route.fulfill({json:{translation:{id},book:{id:book, commonName:found[2]},chapter:{number:Number(number),content:[{type:'heading',text:`${found[2]} heading`},{type:'verse',number:1,text:`${found[2]} 1`},{type:'verse',number:3,text:`${found[2]} 3`}]}}});
  });
  await page.goto('?lang=en#leitura/plano/thematic/ler/2027-01-01/0-1');
  const header=page.getByRole('banner');
  const select=page.getByRole('combobox',{name:'Bible version'});
  await expect(select).toHaveValue('local-kjv');
  await expect(header.getByRole('group',{name:'Idioma / Language'}).getByRole('button')).toHaveCount(4);
  expect(await select.locator('optgroup').evaluateAll(groups=>groups.map(g=>g.label))).toEqual(['English','Português','Español','Română','Mandarin / 中文','Punjabi / ਪੰਜਾਬੀ']);
  expect(await select.locator('optgroup[label="Mandarin / 中文"] option').evaluateAll(os=>os.map(o=>o.value))).toEqual(['helloao-cmn_cu1','helloao-cmn_cbs']);
  expect(await select.locator('optgroup[label="Punjabi / ਪੰਜਾਬੀ"] option').evaluateAll(os=>os.map(o=>o.value))).toEqual(['helloao-pan_irv','helloao-pan_bib']);
  // Cross-language local texts with the same historical ID must be distinct.
  await select.selectOption('local-es');
  await expect(page.locator('[data-verse="0-1-1"]')).toHaveAttribute('lang','es-ES');
  await select.selectOption('local-pt');
  await expect(page.locator('[data-verse="0-1-1"]')).toHaveAttribute('lang','pt-BR');
  for(const [id,locale,phrase] of editions) {
    await select.selectOption(`helloao-${id}`);
    const verse=page.locator('[data-verse="0-1-1"]');
    await expect(verse).toHaveAttribute('lang',locale);
    await expect(verse).toContainText(phrase);
    await expect(page.locator('[data-verse="0-1-2"]')).toHaveCount(0);
    await expect(page.getByTestId('bible-section-heading').first()).toContainText(phrase);
    await expect(page.locator('html')).toHaveAttribute('lang','en');
    await expect(page.getByTestId('audio-dock')).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  await page.reload();
  await expect(select).toHaveValue('helloao-pan_bib');
  await expect(page.locator('[data-verse="0-1-1"]')).toHaveAttribute('lang','pa-IN');
  await expect(page.getByTestId('reader-audio-toggle')).toHaveCount(0);
  await expect(page.getByTestId('audio-dock')).toHaveCount(0);
  expect(await page.evaluate(()=>window.deviceSpeechCalls)).toBe(0);
  // Selecting even the current UI language restores its own default edition.
  await header.getByRole('button',{name:'English',exact:true}).click();
  await expect(select).toHaveValue('local-kjv');
  await header.getByRole('button',{name:'Português',exact:true}).click();
  await expect(page.getByRole('combobox',{name:'Versão da Bíblia'})).toHaveValue('local-nbv');
  await header.getByRole('button',{name:'Español',exact:true}).click();
  await expect(page.getByRole('combobox',{name:'Versión de la Biblia'})).toHaveValue('local');
  await header.getByRole('button',{name:'Română',exact:true}).click();
  await expect(page.getByRole('combobox',{name:'Versiunea Bibliei'})).toHaveValue('helloao-ron_wp');
});

test('plays Montoya and the three HelloAO recordings only on request, with chapter navigation', async ({page}) => {
  await page.addInitScript(() => {
    window.newAudioRequests=[];
    window.newAudioPlays=[];
    window.Audio=class extends EventTarget {
      constructor(){super();this.duration=180;this.dataset={};this.currentTime=0;this.paused=true;this.readyState=1;}
      set src(url){this._src=url;window.newAudioRequests.push(url);if(this.onloadedmetadata)queueMicrotask(()=>this.onloadedmetadata?.());}
      get src(){return this._src;}
      removeAttribute(){this._src='';}
      load(){}
      play(){this.paused=false;window.newAudioPlays.push(this._src);this.dispatchEvent(new Event('playing'));return Promise.resolve();}
      pause(){this.paused=true;this.dispatchEvent(new Event('pause'));}
    };
  });
  await page.route('https://bible.helloao.org/api/**',async route=>{
    const [,id,book,number]=new URL(route.request().url()).pathname.match(/^\/api\/([^/]+)\/([^/]+)\/(\d+)\.simple\.json$/)||[];
    if(!id)return route.abort();
    await route.fulfill({json:{translation:{id},book:{id:book,commonName:book},chapter:{number:Number(number),content:[{type:'verse',number:1,text:'Example text'},{type:'verse',number:2,text:'Example two'}]}}});
  });
  const date='2027-01-01';
  await page.goto(`?lang=en#leitura/plano/thematic/ler/${date}/0-1`);
  await page.getByRole('combobox',{name:'Bible version'}).selectOption('local-es');
  await expect(page.locator('[data-verse="0-1-1"]')).toBeVisible();
  await expect(page.getByTestId('audio-dock')).toHaveCount(0);
  expect(await page.evaluate(()=>window.newAudioRequests.length)).toBe(0);
  await page.getByTestId('reader-audio-toggle').click();
  await expect(page.getByTestId('audio-dock').getByText('Reina-Valera 1909 — Samuel Montoya',{exact:true})).toBeVisible();
  await expect(page.getByTestId('narration-credits')).toContainText('Samuel Montoya');
  expect(await page.evaluate(()=>window.newAudioRequests.includes('https://theaudiopower.com/SRV/Recordings/G%C3%A9nesis%201.mp3'))).toBe(true);
  expect(await page.evaluate(()=>window.newAudioPlays.length)).toBe(0);
  for(const [lang,label,play,pause,close,id,title,base] of [
    ['en','Bible version','Listen','Pause','Close audio','helloao-ron_wp','Biblia Cornilescu — WordProject','https://audio.bible.helloao.org/api/ron_924/GEN/1/audio/wordproject.mp3'],
    ['en','Bible version','Listen','Pause','Close audio','helloao-cmn_cu1','新标点和合本 — 普通话 (Mandarin)','https://audio.bible.helloao.org/api/cmn_cuv/GEN/1/audio/mandarin.mp3'],
    ['en','Bible version','Listen','Pause','Close audio','helloao-pan_irv','Punjabi IRV — Davar Partners International','https://vachan.sgp1.cdn.digitaloceanspaces.com/audio_bibles/pan/irv/gen/1.mp3'],
  ]) {
    await page.goto(`?lang=${lang}#leitura/plano/thematic/ler/${date}/0-1`);
    await page.getByRole('combobox',{name:label}).selectOption(id);
    await expect(page.locator('[data-verse="0-1-1"]')).toBeVisible();
    const dock=page.getByTestId('audio-dock');
    if(!await dock.isVisible())await page.getByTestId('reader-audio-toggle').click();
    await expect(dock.getByText(title,{exact:true})).toBeVisible();
    await expect(page.getByTestId('narration-credits')).toContainText(title);
    expect(await page.evaluate(url=>window.newAudioRequests.includes(url),base)).toBe(true);
    await dock.getByRole('button',{name:play,exact:true}).click();
    await expect(dock.getByRole('button',{name:pause,exact:true})).toBeVisible();
    await dock.getByRole('button',{name:pause,exact:true}).click();
    await dock.getByRole('button',{name:close}).click();
    await expect(dock).toHaveCount(0);
  }
});

test('unsupported editions and legacy listen links render reading only and never use speech synthesis', async ({page}) => {
  await page.goto('?lang=pt#leitura/plano/thematic/ler/2027-01-01/0-1/ouvir');
  const verse = page.locator('[data-verse="0-1-1"]');
  await expect(verse).toBeVisible();
  await expect(page.getByTestId('reader-audio-toggle')).toHaveCount(0);
  await expect(page.getByTestId('audio-dock')).toHaveCount(0);
  await verse.click();
  await expect(page.getByRole('button',{name:'Ouvir daqui'})).toHaveCount(0);
  await expect(page.getByRole('link',{name:'Compartilhar no WhatsApp'})).toBeVisible();
  expect(await page.evaluate(()=>window.deviceSpeechCalls)).toBe(0);
});
test('a failed recorded source never falls back to speech synthesis', async ({page}) => {
  await page.addInitScript(() => {
    window.Audio = class extends EventTarget {
      set src(url){queueMicrotask(()=>this.onerror?.());}
      removeAttribute(){}
      load(){}
    };
  });
  await page.goto('?lang=en#leitura/plano/thematic/ler/2027-01-01/0-1/ouvir');
  const dock = page.getByTestId('audio-dock');
  await expect(dock.getByText('Audio currently unavailable.',{exact:true})).toBeVisible();
  await expect(dock.getByRole('button',{name:'Listen',exact:true})).toBeDisabled();
  await expect(page.locator('[data-verse="0-1-1"]')).toBeVisible();
  expect(await page.evaluate(()=>window.deviceSpeechCalls)).toBe(0);
});

test('Punjabi IRV exposes the source player on an audio failure and PCV has no audio', async ({page}) => {
  await page.addInitScript(() => {
    window.Audio = class extends EventTarget {
      set src(url){queueMicrotask(()=>this.onerror?.());}
      removeAttribute(){}
      load(){}
    };
  });
  await page.route('https://bible.helloao.org/api/**',async route=>{
    const [,id,book,number]=new URL(route.request().url()).pathname.match(/^\/api\/([^/]+)\/([^/]+)\/(\d+)\.simple\.json$/)||[];
    if(!id)return route.abort();
    await route.fulfill({json:{translation:{id},book:{id:book,commonName:book},chapter:{number:Number(number),content:[{type:'verse',number:1,text:'Example text'}]}}});
  });
  await page.goto('?lang=en#leitura/plano/thematic/ler/2027-01-01/0-1');
  const select=page.getByRole('combobox',{name:'Bible version'});
  await select.selectOption('helloao-pan_irv');
  await expect(page.locator('[data-verse="0-1-1"]')).toBeVisible();
  await page.getByTestId('reader-audio-toggle').click();
  const dock=page.getByTestId('audio-dock');
  await expect(dock.getByText('Audio currently unavailable.',{exact:true})).toBeVisible();
  const external=page.getByTestId('narration-credits').getByRole('link',{name:'Listen on Talking Bibles (opens new tab)'});
  await expect(external).toHaveAttribute('href','https://listen.talkingbibles.org/en/language/pan-0071-04-bb/01_genesis?chapter=1');
  await select.selectOption('helloao-pan_bib');
  await expect(page.getByTestId('external-audio-link')).toHaveCount(0);
  await expect(page.getByTestId('audio-dock')).toHaveCount(0);
  expect(await page.evaluate(()=>window.deviceSpeechCalls)).toBe(0);
});
