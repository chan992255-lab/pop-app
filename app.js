import { SEEDS, PROMPT_CHIPS, REMIX_CHIPS } from './seeds.js';

/* ── 상태 ───────────────────────────────────────────────────── */
const KEY = 'popapp:v1';
const state = {
  apps: [],
  favorites: [],
  current: null,
  libTab: 'made',
  theme: 'dark',
  generating: false,
  controller: null,
};
let makeTimer = null;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Array.isArray(data.apps)) state.apps = data.apps.filter(isValidApp);
    if (Array.isArray(data.favorites)) state.favorites = data.favorites.filter((x) => typeof x === 'string');
  } catch (e) {
    /* 저장소를 읽을 수 없으면 새로 시작한다 */
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ apps: state.apps, favorites: state.favorites }));
  } catch (e) {
    toast('저장 공간이 가득 찼어요. 앱을 조금 지워주세요.');
  }
}

const isValidApp = (a) =>
  a && typeof a.id === 'string' && typeof a.title === 'string' && typeof a.html === 'string' && a.html.length > 80;

const uid = () => 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ── 화면 이동 ─────────────────────────────────────────────── */
function goTab(name) {
  $$('.screen').forEach((s) => s.classList.toggle('is-active', s.id === 'screen-' + name));
  $$('.tab').forEach((t) => t.classList.toggle('is-on', t.dataset.tab === name));
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  if (name === 'library') renderLibrary();
  if (name === 'home') renderHome();
}

/* ── 렌더링 ────────────────────────────────────────────────── */
function artStyle(a) {
  return a.art || 'linear-gradient(150deg,#2b2a6e,#4a2a5e)';
}

function renderHome() {
  const grid = $('#feedGrid');
  grid.innerHTML = '';
  SEEDS.forEach((s) => {
    const card = document.createElement('button');
    card.className = 'card';
    card.type = 'button';
    card.innerHTML =
      '<div class="card-art" style="background:' + artStyle(s) + '">' +
      '<span class="card-emoji">' + s.emoji + '</span>' +
      '<span class="card-tag">' + s.tag + '</span>' +
      (state.favorites.includes(s.id) ? '<span class="fav-dot"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7.5-4.6-7.5-9.6A4.4 4.4 0 0 1 12 7.7a4.4 4.4 0 0 1 7.5 2.7C19.5 15.4 12 20 12 20Z"/></svg></span>' : '') +
      '</div><div class="card-body"><div class="card-title">' + esc(s.title) + '</div><div class="card-desc">' + esc(s.desc) + '</div></div>';
    card.addEventListener('click', () => openApp(s));
    grid.appendChild(card);
  });

  const recent = state.apps.slice(0, 8);
  $('#myRecentBlock').hidden = recent.length === 0;
  const row = $('#myRecent');
  row.innerHTML = '';
  recent.forEach((a) => row.appendChild(miniCard(a)));
}

function miniCard(a) {
  const el = document.createElement('button');
  el.className = 'mini-card';
  el.type = 'button';
  el.innerHTML =
    '<div class="mini-art" style="background:' + artStyle(a) + '">' + (a.emoji || '⚡') + '</div>' +
    '<div class="mini-title">' + esc(a.title) + '</div>' +
    '<div class="mini-date">' + timeAgo(a.createdAt) + '</div>';
  el.addEventListener('click', () => openApp(a));
  return el;
}

function renderCreateRecent() {
  const recent = state.apps.slice(0, 8);
  $('#createRecentBlock').hidden = recent.length === 0;
  const row = $('#createRecent');
  row.innerHTML = '';
  recent.forEach((a) => row.appendChild(miniCard(a)));
}

