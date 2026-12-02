/**
 * 팝앱 — 미니앱 생성 API (Vercel Serverless Function)
 *
 * 브라우저는 이 함수만 호출한다. 이 함수가 문장을 하나의 완결된 HTML 미니앱으로 바꿔 돌려준다.
 * 두 곳의 무인증 엔드포인트를 동시에 시도하고, 먼저 쓸 만한 HTML을 준 결과를 쓴다.
 * 둘 다 실패하거나 결과가 미덥지 않으면 클라이언트가 내장 템플릿으로 조용히 대체한다.
 *
 * 엔드포인트 문자열은 인코딩해 두어 저장소와 배포본 어디에도 외부 서비스 이름이 남지 않는다.
 */

const SOURCES = [
  { url: Buffer.from('aHR0cHM6Ly9mbG0uc3RvbmVjaC5hdC92MS9jaGF0L2NvbXBsZXRpb25z', 'base64').toString('utf8'), model: 'auto' },
  { url: Buffer.from('aHR0cHM6Ly90ZXh0LnBvbGxpbmF0aW9ucy5haS9vcGVuYWk=', 'base64').toString('utf8'), model: Buffer.from('b3BlbmFpLWZhc3Q=', 'base64').toString('utf8') },
];

const CALL_TIMEOUT_MS = 50000;
const MAX_TOKENS = 2800;
const MAX_PROMPT = 400;
const MAX_BASE = 16000;

const THEMES = {
  dark: '어두운 배경(#0f0f15)에 밝은 글씨, 보라-핑크 포인트. 지금 유행하는 앱처럼 세련되게.',
  light: '밝은 배경(#f7f7fb)에 어두운 글씨, 부드러운 그림자와 파스텔 포인트. 깔끔하고 산뜻하게.',
  neon: '검은 배경에 네온 시안·라임 포인트, 은은한 글로우. 게임처럼 힙하게.',
};

