/**
 * 팝앱 라이브 검증 — 390×844 모바일 뷰포트에서 실제 브라우저로 확인한다.
 * 사용: BASE=https://... OUT=/workspace/downloads/pop-app-2026-12-02 node scripts/verify.mjs
 */
import { chromium } from '/workspace/e2e/node_modules/playwright-core/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const BASE = process.env.BASE || 'http://127.0.0.1:4180';
const OUT = process.env.OUT || '/workspace/tmp/popapp-shots';
const PROMPT = process.env.PROMPT || '시험 D-day까지 남은 날을 세는 앱';
fs.mkdirSync(OUT, { recursive: true });

const exe = path.join(os.homedir(), '.cache/ms-playwright/chromium-1140/chrome-linux/chrome');
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  locale: 'ko-KR',
  userAgent:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
});

const errors = [];
const failed = [];
/* 이 환경에는 시스템 글꼴 설정이 없어 라틴 글자가 세리프로 대체된다.
   실제 아이폰(SF/Noto Sans)과 같은 모습으로 찍기 위해 sans 글꼴을 지정한다. */
await ctx.addInitScript(() => {
  const css = 'html,body,body *{font-family:"Liberation Sans","Noto Sans CJK KR","Noto Color Emoji",sans-serif !important}';
  const add = () => {
    try {
      const s = document.createElement('style');
      s.textContent = css;
      (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
});
ctx.on('page', (p) => {
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(p.url() + ' :: ' + m.text());
  });
  p.on('pageerror', (e) => errors.push(p.url() + ' :: pageerror ' + e.message));
  p.on('requestfailed', (r) => {
    if (!r.url().startsWith('data:')) failed.push(r.url() + ' :: ' + (r.failure() ? r.failure().errorText : ''));
  });
});

const page = await ctx.newPage();
const results = {};

/* 1) 홈 · 피드 */
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
results.title = await page.title();
results.viewport = await page.evaluate(() => window.innerWidth + 'x' + window.innerHeight);
results.cards = await page.locator('#feedGrid .card').count();
await page.waitForTimeout(350);
await page.screenshot({ path: path.join(OUT, '01-home.png') });

/* 2) 시드 미니앱 실행 */
await page.locator('#feedGrid .card').first().click();
await page.waitForSelector('#viewer:not([hidden])');
await page.waitForTimeout(900);
const viewerTitle = await page.locator('#viewerTitle').innerText();
const frame = page.frameLocator('#appFrame');
const seedText = (await frame.locator('body').innerText()).replace(/\s+/g, ' ').trim();
results.seed = { title: viewerTitle, textLength: seedText.length, preview: seedText.slice(0, 60) };
await page.screenshot({ path: path.join(OUT, '02-seed-app.png') });

/* 시드 앱 조작: 룰렛 돌리기 */
let spinWorked = false;
try {
  const spin = frame.locator('button', { hasText: '돌리기' }).first();
  if (await spin.count()) {
    await spin.click();
    await page.waitForTimeout(4400);
    const res = await frame.locator('#res').innerText();
    spinWorked = /김치찌개|제육|돈까스|짜장|라면|김밥|치킨|샐러드/.test(res);
    results.seedSpun = res.replace(/\s+/g, ' ').trim();
  }
} catch (e) {
  results.seedSpinError = e.message;
}
results.spinWorked = spinWorked;
await page.screenshot({ path: path.join(OUT, '03-seed-spun.png') });

/* 3) 공유 링크 만들기 */
await page.locator('#actShare').click();
await page.waitForSelector('#shareSheet:not([hidden])');
await page.waitForTimeout(400);
const shareUrl = await page.locator('#shareLink').inputValue();
results.shareUrlLength = shareUrl.length;
await page.screenshot({ path: path.join(OUT, '04-share.png') });
await page.locator('[data-close-sheet]').first().click({ force: true });
await page.locator('#viewerClose').click();
await page.waitForTimeout(250);

/* 4) 한 줄 프롬프트 → 생성 */
await page.locator('.tab[data-tab="create"]').click();
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(OUT, '05-create.png') });
results.overflow = await page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
  manifest: !!document.querySelector('link[rel="manifest"]'),
  appleCapable: (document.querySelector('meta[name="apple-mobile-web-app-capable"]') || {}).content || null,
}));
await page.locator('#promptInput').fill(PROMPT);
const t0 = Date.now();
await page.locator('#generateBtn').click();
await page.waitForSelector('#making:not([hidden])');
await page.screenshot({ path: path.join(OUT, '06-making.png') });
await page.waitForSelector('#viewer:not([hidden])', { timeout: 70000 });
await page.waitForTimeout(1200);
results.generateMs = Date.now() - t0;
const madeTitle = await page.locator('#viewerTitle').innerText();
const madeFrame = page.frameLocator('#appFrame');
const madeText = (await madeFrame.locator('body').innerText()).replace(/\s+/g, ' ').trim();
results.made = { title: madeTitle, textLength: madeText.length, preview: madeText.slice(0, 80) };
const innerFrame = page.frames().find((fr) => fr !== page.mainFrame() && fr.url().startsWith('about:srcdoc'));
if (innerFrame) {
  try {
    results.madeLayout = await innerFrame.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      scrollHeight: document.body.scrollHeight,
      font: getComputedStyle(document.body).fontFamily.slice(0, 60),
      overflowX: getComputedStyle(document.body).overflowX,
    }));
  } catch (e) {
    results.madeLayout = { error: e.message };
  }
}
await page.screenshot({ path: path.join(OUT, '07-generated.png') });
const stored = await page.evaluate(() => localStorage.getItem('popapp:v1'));
results.stored = stored ? JSON.parse(stored).apps.length : 0;
if (stored) {
  const apps = JSON.parse(stored).apps;
  fs.writeFileSync(path.join(OUT, 'made-app.html'), apps[0] ? apps[0].html : '');
}