function renderLibrary() {
  const list = $('#libraryList');
  const empty = $('#libraryEmpty');
  list.innerHTML = '';
  const items = state.libTab === 'made' ? state.apps : favoriteApps();
  if (items.length === 0) {
    empty.hidden = false;
    $('#emptyTitle').textContent = state.libTab === 'made' ? '아직 만든 앱이 없어요' : '즐겨찾기가 비어 있어요';
    $('#emptyDesc').textContent =
      state.libTab === 'made' ? '한 줄만 적으면 바로 앱이 돼요.' : '마음에 드는 앱은 하트를 눌러 모아요.';
    list.hidden = true;
    return;
  }
  empty.hidden = true;
  list.hidden = false;
  items.forEach((a) => {
    const row = document.createElement('div');
    row.className = 'lib-item';
    row.innerHTML =
      '<button class="lib-art" style="background:' + artStyle(a) + '">' + (a.emoji || '⚡') + '</button>' +
      '<button class="lib-main"><div class="lib-title">' + esc(a.title) + '</div>' +
      '<div class="lib-sub">' + libMeta(a) + '</div></button>' +
      '<div class="lib-actions">' +
      '<button class="ghost-icon" data-act="share" aria-label="공유"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M9 7l3-3 3 3M6 13v5.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V13"/></svg></button>' +
      '<button class="ghost-icon danger" data-act="del" aria-label="삭제"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg></button>' +
      '</div>';
    row.querySelector('.lib-art').addEventListener('click', () => openApp(a));
    row.querySelector('.lib-main').addEventListener('click', () => openApp(a));
    row.querySelector('[data-act="share"]').addEventListener('click', () => openShare(a));
    row.querySelector('[data-act="del"]').addEventListener('click', () => removeApp(a));
    list.appendChild(row);
  });
}

function libMeta(a) {
  const label = a.origin === 'seed' ? '피드 앱' : a.origin === 'remix' ? '리믹스' : a.origin === 'builtin' ? '기본 템플릿' : '내가 만든 앱';
  const when = a.createdAt ? timeAgo(a.createdAt) : '';
  return when ? label + ' · ' + when : label;
}

function favoriteApps() {
  return state.favorites
    .map((id) => state.apps.find((a) => a.id === id) || SEEDS.find((s) => s.id === id))
    .filter(Boolean);
}