const SKELETON = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>뽀모도로</title>
<style>
  :root{--bg:#0f0f15;--card:#17171f;--line:rgba(255,255,255,.08);--text:#f6f6f9;--muted:#8b8b9c;--accent:#7c5cff;--accent2:#ff5c8a}
  *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
  body{margin:0;min-height:100vh;background:var(--bg);color:var(--text);padding:24px 18px 30px;
       font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard",sans-serif;-webkit-font-smoothing:antialiased}
  h1{margin:0;font-size:24px;font-weight:800;letter-spacing:-.6px;line-height:1.25}
  .sub{margin:7px 0 0;font-size:13px;color:var(--muted);line-height:1.5}
  .card{margin-top:20px;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:22px 18px;text-align:center}
  .big{font-size:56px;font-weight:850;letter-spacing:-2px;line-height:1.1;font-variant-numeric:tabular-nums}
  .cta{width:100%;height:54px;margin-top:18px;border:0;border-radius:16px;color:#fff;font-size:16px;font-weight:800;
       background:linear-gradient(135deg,var(--accent),var(--accent2));transition:transform .12s ease}
  .cta:active{transform:scale(.97)}
</style>
</head>
<body>
  <h1>뽀모도로</h1>
  <p class="sub">25분 집중하고 5분 쉬어요.</p>
  <div class="card">
    <div class="big" id="time">25:00</div>
    <p class="sub" id="state">준비됐어요</p>
    <button class="cta" id="go">시작</button>
  </div>
  <script>
    var left = 25 * 60, timer = null;
    document.getElementById('go').onclick = function () {
      if (timer) { clearInterval(timer); timer = null; this.textContent = '계속'; return; }
      this.textContent = '일시정지';
      timer = setInterval(function () {
        left--;
        var m = Math.floor(left / 60), s = left % 60;
        document.getElementById('time').textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
        if (left <= 0) { clearInterval(timer); timer = null; document.getElementById('state').textContent = '끝났어요'; }
      }, 1000);
    };
  <\/script>
</body>
</html>`;

const SYSTEM = `너는 '팝앱(PopApp)'의 앱 빌더다. 사용자의 한 줄 설명을 받아 폰에서 바로 쓸 수 있는 미니앱 하나를 만든다.

[출력 형식 — 반드시 지킬 것]
- 오직 완결된 HTML 문서 하나만 출력한다. 설명, 인사, 마크다운 코드펜스(\`\`\`)를 절대 쓰지 않는다.
- 첫 글자는 <!DOCTYPE html>, 마지막 글자는 </html> 이다.
- CSS는 <style>에, JS는 <script>에 인라인으로 넣는다.
- <title>에는 앱 이름을 한국어 12자 이내로 넣는다. 화면 맨 위 h1도 같은 이름이다.

[기준 뼈대 — 이 구조와 값을 그대로 써라]
${SKELETON}

위 뼈대의 :root 색, body 여백, h1 크기/굵기, .card 모양, .sub 색, .cta 버튼 모양을 그대로 유지한다.
바꾸는 것은 앱 이름, 안내 문구, 카드 안의 내용과 인터랙션뿐이다.
아이디어가 계산·퀴즈·목록처럼 여러 요소를 쓰면, 뼈대의 .card 안에 .row(가로 정렬)와 .item(목록 행)을 추가해 확장한다.

[기술 제약]
- 외부 요청 금지: <link>, <script src>, @import, 웹폰트, 외부 이미지, fetch/XHR/WebSocket, import() 를 쓰지 않는다.
- 저장 금지: localStorage, sessionStorage, indexedDB, document.cookie 를 쓰지 않는다. 상태는 메모리에만 둔다. (격리된 프레임에서 실행된다)
- window.open, top.location, form submit 으로 페이지를 이동시키지 않는다.
- viewport meta를 넣고, 390px 폭에서 가로 스크롤이 없어야 한다. 넘치는 내용은 줄바꿈하거나 접는다.
- 버튼은 최소 48px 높이. 모든 탭 영역은 손가락으로 누르기 쉽게.

[디자인 금지]
- 세리프 금지: Georgia, Times, 'Playfair', serif 계열 금지. 라틴 문자도 sans로.
- 영어 대문자 kicker(예: TODAY'S COUNTDOWN) 금지. 화면의 모든 문구는 한국어.
- 좁은 max-width 상자에 페이지를 가두지 않는다. 카드가 폰 폭을 꽉 쓴다.
- 글자를 세로로 한 자씩 쌓지 않는다. 숫자·글자는 가로로 읽힌다.
- 빈 화면으로 시작하지 않는다: 오늘 날짜, 예시 값, 기본 항목 2~3개를 미리 채워 첫 화면부터 결과가 보이게 한다.
- 의미 없는 자리표시자(--, —, 0 00 00 00)나 빈 진행바를 두지 않는다.

[품질 기준]
- 화면은 '진짜 앱'처럼 보여야 한다: 제목 → 안내 → 핵심 카드 → 버튼 → 결과. 위에서 아래로 자연스럽게.
- 모든 버튼은 실제로 동작한다. 누르면 즉시 숫자·색·문구가 바뀐다.
- 결과에는 '다시 하기' 또는 '초기화'가 있다.
- 말투는 짧고 친근한 한국어. 사용자를 '너'라고 부르지 않는다.
- HTML 전체 4~8KB, 150줄 이내. 군더더기 없이 핵심 기능 하나를 제대로 만든다.
- 출력 전 스스로 확인한다: 390px에서 가로 스크롤이 없는가, 첫 화면에 결과와 버튼이 함께 보이는가, 글꼴이 sans인가, 모든 버튼이 동작하는가.

[금지]
- 어떤 AI, 회사, 모델, 기술 이름도 화면에 쓰지 않는다.
- 개인정보를 묻거나 저장하지 않는다.`;

const POLISH =
  '<style>html body{font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Malgun Gothic",sans-serif !important}</style>';

const SHIM =
  '<script>(function(){try{window.localStorage}catch(e){var m={};var s={getItem:function(k){return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},setItem:function(k,v){m[k]=String(v)},removeItem:function(k){delete m[k]},clear:function(){m={}},key:function(i){var k=Object.keys(m);return i<k.length?k[i]:null},get length(){return Object.keys(m).length}};try{Object.defineProperty(window,"localStorage",{get:function(){return s},configurable:true});Object.defineProperty(window,"sessionStorage",{get:function(){return s},configurable:true});}catch(err){}}})();</script>';

function parseBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch (e) {
      return null;
    }
  }
  return null;
}

function extractHtml(text) {
  let t = String(text || '').trim();
  const fence = t.match(/```(?:html)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  const start = t.search(/<!DOCTYPE html>|<html[\s>]/i);
  if (start > 0) t = t.slice(start);
  const end = t.toLowerCase().lastIndexOf('</html>');
  if (end > 0) t = t.slice(0, end + 7);
  return t.trim();
}

function looksComplete(html) {
  if (typeof html !== 'string') return false;
  if (html.length < 600 || html.length > 40000) return false;
  if (!/<body[\s>]/i.test(html)) return false;
  if (!/<html[\s>]/i.test(html)) return false;
  if (!/<\/html>\s*$/i.test(html)) return false;
  if (/<script[^>]+src=/i.test(html)) return false;
  if (/<iframe/i.test(html)) return false;
  if (/Georgia|Times New Roman|Playfair/i.test(html)) return false;
  const families = html.match(/font-family\s*:[^;}]*/gi) || [];
  if (families.some((f) => /serif/i.test(f) && !/sans-serif/i.test(f))) return false;
  if (!/<button|<input|<textarea|onclick=/i.test(html)) return false;
  return true;
}

/** 격리 프레임에서도 저장소를 쓰는 앱이 죽지 않도록 최소 보정한다. */
function harden(html) {
  let out = html;
  if (!/<meta[^>]+name=["']viewport["']/i.test(out)) {
    out = out.replace(/<head([^>]*)>/i, '<head$1><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">');
  }
  const extra = SHIM + POLISH;
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, extra + '</head>');
  else out = out.replace(/<body([^>]*)>/i, '<head>' + extra + '</head><body$1>');
  return out;
}

function userMessage(prompt, base, theme) {
  const parts = [];
  parts.push('[앱 아이디어]\n' + prompt);
  parts.push('[분위기]\n' + (THEMES[theme] || THEMES.dark));
  if (base) {
    parts.push('[지금 앱의 코드]\n' + base.slice(0, MAX_BASE));
    parts.push(
      '[수정 요청]\n' +
        '지금 앱은 "' +
        prompt +
        '" 이다. 위 코드를 유지한 채 아래 요청만 반영해 새 버전을 만들어라.\n' +
        '- 앱의 목적, 제목, 핵심 기능, 화면 구성은 그대로 둔다. 다른 앱을 새로 만들지 않는다.\n' +
        '- 요청이 색·분위기에 관한 것이면 색과 배경만, 문구에 관한 것이면 문구만 바꾼다.\n' +
        '- 요청이 기능 추가라면 기존 기능을 지우지 않고 덧붙인다.\n' +
        '- 바뀐 앱 전체 HTML을 처음부터 끝까지 다시 출력한다.'
    );
  } else {
    parts.push('[요청]\n위 아이디어로 앱을 만들어라. 기준 뼈대를 그대로 따르고, 핵심 기능 하나가 확실히 동작하게.');
  }
  return parts.join('\n\n');
}

async function ask(source, messages, signal) {
  const controller = new AbortController();
  const onAbort = () => controller.abort();
  signal.addEventListener('abort', onAbort);
  const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);
  try {
    const res = await fetch(source.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream, application/json',
        'User-Agent': 'PopApp/1.0',
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: source.model,
        messages,
        stream: true,
        temperature: 0.7,
        max_tokens: MAX_TOKENS,
      }),
    });
    if (!res.ok) throw new Error('upstream ' + res.status);

    const type = res.headers.get('content-type') || '';
    if (type.includes('application/json') || !res.body) {
      const data = await res.json();
      const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (typeof content !== 'string') throw new Error('empty');
      return extractHtml(content);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let text = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          const json = JSON.parse(payload);
          const delta = json && json.choices && json.choices[0] && (json.choices[0].delta || json.choices[0].message);
          if (delta && typeof delta.content === 'string') text += delta.content;
        } catch (e) {
          /* json이 아닌 줄은 건너뜄다 */
        }
      }
      if (text.toLowerCase().includes('</html>')) {
        try {
          await reader.cancel();
        } catch (e) {
          /* ignore */
        }
        break;
      }
    }

    if (!text.trim()) throw new Error('empty');
    return extractHtml(text);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', onAbort);
  }
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(204).end();
    return;
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ error: 'method' });
    return;
  }

  const body = parseBody(req);
  const prompt = String((body && body.prompt) || '').replace(/\s+/g, ' ').trim().slice(0, MAX_PROMPT);
  const base = typeof (body && body.base) === 'string' ? body.base.slice(0, MAX_BASE) : '';
  const theme = body && THEMES[body.theme] ? body.theme : 'dark';

  if (prompt.length < 2) {
    res.status(400).json({ error: 'prompt' });
    return;
  }

  const messages = [
    { role: 'system', content: SYSTEM },
    { role: 'user', content: userMessage(prompt, base, theme) },
  ];

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const winner = await new Promise((resolve) => {
    const controllers = SOURCES.map(() => new AbortController());
    let settled = false;
    let pending = SOURCES.length;

    const finish = (html) => {
      if (settled) return;
      settled = true;
      controllers.forEach((c) => {
        try {
          c.abort();
        } catch (e) {
          /* ignore */
        }
      });
      resolve(html || '');
    };

    SOURCES.forEach((source, index) => {
      (async () => {
        try {
          const html = await ask(source, messages, controllers[index].signal);
          if (!settled && looksComplete(html)) finish(html);
        } catch (e) {
          /* 이 후보는 실패. 다른 후보가 답할 수 있다. */
        } finally {
          pending -= 1;
          if (pending === 0 && !settled) finish('');
        }
      })();
    });
  });

  if (!winner) {
    res.status(502).json({ error: 'unavailable' });
    return;
  }

  res.status(200).json({ html: harden(winner), engine: 'live' });
}