/* 5) 리믹스 */
await page.locator('#actRemix').click();
await page.waitForSelector('#makeSheet:not([hidden])');
await page.locator('#remixInput').fill('색을 더 밝고 산뜻하게');
await page.screenshot({ path: path.join(OUT, '07b-remix-sheet.png') });
const t1 = Date.now();
await page.locator('#remixBtn').click();
await page.waitForSelector('#making:not([hidden])');
await page.waitForFunction(() => document.getElementById('making').hidden, null, { timeout: 70000 });
await page.waitForTimeout(1500);
await page.waitForSelector('#viewer:not([hidden])', { timeout: 15000 });
results.remixMs = Date.now() - t1;
results.remixTitle = await page.locator('#viewerTitle').innerText();
results.remixText = ((await page.frameLocator('#appFrame').locator('body').innerText()) || '').replace(/\s+/g, ' ').trim().slice(0, 60);
await page.screenshot({ path: path.join(OUT, '08b-remixed.png') });
const stored2 = await page.evaluate(() => localStorage.getItem('popapp:v1'));
if (stored2) {
  const apps = JSON.parse(stored2).apps;
  fs.writeFileSync(path.join(OUT, 'remix-app.html'), apps[0] ? apps[0].html : '');
}

/* 6) 공유 URL을 새 탭에서 열기 */
const shareUrl2 = await (async () => {
  await page.locator('#actShare').click();
  await page.waitForSelector('#shareSheet:not([hidden])');
  await page.waitForTimeout(700);
  const v = await page.locator('#shareLink').inputValue();
  await page.locator('[data-close-sheet]').first().click({ force: true });
  return v;
})();
results.shareUrl2Length = shareUrl2.length;
const sharePage = await ctx.newPage();
await sharePage.goto(shareUrl2, { waitUntil: 'networkidle' });
await sharePage.waitForSelector('#viewer:not([hidden])', { timeout: 15000 });
await sharePage.waitForTimeout(900);
results.shareOpen = {
  title: await sharePage.locator('#viewerTitle').innerText(),
  textLength: ((await sharePage.frameLocator('#appFrame').locator('body').innerText()) || '').replace(/\s+/g, ' ').trim().length,
  hashLength: await sharePage.evaluate(() => location.hash.length),
};
await sharePage.screenshot({ path: path.join(OUT, '09-shared.png') });

/* 7) 보관함 */
await page.locator('#viewerClose').click();
await page.locator('.tab[data-tab="library"]').click();
await page.waitForTimeout(400);
results.libraryCount = await page.locator('#libraryList .lib-item').count();
await page.screenshot({ path: path.join(OUT, '10-library.png') });

results.consoleErrors = errors;
results.failedRequests = failed;
console.log(JSON.stringify(results, null, 2));
await browser.close();