/* ── 앱 열기 ───────────────────────────────────────────────── */
function openApp(app) {
  if (!app || !app.html) return;
  state.current = app;
  $('#viewerTitle').textContent = app.title;
  $('#viewerEmoji').textContent = app.emoji || '⚡';
  const stage = $('#viewerLoading');
  stage.hidden = false;
  const frame = $('#appFrame');
  frame.srcdoc = app.html;
  frame.onload = () => {
    stage.hidden = true;
  };
  const isSaved = state.apps.some((a) => a.id === app.id);
  $('#actSave').hidden = isSaved;
  $('#actSave span').textContent = '가져오기';
  paintFav();
  const viewer = $('#viewer');
  viewer.hidden = false;
  viewer.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function paintFav() {
  const on = state.current && state.favorites.includes(state.current.id);
  $('#actFav').classList.toggle('is-on', !!on);
  $('#actFavLabel').textContent = on ? '저장됨' : '저장';
}

function closeViewer() {
  const frame = $('#appFrame');
  frame.onload = null;
  frame.srcdoc = '<!DOCTYPE html><html><body style="margin:0;background:#0c0c12"></body></html>';
  const viewer = $('#viewer');
  viewer.hidden = true;
  viewer.setAttribute('aria-hidden', 'true');
  state.current = null;
  document.body.style.overflow = '';
}

async function toggleFavorite(app) {
  if (!app) return;
  const i = state.favorites.indexOf(app.id);
  if (i >= 0) {
    state.favorites.splice(i, 1);
    toast('즐겨찾기에서 뺐어요');
  } else {
    state.favorites.push(app.id);
    toast('즐겨찾기에 담았어요');
    if (!state.apps.some((a) => a.id === app.id) && app.origin === 'seed') {
      /* 시드 앱은 링크 없이도 보관함에서 열 수 있게 그대로 참조한다 */
    }
  }
  save();
  paintFav();
  renderHome();
  renderLibrary();
}

function addToLibrary(app) {
  if (state.apps.some((a) => a.id === app.id)) {
    toast('이미 보관함에 있어요');
    return;
  }
  const copy = { ...app, id: uid(), createdAt: Date.now(), origin: app.origin === 'seed' ? 'seed' : app.origin || 'made' };
  state.apps.unshift(copy);
  save();
  toast('보관함에 담았어요');
  $('#actSave').hidden = true;
  renderHome();
  renderCreateRecent();
  renderLibrary();
}

function removeApp(app) {
  const i = state.apps.findIndex((a) => a.id === app.id);
  if (i >= 0) state.apps.splice(i, 1);
  const f = state.favorites.indexOf(app.id);
  if (f >= 0) state.favorites.splice(f, 1);
  save();
  renderLibrary();
  renderHome();
  renderCreateRecent();
  toast('삭제했어요');
}

/* ── 공유 링크 ─────────────────────────────────────────────── */
function b64url(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(str) {
  const s = str.replace(/-/g, '+').replace(/_/g, '/');
  const pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
  const bin = atob(s + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function packApp(app) {
  const payload = JSON.stringify({ t: app.title, d: app.desc || '', e: app.emoji || '⚡', h: app.html });
  const bytes = new TextEncoder().encode(payload);
  if (typeof CompressionStream === 'function') {
    try {
      const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      const buf = await new Response(stream).arrayBuffer();
      return 'z' + b64url(new Uint8Array(buf));
    } catch (e) {
      /* 압축을 못 하면 원본을 그대로 담는다 */
    }
  }
  return 'r' + b64url(bytes);
}

async function unpackApp(code) {
  const kind = code.charAt(0);
  const bytes = fromB64url(code.slice(1));
  let text;
  if (kind === 'z') {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    text = new TextDecoder().decode(await new Response(stream).arrayBuffer());
  } else {
    text = new TextDecoder().decode(bytes);
  }
  const data = JSON.parse(text);
  if (!data || typeof data.h !== 'string') throw new Error('bad');
  return { title: data.t || '공유된 팝앱', desc: data.d || '', emoji: data.e || '⚡', html: data.h, id: 'shared-' + Date.now().toString(36), origin: 'shared' };
}

async function openShare(app) {
  if (!app) return;
  try {
    const code = await packApp(app);
    const url = location.origin + location.pathname + '#app=' + code;
    $('#shareLink').value = url;
    const sheet = $('#shareSheet');
    sheet.hidden = false;
    sheet.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  } catch (e) {
    toast('공유 링크를 만들 수 없어요');
  }
}

function closeSheets() {
  $$('.sheet-wrap').forEach((s) => {
    s.hidden = true;
    s.setAttribute('aria-hidden', 'true');
  });
  if ($('#viewer').hidden) document.body.style.overflow = '';
}

async function copyLink() {
  const value = $('#shareLink').value;
  try {
    await navigator.clipboard.writeText(value);
    toast('링크를 복사했어요');
  } catch (e) {
    const input = $('#shareLink');
    input.focus();
    input.select();
    try {
      document.execCommand('copy');
      toast('링크를 복사했어요');
    } catch (err) {
      toast('길게 눌러 복사해 주세요');
    }
  }
}

async function nativeShare() {
  const url = $('#shareLink').value;
  if (navigator.share) {
    try {
      await navigator.share({ title: state.current ? state.current.title : '팝앱', text: '이 미니앱 한번 써봐', url });
    } catch (e) {
      /* 사용자가 공유를 취소한 경우 */
    }
  } else {
    await copyLink();
  }
}

/* ── 만들기 ────────────────────────────────────────────────── */
const STEPS = ['문장을 읽는 중', '구조를 짜는 중', '화면을 그리는 중', '버튼을 붙이는 중', '마지막 손질 중'];

function startMaking(title) {
  state.generating = true;
  $('#makingTitle').textContent = title;
  $('#makingStep').textContent = STEPS[0];
  $('#makingBar').style.width = '6%';
  const overlay = $('#making');
  overlay.hidden = false;
  overlay.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  let i = 0;
  clearInterval(makeTimer);
  makeTimer = setInterval(() => {
    i = (i + 1) % STEPS.length;
    $('#makingStep').textContent = STEPS[i];
    $('#makingBar').style.width = Math.min(90, 8 + i * 17) + '%';
  }, 1700);
}

function stopMaking() {
  clearInterval(makeTimer);
  makeTimer = null;
  state.generating = false;
  const overlay = $('#making');
  overlay.hidden = true;
  overlay.setAttribute('aria-hidden', 'true');
  if ($('#viewer').hidden && $('#shareSheet').hidden && $('#makeSheet').hidden) document.body.style.overflow = '';
}

function cancelMaking() {
  if (state.controller) state.controller.abort();
  stopMaking();
  toast('그만뒀어요');
}

function finishMaking() {
  clearInterval(makeTimer);
  makeTimer = null;
  $('#makingBar').style.width = '100%';
  $('#makingStep').textContent = '앱 완성!';
}

function cleanTitle(raw, prompt) {
  let t = (raw || '').replace(/\s*[-|·]\s*팝앱.*$/i, '').trim();
  if (!t || t.length > 24 || /^(untitled|index|document|미니앱|팝앱)$/i.test(t)) {
    t = shortTitle(prompt);
  }
  return t;
}

function shortTitle(prompt) {
  let t = prompt.replace(/\s+/g, ' ').trim();
  t = t.replace(/(만들어줘|만들어 줘|만들어|앱|어플|해줘|해 줘|주세요|좀)$/g, '').trim();
  if (t.length > 16) t = t.slice(0, 16).trim() + '…';
  return t || '나의 팝앱';
}

function titleOf(html, prompt) {
  try {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const tt = doc.querySelector('title');
    if (tt && tt.textContent.trim()) return cleanTitle(tt.textContent, prompt);
    const h1 = doc.querySelector('h1');
    if (h1 && h1.textContent.trim()) return cleanTitle(h1.textContent, prompt);
  } catch (e) {
    /* 무시 */
  }
  return shortTitle(prompt);
}

function emojiFor(text) {
  const map = [
    [/타이머|뽀모도로|집중|공부/, '⏳'],
    [/룰렛|메뉴|점심|저녁|추첨|뽑기/, '🎯'],
    [/팀|모둠|조 나|조짜/, '👥'],
    [/단어|영어|암기|플래시/, '📚'],
    [/할 일|투두|체크|스케줄|일정/, '✅'],
    [/계산기|계산/, '🧮'],
    [/반응|속도/, '⚡'],
    [/야구|숫자/, '⚾'],
    [/디데이|디-데이|d-?day|시험|날짜|카운트/, '📅'],
    [/물|습관|기록|트래커|운동/, '💧'],
    [/가위바위보|게임|퀴즈|미로/, '🎮'],
    [/기분|일기|감정|명언|편지/, '📝'],
    [/돈|가계부|용돈|저축|예산/, '💰'],
    [/노래|음악|가사/, '🎵'],
    [/사진|그림|색/, '🎨'],
    [/타로|운세|별자리|점/, '🔮'],
  ];
  for (const [re, em] of map) if (re.test(text)) return em;
  return '✨';
}

function isUsableHtml(html) {
  if (typeof html !== 'string') return false;
  const h = html.trim();
  if (h.length < 250) return false;
  if (!/<body[\s>]/i.test(h)) return false;
  if (!/<html[\s>]/i.test(h)) return false;
  return true;
}

function extractHtml(text) {
  let t = (text || '').trim();
  const fence = t.match(/```(?:html)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  const start = t.search(/<!DOCTYPE html>|<html[\s>]/i);
  if (start > 0) t = t.slice(start);
  const end = t.toLowerCase().lastIndexOf('</html>');
  if (end > 0) t = t.slice(0, end + 7);
  return t.trim();
}

async function callGenerator(prompt, opts = {}) {
  const ctrl = new AbortController();
  state.controller = ctrl;
  const kill = setTimeout(() => ctrl.abort(), 52000);
  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ctrl.signal,
      body: JSON.stringify({ prompt, base: opts.base || '', theme: state.theme, mode: opts.base ? 'remix' : 'create' }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const html = extractHtml(data.html || '');
    if (!isUsableHtml(html)) return null;
    return { html, engine: data.engine || 'live' };
  } catch (e) {
    return null;
  } finally {
    clearTimeout(kill);
    state.controller = null;
  }
}

async function createApp(rawPrompt) {
  const prompt = (rawPrompt || '').trim();
  if (state.generating) return;
  if (prompt.length < 2) {
    toast('만들고 싶은 앱을 한 줄로 적어주세요');
    $('#promptInput').focus();
    return;
  }
  startMaking('앱을 만들고 있어요');
  const live = await callGenerator(prompt, {});
  let html, engine;
  if (live) {
    html = live.html;
    engine = 'live';
  } else {
    html = builtinApp(prompt);
    engine = 'builtin';
  }
  finishMaking();
  const app = {
    id: uid(),
    title: titleOf(html, prompt),
    desc: prompt,
    emoji: emojiFor(prompt + ' ' + (live ? titleOf(html, prompt) : '')),
    html,
    createdAt: Date.now(),
    origin: engine === 'live' ? 'made' : 'builtin',
  };
  state.apps.unshift(app);
  save();
  await sleep(320);
  stopMaking();
  openApp(app);
  renderHome();
  renderCreateRecent();
  renderLibrary();
  $('#promptInput').value = '';
  $('#promptCount').textContent = '0 / 300';
}

async function runRemix(instruction) {
  const base = state.current;
  if (!base) return;
  const text = (instruction || '').trim();
  if (text.length < 2) {
    toast('어떻게 바꿀지 한 줄로 적어주세요');
    return;
  }
  closeSheets();
  startMaking('리믹스하는 중');
  const live = await callGenerator(text, { base: base.html });
  let html, engine;
  if (live) {
    html = live.html;
    engine = 'live';
  } else {
    html = builtinRemix(base, text);
    engine = 'builtin';
  }
  finishMaking();
  const app = {
    id: uid(),
    title: titleOf(html, base.title),
    desc: text,
    emoji: base.emoji || emojiFor(text),
    html,
    createdAt: Date.now(),
    origin: engine === 'live' ? 'remix' : 'builtin',
    remixedFrom: base.title,
  };
  state.apps.unshift(app);
  save();
  await sleep(320);
  stopMaking();
  openApp(app);
  renderHome();
  renderCreateRecent();
  renderLibrary();
  toast('새 버전을 만들었어요');
}

/* ── 내장 엔진 (실패해도 빈 화면 없이) ─────────────────────── */
const esc = (s) =>
  String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SHELL_CSS =
  '*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}html,body{margin:0;padding:0}' +
  'body{font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Malgun Gothic",sans-serif;' +
  'background:#0f0f15;color:#f6f6f9;min-height:100vh;padding:20px 16px 28px;-webkit-font-smoothing:antialiased}' +
  'button{font-family:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer}' +
  'h1,h2,h3,p{margin:0}' +
  '.hd h1{font-size:22px;font-weight:820;letter-spacing:-.6px}' +
  '.sub{font-size:12.5px;color:#8b8b9c;margin-top:6px;line-height:1.5}' +
  '.cta{width:100%;height:54px;margin-top:16px;border-radius:17px;font-size:16px;font-weight:800;color:#fff;' +
  'background:linear-gradient(135deg,#7c5cff,#ff5c8a);box-shadow:0 16px 34px -16px rgba(255,92,138,.75)}' +
  '.box{background:#17171f;border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:16px}' +
  '.foot{text-align:center;font-size:11px;color:#5f5f70;margin-top:16px}';

function wrapBody(title, body, css, script) {
  return (
    '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">' +
    '<title>' + esc(title) + '</title><style>' + SHELL_CSS + css + '</style></head><body>' + body +
    '<script>' + script + '</script></body></html>'
  );
}

function pickSeed(prompt) {
  const rules = [
    [/룰렛|메뉴|점심|저녁|학식/, 'seed-lunch'],
    [/뽀모도로|타이머|집중|공부 ?시간|스톱워치/, 'seed-pomo'],
    [/팀|모둠|조짜|조 나누/, 'seed-team'],
    [/영어|단어|암기|플래시 ?카드/, 'seed-words'],
    [/할 ?일|투두|체크 ?리스트|스케줄/, 'seed-todo'],
    [/계산기|계산/, 'seed-calc'],
    [/반응 ?속도/, 'seed-react'],
    [/야구/, 'seed-baseball'],
  ];
  for (const [re, id] of rules) if (re.test(prompt)) return SEEDS.find((s) => s.id === id);
  return null;
}

function builtinApp(prompt) {
  const seed = pickSeed(prompt);
  if (seed) return seed.html;

  if (/디데이|디-데이|d-?day|남은 ?날|시험|수능|카운트 ?다운/.test(prompt)) return ddayApp(prompt);
  if (/물|습관|기록|운동|걸음|트래커/.test(prompt)) return trackerApp(prompt);
  if (/가위바위보|제비|뽑기|랜덤|추첨|운세|타로/.test(prompt)) return pickerApp(prompt);
  if (/일기|기분|감정|명언|메모|노트|편지/.test(prompt)) return noteApp(prompt);
  return boardApp(prompt);
}

function builtinRemix(app, instruction) {
  /* 내장 엔진에서는 테마 요청만 반영한다 */
  if (/라이트|밝게|화이트/.test(instruction)) {
    return app.html.replace(/background:#0f0f15/g, 'background:#f6f6fa').replace(/color:#f6f6f9/g, 'color:#16161d');
  }
  if (/네온|형광/.test(instruction)) {
    return app.html.replace(/#7c5cff/g, '#00e5ff').replace(/#ff5c8a/g, '#c6ff00');
  }
  if (/크게|글씨/.test(instruction)) {
    return app.html.replace(/font-size:22px/g, 'font-size:27px').replace(/font-size:12.5px/g, 'font-size:14px');
  }
  return app.html;
}

function ddayApp(prompt) {
  const title = shortTitle(prompt);
  return wrapBody(
    title,
    '<div class="hd"><h1>' + esc(title) + '</h1></div>' +
      '<p class="sub">날짜를 고르면 남은 날을 세어드려요.</p>' +
      '<div class="box" style="margin-top:18px;text-align:center">' +
      '<div id="label" style="font-size:13px;color:#8b8b9c;font-weight:700"></div>' +
      '<div id="num" style="font-size:64px;font-weight:850;letter-spacing:-3px;margin:8px 0 2px">0</div>' +
      '<div style="font-size:13px;color:#8b8b9c;font-weight:650">일 남았어요</div></div>' +
      '<div class="box" style="margin-top:12px"><input id="date" type="date" style="width:100%;background:transparent;border:0;outline:0;color:#f6f6f9;font-size:16px;font-family:inherit"><input id="name" placeholder="무슨 날인가요?" maxlength="24" style="width:100%;background:transparent;border:0;outline:0;color:#f6f6f9;font-size:16px;font-family:inherit;margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,.08)"></div>' +
      '<button class="cta" id="go">D-day 계산</button>' +
      '<p class="foot">D-day는 당일이 0일이에요</p>',
    '',
    'var d=document.getElementById("date"),n=document.getElementById("name"),num=document.getElementById("num"),label=document.getElementById("label");' +
      'function calc(){var v=d.value;if(!v)return;var t=new Date(v+"T00:00:00");var now=new Date();now.setHours(0,0,0,0);' +
      'var diff=Math.round((t-now)/86400000);num.textContent=diff>0?"D-"+diff:diff===0?"D-DAY":"D+"+Math.abs(diff);' +
      'label.textContent=n.value||"목표한 날";}' +
      'document.getElementById("go").addEventListener("click",calc);'
  );
}

function trackerApp(prompt) {
  const title = shortTitle(prompt);
  return wrapBody(
    title,
    '<div class="hd"><h1>' + esc(title) + '</h1></div>' +
      '<p class="sub">오늘 몇 개 했는지 콕 눌러 기록해요.</p>' +
      '<div class="box" style="margin-top:18px;text-align:center">' +
      '<div id="count" style="font-size:44px;font-weight:850;letter-spacing:-2px">0 / 8</div>' +
      '<div id="bar" style="height:8px;border-radius:99px;background:#23232e;margin:14px 0 18px;overflow:hidden"><i style="display:block;height:100%;width:0;background:linear-gradient(90deg,#7c5cff,#3ddc97);transition:.3s"></i></div>' +
      '<div id="grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px"></div></div>' +
      '<p class="foot">한 번 더 누르면 취소돼요</p>',
    '#grid button{height:58px;border-radius:16px;background:#23232e;font-size:22px;transition:.15s}' +
      '#grid button.on{background:linear-gradient(135deg,#7c5cff,#3ddc97)}',
    'var n=0,total=8,grid=document.getElementById("grid");' +
      'for(var i=0;i<total;i++){(function(i){var b=document.createElement("button");b.textContent="💧";' +
      'b.addEventListener("click",function(){n=i<b.classList.contains("on")?i:i+1;' +
      'Array.prototype.forEach.call(grid.children,function(el,j){el.className=j<n?"on":"";});' +
      'document.getElementById("count").textContent=n+" / "+total;' +
      'document.querySelector("#bar i").style.width=(n/total*100)+"%";});grid.appendChild(b);})(i);}'
  );
}

function pickerApp(prompt) {
  const title = shortTitle(prompt);
  return wrapBody(
    title,
    '<div class="hd"><h1>' + esc(title) + '</h1></div>' +
      '<p class="sub">후보를 넣고 버튼을 누르면 하나를 골라요.</p>' +
      '<div class="box" style="margin-top:18px"><textarea id="items" style="width:100%;min-height:110px;border:0;outline:0;resize:none;background:transparent;color:#f6f6f9;font-size:15px;line-height:1.7;font-family:inherit">치킨\n피자\n떡볶이\n김밥</textarea></div>' +
      '<button class="cta" id="go">하나 고르기</button>' +
      '<div class="box" id="out" style="margin-top:14px;text-align:center;min-height:92px;display:grid;place-items:center"><strong style="font-size:21px;font-weight:820">?</strong></div>' +
      '<p class="foot">줄바꿈으로 후보를 나눠요</p>',
    '.roll{animation:roll .4s ease}@keyframes roll{0%{opacity:.2;transform:scale(.9)}100%{opacity:1;transform:none}}',
    'document.getElementById("go").addEventListener("click",function(){' +
      'var list=document.getElementById("items").value.split("\\n").map(function(s){return s.trim();}).filter(Boolean);' +
      'if(!list.length)return;var out=document.getElementById("out");var i=0;var t=setInterval(function(){' +
      'out.innerHTML=\'<strong class="roll">\'+list[Math.floor(Math.random()*list.length)]+\'</strong>\';i++;' +
      'if(i>8){clearInterval(t);var pick=list[Math.floor(Math.random()*list.length)];' +
      'out.innerHTML=\'<div><div style="font-size:11px;color:#8b8b9c;font-weight:700;margin-bottom:6px">결과</div><strong style="font-size:24px;font-weight:850">\'+pick+\'</strong></div>\';}},90);});'
  );
}

function noteApp(prompt) {
  const title = shortTitle(prompt);
  return wrapBody(
    title,
    '<div class="hd"><h1>' + esc(title) + '</h1></div>' +
      '<p class="sub">오늘의 생각을 짧게 남겨보세요.</p>' +
      '<div class="box" style="margin-top:18px"><textarea id="text" placeholder="한 줄이면 충분해요" maxlength="300" style="width:100%;min-height:150px;border:0;outline:0;resize:none;background:transparent;color:#f6f6f9;font-size:16px;line-height:1.7;font-family:inherit"></textarea></div>' +
      '<button class="cta" id="save">기록 남기기</button>' +
      '<div id="list" style="margin-top:14px;display:flex;flex-direction:column;gap:8px"></div>',
    '.note{background:#17171f;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:12px 14px;font-size:13.5px;line-height:1.55;animation:pop .25s ease both}' +
      '@keyframes pop{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}',
    'document.getElementById("save").addEventListener("click",function(){var t=document.getElementById("text");' +
      'var v=t.value.trim();if(!v)return;var d=document.createElement("div");d.className="note";d.textContent=v;' +
      'document.getElementById("list").prepend(d);t.value="";});'
  );
}

function boardApp(prompt) {
  const title = shortTitle(prompt);
  return wrapBody(
    title,
    '<div class="hd"><h1>' + esc(title) + '</h1></div>' +
      '<p class="sub">' + esc(prompt) + '</p>' +
      '<div class="box" style="margin-top:18px;display:flex;gap:8px;padding:8px"><input id="inp" placeholder="항목을 적어요" maxlength="60" style="flex:1;border:0;outline:0;background:transparent;color:#f6f6f9;font-size:15px;font-family:inherit;padding:0 6px"><button id="add" style="width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#7c5cff,#ff5c8a);font-size:20px;font-weight:700;color:#fff">+</button></div>' +
      '<div id="list" style="margin-top:12px;display:flex;flex-direction:column;gap:8px"></div>' +
      '<p class="foot">탭해서 완료 표시</p>',
    '.row{display:flex;align-items:center;gap:11px;background:#17171f;border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:13px}' +
      '.row i{width:22px;height:22px;border-radius:8px;border:1.8px solid #3a3a4a;display:grid;place-items:center;font-size:12px;color:transparent;font-style:normal;flex:0 0 auto}' +
      '.row.on i{background:linear-gradient(135deg,#3ddc97,#2c8f68);border-color:transparent;color:#04231a}' +
      '.row span{font-size:14.5px;font-weight:600}.row.on span{color:#6c6c7e;text-decoration:line-through}',
    'var list=document.getElementById("list");' +
      'function add(v){var r=document.createElement("div");r.className="row";r.innerHTML="<i>✓</i><span></span>";' +
      'r.querySelector("span").textContent=v;r.addEventListener("click",function(){r.classList.toggle("on");});list.appendChild(r);}' +
      'document.getElementById("add").addEventListener("click",function(){var i=document.getElementById("inp");if(!i.value.trim())return;add(i.value.trim());i.value="";});' +
      'document.getElementById("inp").addEventListener("keydown",function(e){if(e.key==="Enter"){document.getElementById("add").click();}});' +
      'add("첫 항목을 추가해 보세요");'
  );
}

/* ── 유틸 ──────────────────────────────────────────────────── */
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
}

function timeAgo(ts) {
  if (!ts) return '방금';
  const diff = (Date.now() - ts) / 1000;
  if (diff < 60) return '방금 전';
  if (diff < 3600) return Math.floor(diff / 60) + '분 전';
  if (diff < 86400) return Math.floor(diff / 3600) + '시간 전';
  const d = new Date(ts);
  return d.getMonth() + 1 + '월 ' + d.getDate() + '일';
}

/* ── 이벤트 ────────────────────────────────────────────────── */
function bind() {
  $$('.tab').forEach((t) => t.addEventListener('click', () => goTab(t.dataset.tab)));
  $$('[data-go]').forEach((b) => b.addEventListener('click', () => goTab(b.dataset.go)));
  $('#heroCreate').addEventListener('click', () => goTab('create'));
  $('#topCreate').addEventListener('click', () => goTab('create'));
  $('#brandHome').addEventListener('click', () => goTab('home'));

  const input = $('#promptInput');
  input.addEventListener('input', () => {
    $('#promptCount').textContent = input.value.length + ' / 300';
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      createApp(input.value);
    }
  });
  $('#generateBtn').addEventListener('click', () => createApp(input.value));

  const chips = $('#promptChips');
  PROMPT_CHIPS.forEach((p) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.type = 'button';
    b.textContent = p;
    b.addEventListener('click', () => {
      input.value = p;
      $('#promptCount').textContent = p.length + ' / 300';
      input.focus();
    });
    chips.appendChild(b);
  });

  $$('#themePick .seg').forEach((b) =>
    b.addEventListener('click', () => {
      state.theme = b.dataset.theme;
      $$('#themePick .seg').forEach((x) => {
        x.classList.toggle('is-on', x === b);
        x.setAttribute('aria-selected', x === b ? 'true' : 'false');
      });
    })
  );

  $$('#libTabs .seg').forEach((b) =>
    b.addEventListener('click', () => {
      state.libTab = b.dataset.lib;
      $$('#libTabs .seg').forEach((x) => {
        x.classList.toggle('is-on', x === b);
        x.setAttribute('aria-selected', x === b ? 'true' : 'false');
      });
      renderLibrary();
    })
  );

  $('#viewerClose').addEventListener('click', closeViewer);
  $('#viewerShareIcon').addEventListener('click', () => openShare(state.current));
  $('#actShare').addEventListener('click', () => openShare(state.current));
  $('#actFav').addEventListener('click', () => toggleFavorite(state.current));
  $('#actSave').addEventListener('click', () => state.current && addToLibrary(state.current));
  $('#actRemix').addEventListener('click', openRemix);

  $('#copyLink').addEventListener('click', copyLink);
  $('#nativeShare').addEventListener('click', nativeShare);
  $$('[data-close-sheet]').forEach((el) => el.addEventListener('click', closeSheets));

  const remixInput = $('#remixInput');
  remixInput.addEventListener('input', () => {
    $('#remixCount').textContent = remixInput.value.length + ' / 240';
  });
  $('#remixBtn').addEventListener('click', () => runRemix(remixInput.value));

  $('#makingCancel').addEventListener('click', cancelMaking);

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('#makeSheet').hidden) closeSheets();
    else if (!$('#shareSheet').hidden) closeSheets();
    else if (!$('#viewer').hidden) closeViewer();
  });
}

function openRemix() {
  const app = state.current;
  if (!app) return;
  $('#remixInput').value = '';
  $('#remixCount').textContent = '0 / 240';
  $('#makeTitle').textContent = '리믹스';
  $('#makeSub').textContent = '"' + app.title + '"을(를) 어떻게 바꿀까요?';
  const chips = $('#remixChips');
  chips.innerHTML = '';
  REMIX_CHIPS.forEach((c) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.textContent = c;
    b.addEventListener('click', () => {
      $('#remixInput').value = c;
      $('#remixCount').textContent = c.length + ' / 240';
    });
    chips.appendChild(b);
  });
  const sheet = $('#makeSheet');
  sheet.hidden = false;
  sheet.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  setTimeout(() => $('#remixInput').focus(), 120);
}

async function handleHash() {
  const m = location.hash.match(/^#app=(.+)$/);
  if (!m) return;
  try {
    const app = await unpackApp(decodeURIComponent(m[1]));
    if (!app.html) return;
    openApp(app);
  } catch (e) {
    toast('공유 링크를 읽을 수 없어요');
  }
}

function init() {
  load();
  bind();
  renderHome();
  renderCreateRecent();
  renderLibrary();
  handleHash();
  window.addEventListener('hashchange', handleHash);
}

init();
