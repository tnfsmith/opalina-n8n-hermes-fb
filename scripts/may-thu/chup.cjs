const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' }); const loi = []; p.on('pageerror', e => loi.push('ERR ' + e.message)); p.on('console', m => m.type() === 'error' && loi.push(m.text()));
await p.goto('http://127.0.0.1:8099/#/web/DL1W'); await p.waitForSelector('#hop-tep .o-web'); await p.waitForTimeout(800); await p.locator('#hop-tep').scrollIntoViewIfNeeded(); await p.locator('#hop-tep').screenshot({ path: __dirname + '/1.png' });
await p.locator('#hop-tep details.tep-doan summary').click().catch(()=>{}); await p.waitForTimeout(300); await p.locator('#hop-tep').screenshot({ path: __dirname + '/1b.png' });
await p.click('#hop-tep .luoi-web .o-web:nth-child(3) button[title="Đặt làm ảnh chính"]'); await p.waitForTimeout(200); console.log(await p.locator('#hop-tep h4').allInnerTexts());
await p.locator('.nut-chinh button.primary, .nut-chinh button').nth(1).click(); await p.waitForTimeout(200); console.log('toast:', await p.locator('#toast').innerText());
await p.locator('#hop-tep button', { hasText: 'Lưu ảnh, clip' }).click(); await p.waitForTimeout(800); console.log(await (await fetch('http://127.0.0.1:8098')).text());
await p.setViewportSize({ width: 390, height: 844 }); await p.goto('about:blank'); await p.goto('http://127.0.0.1:8099/#/web/DP1W'); await p.waitForSelector('#hop-tep .o-web'); await p.waitForTimeout(500); await p.locator('#hop-tep').screenshot({ path: __dirname + '/2.png' }); await p.goto('http://127.0.0.1:8099/#/web'); await p.waitForTimeout(500); await p.screenshot({ path: __dirname + '/3.png' });
console.log(loi); await b.close(); })();
