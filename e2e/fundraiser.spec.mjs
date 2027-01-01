import { test, expect } from '@playwright/test';

const eventCsv = [
  'row_id,title,start_date,status,fundraiser_data_sheet_id,fundraiser_data_gid,church',
  'fund-1,Fixture Fundraiser,1/1/2027,confirmed,fixture-funds,0,orangevale',
  'fund-2,Fixture Not Reported,1/2/2027,confirmed,fixture-funds,1,orangevale',
  'fund-3,Fixture Zero Donations,1/3/2027,confirmed,fixture-funds,2,orangevale',
  'ordinary,Fixture Ordinary Event,1/4/2027,confirmed,,,orangevale',
  'fund-4,Fixture Partial Data,1/5/2027,confirmed,fixture-funds,3,orangevale',
].join('\n');

test('agenda shows live sheet totals, exact cents, zero and missing monthly values', async ({page}, info) => {
  await page.clock.setFixedTime(new Date('2027-01-01T18:00:00Z'));
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (['127.0.0.1','localhost'].includes(url.hostname)) return route.continue();
    if (url.hostname !== 'docs.google.com' || !url.pathname.endsWith('/export')) return route.abort();
    const gid = url.searchParams.get('gid');
    let body;
    if (url.pathname.includes('/fixture-funds/')) {
      const header = 'month,goal,current,deadline,donate_url\n';
      body = header + (gid === '0' ? '01/2027,50000,32500.50,01/31/2027,https://example.com/donate' :
        gid === '1' ? '12/2026,1000,750,12/31/2026,' : gid === '2' ? '01/2027,2500,0,01/31/2027,' : '01/2027,2500,,01/31/2027,');
    } else {
      body = gid === '1646991692' ? 'id,hex\n1,#2B4C7E' : gid === '1434227925' ? 'key,value\nevents_tabs,0' : eventCsv;
    }
    return route.fulfill({status:200,contentType:'text/csv',headers:{'access-control-allow-origin':'*'},body});
  });

  const labels = [
    ['pt','Arrecadado','Meta','indisponíveis'],
    ['en','Raised','Goal','not available yet'],
    ['es','Recaudado','Meta','no están disponibles'],
    ['ro','Strâns','Obiectiv','nu sunt încă disponibile'],
  ];
  for (const [lang,raised,goal,unavailable] of labels) {
    await page.goto(`?lang=${lang}#agenda`);
    const box = title => page.getByRole('button',{name:new RegExp(title)}).getByTestId('fundraiser-summary');
    const summary = box('Fixture Fundraiser');
    const missingEvent = page.getByRole('button',{name:/Fixture Not Reported/});
    const partialEvent = page.getByRole('button',{name:/Fixture Partial Data/});
    const zero = box('Fixture Zero Donations');
    await expect(summary.getByTestId('fundraiser-raised')).toHaveText('$32,500.50');
    await expect(summary.getByTestId('fundraiser-goal')).toHaveText('$50,000');
    await expect(summary.getByText(raised,{exact:true})).toBeVisible();
    await expect(summary.getByText(goal,{exact:true})).toBeVisible();
    await expect(summary.locator('[role="progressbar"]')).toHaveAttribute('aria-valuenow','65');
    await expect(summary).toContainText('$17,499.50');
    await expect(missingEvent).toBeVisible();
    await expect(missingEvent.getByTestId('fundraiser-summary')).toHaveCount(0);
    await expect(missingEvent).not.toContainText(unavailable);
    await expect(partialEvent).toBeVisible();
    await expect(partialEvent.getByTestId('fundraiser-summary')).toHaveCount(0);
    await expect(zero.getByTestId('fundraiser-raised')).toHaveText('$0');
    await expect(zero.getByTestId('fundraiser-goal')).toHaveText('$2,500');
    await expect(zero.locator('[role="progressbar"]')).toHaveAttribute('aria-valuenow','0');
    await expect(page.getByRole('button',{name:/Fixture Ordinary Event/}).getByTestId('fundraiser-summary')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (lang === 'en') {
      await summary.screenshot({path:info.outputPath('fundraiser-summary.png')});
      await page.getByRole('button',{name:/Fixture Fundraiser/}).click();
      await expect(page.getByRole('link',{name:'Donate',exact:true})).toHaveAttribute('href','https://example.com/donate');
    }
  }
});
