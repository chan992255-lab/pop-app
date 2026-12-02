/**
 * 팝앱 시드 미니앱 — 피드에 기본으로 들어가는 8종.
 * 각 앱은 그 자체로 완결된 단일 HTML 문서이며, 외부 요청이나 저장소를 쓰지 않는다.
 */

const base = (title, style, body, script) =>
  '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">' +
  '<title>' + title + '</title><style>' +
  '*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}' +
  'html,body{margin:0;padding:0}' +
  'body{font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Pretendard","Malgun Gothic",sans-serif;' +
  'background:#0f0f15;color:#f6f6f9;min-height:100vh;padding:18px 16px 26px;' +
  '-webkit-font-smoothing:antialiased;overflow-x:hidden}' +
  'button{font-family:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer}' +
  'h1,h2,h3,p{margin:0}' + style +
  '</style></head><body>' + body + '<script>' + script + '</script></body></html>';

/* ── 1. 점심 룰렛 ───────────────────────────────────────────── */
const lunch = base(
  '점심 룰렛',
  '.hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}' +
  '.hd h1{font-size:21px;font-weight:800;letter-spacing:-.6px}' +
  '.hd span{font-size:11px;color:#8b8b9c;font-weight:600}' +
  '.sub{font-size:12.5px;color:#8b8b9c;margin-top:5px}' +
  '.wheelbox{position:relative;width:292px;height:292px;margin:24px auto 8px}' +
  '.wheel{position:absolute;inset:0;border-radius:50%;transition:transform 4s cubic-bezier(.16,.84,.2,1);' +
  'box-shadow:0 22px 50px -22px rgba(0,0,0,.9),0 0 0 8px #17171f,0 0 0 9px rgba(255,255,255,.07)}' +
  '.wheel:after{content:"";position:absolute;inset:26px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#1b1b25,#111117)}' +
  '.lab{position:absolute;left:50%;top:50%;font-size:11.5px;font-weight:750;color:#fff;white-space:nowrap;' +
  'text-shadow:0 1px 2px rgba(0,0,0,.5);pointer-events:none;z-index:2}' +
  '.pin{position:absolute;left:50%;top:-13px;transform:translateX(-50%);z-index:4;' +
  'width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-top:18px solid #ff5c8a;' +
  'filter:drop-shadow(0 4px 8px rgba(255,92,138,.5))}' +
  '.hub{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;' +
  'width:74px;height:74px;border-radius:50%;display:grid;place-items:center;font-size:17px;font-weight:850;color:#fff;letter-spacing:-.5px;' +
  'background:linear-gradient(135deg,#7c5cff,#ff5c8a);box-shadow:0 10px 26px -8px rgba(124,92,255,.9),inset 0 2px 0 rgba(255,255,255,.4)}' +
  '.spin{display:block;width:100%;height:54px;margin-top:20px;border-radius:17px;font-size:16px;font-weight:800;color:#fff;' +
  'background:linear-gradient(135deg,#7c5cff,#ff5c8a);box-shadow:0 16px 34px -14px rgba(255,92,138,.8);transition:transform .15s ease,opacity .2s}' +
  '.spin:active{transform:scale(.97)}.spin[disabled]{opacity:.55}' +
  '.result{margin-top:18px;padding:16px;border-radius:18px;background:#17171f;border:1px solid rgba(255,255,255,.08);text-align:center;min-height:78px;display:grid;place-items:center;transition:.25s}' +
  '.result b{font-size:12px;color:#8b8b9c;font-weight:650;display:block;margin-bottom:6px}' +
  '.result strong{font-size:23px;font-weight:850;letter-spacing:-.6px;background:linear-gradient(120deg,#c9bcff,#ff9ab7);-webkit-background-clip:text;background-clip:text;color:transparent}' +
  '.tip{text-align:center;font-size:11px;color:#5f5f70;margin-top:14px}',
  '<div class="hd"><h1>점심 룰렛</h1><span>8가지 메뉴</span></div>' +
  '<p class="sub">오늘 뭐 먹지? 고민은 3초만.</p>' +
  '<div class="wheelbox"><div class="pin"></div><div class="wheel" id="w"></div><div class="hub">팝!</div></div>' +
  '<button class="spin" id="spin">돌리기</button>' +
  '<div class="result" id="res"><div><b>결과</b><strong>버튼을 눌러요</strong></div></div>' +
  '<p class="tip">한 번 더 돌려도 좋아요 · 메뉴는 고정</p>',
  'var menus=["김치찌개","제육볶음","돈까스","짜장면","라면","김밥","치킨","샐러드"];' +
  'var colors=["#33285c","#4a2450","#20385e","#4a3320","#254a3d","#3a2a4f","#4d2038","#213f4a"];' +
  'var w=document.getElementById("w"),btn=document.getElementById("spin"),res=document.getElementById("res");' +
  'var seg=360/menus.length,rot=0,busy=false;' +
  'var stops=[];for(var i=0;i<menus.length;i++){stops.push(colors[i]+" "+(i*seg)+"deg "+((i+1)*seg)+"deg");}' +
  'w.style.background="conic-gradient("+stops.join(",")+")";' +
  'menus.forEach(function(m,i){var d=document.createElement("div");d.className="lab";d.textContent=m;' +
  'var a=i*seg+seg/2;d.style.transform="translate(-50%,-50%) rotate("+a+"deg) translateY(-108px) rotate("+(-a)+"deg)";w.appendChild(d);});' +
  'btn.addEventListener("click",function(){if(busy)return;busy=true;btn.disabled=true;' +
  'var pick=Math.floor(Math.random()*menus.length);' +
  'var target=360*4+ (360 - (pick*seg+seg/2));' +
  'rot=rot+target-(rot%360);w.style.transform="rotate("+rot+"deg)";' +
  'res.innerHTML=\'<div><b>고르는 중…</b><strong>두구두구</strong></div>\';' +
  'setTimeout(function(){res.innerHTML=\'<div><b>오늘의 메뉴</b><strong>\'+menus[pick]+\'</strong></div>\';' +
  'busy=false;btn.disabled=false;},4100);});'
);

/* ── 2. 뽀모도로 ───────────────────────────────────────────── */
const pomo = base(
  '뽀모도로 타이머',
  '.hd h1{font-size:21px;font-weight:800;letter-spacing:-.6px}' +
  '.sub{font-size:12.5px;color:#8b8b9c;margin-top:5px}' +
  '.modes{display:flex;gap:5px;padding:4px;background:#17171f;border:1px solid rgba(255,255,255,.07);border-radius:14px;margin:20px 0 4px}' +
  '.mode{flex:1;padding:9px;border-radius:10px;font-size:13px;font-weight:700;color:#8b8b9c}' +
  '.mode.on{background:#262633;color:#fff}' +
  '.dial{position:relative;width:250px;height:250px;margin:20px auto 6px}' +
  'svg{transform:rotate(-90deg)}' +
  '.track{fill:none;stroke:rgba(255,255,255,.08);stroke-width:12}' +
  '.prog{fill:none;stroke:url(#g);stroke-width:12;stroke-linecap:round;transition:stroke-dashoffset .9s linear}' +
  '.time{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}' +
  '.time b{font-size:52px;font-weight:820;letter-spacing:-2px;font-variant-numeric:tabular-nums}' +
  '.time span{font-size:11.5px;color:#8b8b9c;font-weight:650;letter-spacing:.4px}' +
  '.ctrls{display:flex;gap:10px;margin-top:8px}' +
  '.main{flex:1;height:54px;border-radius:17px;font-size:16px;font-weight:800;color:#fff;' +
  'background:linear-gradient(135deg,#7c5cff,#ff5c8a);box-shadow:0 16px 34px -16px rgba(124,92,255,.9)}' +
  '.main:active{transform:scale(.98)}' +
  '.reset{width:54px;height:54px;border-radius:17px;display:grid;place-items:center;font-size:19px;background:#17171f;border:1px solid rgba(255,255,255,.09)}' +
  '.dots{display:flex;gap:7px;justify-content:center;margin-top:20px}' +
  '.dots i{width:8px;height:8px;border-radius:50%;background:#2a2a38}' +
  '.dots i.on{background:linear-gradient(135deg,#7c5cff,#ff5c8a)}' +
  '.foot{text-align:center;font-size:11px;color:#5f5f70;margin-top:16px}',
  '<div class="hd"><h1>뽀모도로</h1></div>' +
  '<p class="sub">25분 집중하고 5분 쉬어요. 4세트면 오늘 공부 끝.</p>' +
  '<div class="modes"><button class="mode on" data-min="25">집중 25분</button><button class="mode" data-min="5">휴식 5분</button></div>' +
  '<div class="dial"><svg width="250" height="250" viewBox="0 0 250 250">' +
  '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset="1" stop-color="#ff5c8a"/></linearGradient></defs>' +
  '<circle class="track" cx="125" cy="125" r="106"/><circle class="prog" id="prog" cx="125" cy="125" r="106" stroke-dasharray="666" stroke-dashoffset="0"/></svg>' +
  '<div class="time"><b id="clock">25:00</b><span id="state">준비됐어요</span></div></div>' +
  '<div class="ctrls"><button class="main" id="go">시작</button><button class="reset" id="rst" aria-label="초기화">↺</button></div>' +
  '<div class="dots" id="dots"><i></i><i></i><i></i><i></i></div>' +
  '<p class="foot">끝나면 소리로 알려드려요</p>',
  'var total=25*60,left=total,timer=null,running=false,set=0;' +
  'var clock=document.getElementById("clock"),prog=document.getElementById("prog"),go=document.getElementById("go"),st=document.getElementById("state"),dots=document.getElementById("dots");' +
  'var C=666;' +
  'function paint(){var m=Math.floor(left/60),s=left%60;clock.textContent=(m<10?"0":"")+m+":"+(s<10?"0":"")+s;' +
  'prog.style.strokeDashoffset=String(C-(C*(left/total)));}' +
  'function beep(){try{var a=new (window.AudioContext||window.webkitAudioContext)();var o=a.createOscillator(),g=a.createGain();' +
  'o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.setValueAtTime(.001,a.currentTime);' +
  'g.gain.exponentialRampToValueAtTime(.25,a.currentTime+.02);o.start();o.stop(a.currentTime+.45);}catch(e){}}' +
  'function tick(){left--;if(left<=0){clearInterval(timer);timer=null;running=false;left=0;paint();go.textContent="시작";st.textContent="끝났어요! 🎉";beep();' +
  'if(document.querySelector(".mode").classList.contains("on")){set++;var ds=dots.children;for(var i=0;i<ds.length;i++){if(i<set%5)ds[i].className="on";}}return;}paint();}' +
  'go.addEventListener("click",function(){if(running){clearInterval(timer);timer=null;running=false;go.textContent="계속";st.textContent="잠시 멈춤";return;}' +
  'running=true;go.textContent="일시정지";st.textContent="집중하는 중";timer=setInterval(tick,1000);});' +
  'document.getElementById("rst").addEventListener("click",function(){clearInterval(timer);timer=null;running=false;left=total;paint();go.textContent="시작";st.textContent="준비됐어요";});' +
  'Array.prototype.forEach.call(document.querySelectorAll(".mode"),function(b){b.addEventListener("click",function(){' +
  'document.querySelectorAll(".mode").forEach(function(x){x.classList.remove("on")});b.classList.add("on");' +
  'clearInterval(timer);timer=null;running=false;total=parseInt(b.getAttribute("data-min"),10)*60;left=total;paint();go.textContent="시작";st.textContent="준비됐어요";});});' +
  'paint();'
);

/* ── 3. 팀 나누기 ───────────────────────────────────────────── */
const team = base(
  '랜덤 팀 나누기',
  '.hd h1{font-size:21px;font-weight:800;letter-spacing:-.6px}' +
  '.sub{font-size:12.5px;color:#8b8b9c;margin-top:5px}' +
  '.box{margin-top:18px;background:#17171f;border:1px solid rgba(255,255,255,.08);border-radius:18px;padding:14px}' +
  '.box label{font-size:11.5px;font-weight:700;color:#8b8b9c;display:block;margin-bottom:8px}' +
  'textarea{width:100%;min-height:96px;border:0;outline:0;resize:none;background:transparent;color:#f6f6f9;font-size:14.5px;line-height:1.7}' +
  '.n{display:flex;gap:6px;margin-top:14px}' +
  '.n button{flex:1;padding:10px 0;border-radius:11px;font-size:13px;font-weight:750;color:#8b8b9c;background:#17171f;border:1px solid rgba(255,255,255,.08)}' +
  '.n button.on{background:#262633;color:#fff;border-color:rgba(255,255,255,.16)}' +
  '.go{width:100%;height:52px;margin-top:14px;border-radius:16px;font-size:15.5px;font-weight:800;color:#fff;' +
  'background:linear-gradient(135deg,#7c5cff,#ff5c8a);box-shadow:0 14px 30px -14px rgba(255,92,138,.8)}' +
  '.go:active{transform:scale(.98)}' +
  '.teams{display:flex;flex-direction:column;gap:9px;margin-top:18px}' +
  '.t{border-radius:16px;background:#17171f;border:1px solid rgba(255,255,255,.08);padding:12px 14px;animation:pop .3s ease both}' +
  '@keyframes pop{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
  '.t h3{font-size:12px;font-weight:800;letter-spacing:.4px;margin-bottom:8px;color:#c9bcff}' +
  '.mem{display:flex;flex-wrap:wrap;gap:6px}' +
  '.mem span{font-size:13px;font-weight:650;padding:6px 10px;border-radius:9px;background:#23232e}' +
  '.empty{text-align:center;font-size:12px;color:#5f5f70;padding:14px 0}',
  '<div class="hd"><h1>팀 나누기</h1></div>' +
  '<p class="sub">이름을 넣고 버튼 한 번. 공정하게 섞어요.</p>' +
  '<div class="box"><label>참가자 (쉼표 또는 줄바꿈)</label>' +
  '<textarea id="names">지민, 서준, 하은, 도윤, 지우, 예린, 민주, 태윤</textarea></div>' +
  '<div class="n" id="tn"><button data-n="2" class="on">2팀</button><button data-n="3">3팀</button><button data-n="4">4팀</button></div>' +
  '<button class="go" id="go">팀 나누기</button>' +
  '<div class="teams" id="out"><p class="empty">결과가 여기에 나와요</p></div>',
  'var n=2,out=document.getElementById("out");' +
  'Array.prototype.forEach.call(document.querySelectorAll("#tn button"),function(b){b.addEventListener("click",function(){' +
  'document.querySelectorAll("#tn button").forEach(function(x){x.classList.remove("on")});b.classList.add("on");n=parseInt(b.getAttribute("data-n"),10);});});' +
  'document.getElementById("go").addEventListener("click",function(){' +
  'var raw=document.getElementById("names").value.split(/[,\\n]/);var list=[];' +
  'raw.forEach(function(s){s=s.trim();if(s)list.push(s);});' +
  'if(list.length<2){out.innerHTML=\'<p class="empty">이름을 두 개 이상 넣어주세요</p>\';return;}' +
  'for(var i=list.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=list[i];list[i]=list[j];list[j]=t;}' +
  'var groups=[];for(var k=0;k<n;k++)groups.push([]);' +
  'list.forEach(function(name,idx){groups[idx%n].push(name);});' +
  'var html="";groups.forEach(function(g,idx){html+=\'<div class="t" style="animation-delay:\'+(idx*60)+\'ms"><h3>TEAM \'+"ABCD".charAt(idx)+\'</h3><div class="mem">\';' +
  'g.forEach(function(m){html+="<span>"+m+"</span>";});html+="</div></div>";});' +
  'out.innerHTML=html;});'
);

/* ── 4. 영단어 플래시카드 ──────────────────────────────────── */
const words = base(
  '영단어 플래시카드',
  '.hd{display:flex;align-items:center;justify-content:space-between}' +
  '.hd h1{font-size:21px;font-weight:800;letter-spacing:-.6px}' +
  '.hd span{font-size:12px;font-weight:700;color:#8b8b9c;font-variant-numeric:tabular-nums}' +
  '.sub{font-size:12.5px;color:#8b8b9c;margin-top:5px}' +
  '.stage{perspective:1000px;margin:22px 0 0}' +
  '.card{position:relative;height:300px;transform-style:preserve-3d;transition:transform .5s cubic-bezier(.2,.85,.25,1);cursor:pointer}' +
  '.card.flip{transform:rotateY(180deg)}' +
  '.face{position:absolute;inset:0;border-radius:24px;backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:22px;text-align:center;' +
  'background:linear-gradient(160deg,#241d40,#17131f);border:1px solid rgba(255,255,255,.1);box-shadow:0 22px 44px -24px rgba(0,0,0,.9)}' +
  '.face.back{transform:rotateY(180deg);background:linear-gradient(160deg,#3a1b32,#20131c);border-color:rgba(255,92,138,.3)}' +
  '.pos{font-size:11px;font-weight:750;color:#a99cff;letter-spacing:.6px;margin-bottom:14px}' +
  '.word{font-size:36px;font-weight:850;letter-spacing:-1px;line-height:1.15}' +
  '.pron{font-size:12.5px;color:#8b8b9c;margin-top:10px}' +
  '.mean{font-size:25px;font-weight:800;letter-spacing:-.5px;line-height:1.35}' +
  '.hint{position:absolute;bottom:18px;left:0;right:0;text-align:center;font-size:11px;color:#6c6c7e}' +
  '.bar{height:4px;border-radius:99px;background:#23232e;margin-top:18px;overflow:hidden}' +
  '.bar i{display:block;height:100%;background:linear-gradient(90deg,#7c5cff,#ff5c8a);transition:width .3s ease;border-radius:99px}' +
  '.ctrls{display:flex;gap:9px;margin-top:14px}' +
  '.ctrls button{flex:1;height:50px;border-radius:15px;font-size:14.5px;font-weight:750;background:#17171f;border:1px solid rgba(255,255,255,.09);color:#dcdbe8}' +
  '.ctrls button:active{transform:scale(.97)}' +
  '.ctrls .know{background:linear-gradient(135deg,#2c8f68,#3ddc97);color:#04231a;border:0}' +
  '.foot{text-align:center;font-size:11px;color:#5f5f70;margin-top:14px}',
  '<div class="hd"><h1>영단어 카드</h1><span id="idx">1 / 20</span></div>' +
  '<p class="sub">카드를 눌러 뜻을 확인하세요. 고1 필수 20단어.</p>' +
  '<div class="stage"><div class="card" id="card">' +
  '<div class="face"><div class="pos" id="pos">동사</div><div class="word" id="front">achieve</div><div class="pron" id="pron">/əˈtʃiːv/</div><div class="hint">눌러서 뜻 보기</div></div>' +
  '<div class="face back"><div class="pos">뜻</div><div class="mean" id="back">성취하다</div><div class="hint">다시 누르면 앞면</div></div>' +
  '</div></div>' +
  '<div class="bar"><i id="bar" style="width:5%"></i></div>' +
  '<div class="ctrls"><button id="prev">이전</button><button class="know" id="next">다음 단어</button></div>' +
  '<p class="foot">모르는 단어는 다시 돌아와요</p>',
  'var data=[["achieve","동사","성취하다"],["ancient","형용사","고대의"],["benefit","명사","이익, 혜택"],' +
  '["confident","형용사","자신감 있는"],["decline","동사","감소하다, 거절하다"],["efficient","형용사","효율적인"],' +
  '["familiar","형용사","익숙한"],["generate","동사","생성하다"],["hesitate","동사","망설이다"],["improve","동사","향상시키다"],' +
  '["justify","동사","정당화하다"],["maintain","동사","유지하다"],["negative","형용사","부정적인"],["observe","동사","관찰하다"],' +
  '["participate","동사","참여하다"],["reduce","동사","줄이다"],["significant","형용사","중대한"],["tolerate","동사","참다, 용인하다"],' +
  '["various","형용사","다양한"],["witness","동사","목격하다"]];' +
  'var i=0,card=document.getElementById("card"),bar=document.getElementById("bar"),idx=document.getElementById("idx");' +
  'function paint(){var d=data[i];document.getElementById("front").textContent=d[0];document.getElementById("pos").textContent=d[1];' +
  'document.getElementById("back").textContent=d[2];idx.textContent=(i+1)+" / "+data.length;bar.style.width=(((i+1)/data.length)*100)+"%";card.classList.remove("flip");}' +
  'card.addEventListener("click",function(){card.classList.toggle("flip");});' +
  'document.getElementById("next").addEventListener("click",function(){i=(i+1)%data.length;paint();});' +
  'document.getElementById("prev").addEventListener("click",function(){i=(i-1+data.length)%data.length;paint();});paint();'
);

/* ── 5. 오늘 할 일 ─────────────────────────────────────────── */
const todo = base(
  '오늘 할 일',
  '.hd{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:2px}' +
  '.hd h1{font-size:21px;font-weight:800;letter-spacing:-.6px}' +
  '.pct{font-size:12px;font-weight:750;color:#a99cff;font-variant-numeric:tabular-nums}' +
  '.sub{font-size:12.5px;color:#8b8b9c;margin-top:5px}' +
  '.track{height:7px;border-radius:99px;background:#1c1c26;margin-top:16px;overflow:hidden}' +
  '.track i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#7c5cff,#3ddc97);transition:width .35s cubic-bezier(.2,.9,.2,1)}' +
  '.add{display:flex;gap:8px;margin-top:16px}' +
  '.add input{flex:1;height:50px;border-radius:15px;background:#17171f;border:1px solid rgba(255,255,255,.09);outline:0;' +
  'padding:0 15px;font-size:14.5px;color:#f6f6f9}' +
  '.add input::placeholder{color:#5f5f70}' +
  '.add button{width:50px;height:50px;border-radius:15px;display:grid;place-items:center;font-size:21px;font-weight:700;color:#fff;' +
  'background:linear-gradient(135deg,#7c5cff,#ff5c8a)}' +
  '.list{list-style:none;margin:16px 0 0;padding:0;display:flex;flex-direction:column;gap:8px}' +
  '.item{display:flex;align-items:center;gap:12px;background:#17171f;border:1px solid rgba(255,255,255,.07);border-radius:15px;padding:13px 12px;animation:pop .22s ease both}' +
  '@keyframes pop{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:none}}' +
  '.chk{width:25px;height:25px;border-radius:9px;border:1.8px solid #3a3a4a;display:grid;place-items:center;flex:0 0 auto;font-size:13px;color:transparent;transition:.18s}' +
  '.item.done .chk{background:linear-gradient(135deg,#3ddc97,#2c8f68);border-color:transparent;color:#04231a}' +
  '.item span{flex:1;font-size:14.5px;font-weight:600;line-height:1.4;transition:.18s;word-break:break-word}' +
  '.item.done span{color:#6c6c7e;text-decoration:line-through}' +
  '.del{color:#5f5f70;font-size:17px;padding:4px 6px}' +
  '.empty{text-align:center;color:#5f5f70;font-size:12.5px;padding:30px 0}',
  '<div class="hd"><h1>오늘 할 일</h1><span class="pct" id="pct">0%</span></div>' +
  '<p class="sub">세 개면 충분해요. 다 하면 오늘은 성공.</p>' +
  '<div class="track"><i id="bar"></i></div>' +
  '<div class="add"><input id="inp" placeholder="할 일을 적어요" maxlength="60"><button id="add">+</button></div>' +
  '<ul class="list" id="list"></ul>',
  'var items=[{t:"수학 오답 정리",d:false},{t:"영단어 20개 외우기",d:false},{t:"내일 가방 싸기",d:false}];' +
  'var list=document.getElementById("list"),bar=document.getElementById("bar"),pct=document.getElementById("pct");' +
  'function paint(){if(items.length===0){list.innerHTML=\'<p class="empty">아직 할 일이 없어요</p>\';}' +
  'else{list.innerHTML="";items.forEach(function(it,i){var li=document.createElement("li");li.className="item"+(it.d?" done":"");' +
  'li.innerHTML=\'<button class="chk">✓</button><span></span><button class="del">×</button>\';' +
  'li.querySelector("span").textContent=it.t;' +
  'li.querySelector(".chk").addEventListener("click",function(){it.d=!it.d;paint();});' +
  'li.querySelector(".del").addEventListener("click",function(){items.splice(i,1);paint();});list.appendChild(li);});}' +
  'var done=items.filter(function(x){return x.d;}).length;var p=items.length?Math.round(done/items.length*100):0;' +
  'bar.style.width=p+"%";pct.textContent=p+"%";}' +
  'function add(){var v=document.getElementById("inp").value.trim();if(!v)return;items.push({t:v,d:false});' +
  'document.getElementById("inp").value="";paint();}' +
  'document.getElementById("add").addEventListener("click",add);' +
  'document.getElementById("inp").addEventListener("keydown",function(e){if(e.key==="Enter")add();});paint();'
);

/* ── 6. 계산기 ─────────────────────────────────────────────── */
const calc = base(
  '미니 계산기',
  '.wrap{display:flex;flex-direction:column;min-height:calc(100vh - 44px);justify-content:flex-end}' +
  '.screen{padding:10px 6px 18px;text-align:right}' +
  '.expr{min-height:24px;font-size:14px;color:#8b8b9c;word-break:break-all}' +
  '.out{font-size:52px;font-weight:800;letter-spacing:-2px;margin-top:6px;word-break:break-all;font-variant-numeric:tabular-nums}' +
  '.pad{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}' +
  '.pad button{height:66px;border-radius:20px;font-size:23px;font-weight:650;background:#1b1b25;color:#f6f6f9;' +
  'transition:transform .1s ease,filter .1s ease}' +
  '.pad button:active{transform:scale(.94);filter:brightness(1.35)}' +
  '.pad .fn{background:#262633;color:#c9bcff}' +
  '.pad .op{background:#2b2444;color:#c9bcff;font-size:25px}' +
  '.pad .eq{background:linear-gradient(135deg,#7c5cff,#ff5c8a);color:#fff}' +
  '.pad .zero{grid-column:span 2}',
  '<div class="wrap"><div class="screen"><div class="expr" id="expr">&nbsp;</div><div class="out" id="out">0</div></div>' +
  '<div class="pad" id="pad">' +
  '<button class="fn" data-k="AC">AC</button><button class="fn" data-k="+-">±</button><button class="fn" data-k="%">%</button><button class="op" data-k="/">÷</button>' +
  '<button data-k="7">7</button><button data-k="8">8</button><button data-k="9">9</button><button class="op" data-k="*">×</button>' +
  '<button data-k="4">4</button><button data-k="5">5</button><button data-k="6">6</button><button class="op" data-k="-">−</button>' +
  '<button data-k="1">1</button><button data-k="2">2</button><button data-k="3">3</button><button class="op" data-k="+">+</button>' +
  '<button class="zero" data-k="0">0</button><button data-k=".">.</button><button class="eq" data-k="=">=</button>' +
  '</div></div>',
  'var cur="0",expr="",op=null,prev=null,fresh=true;' +
  'var out=document.getElementById("out"),ex=document.getElementById("expr");' +
  'function fmt(n){if(!isFinite(n))return "오류";var s=String(Math.round(n*1e10)/1e10);return s.length>12?n.toExponential(6):s;}' +
  'function paint(){out.textContent=cur;ex.innerHTML=expr||"&nbsp;";}' +
  'function apply(a,b,o){if(o==="+")return a+b;if(o==="-")return a-b;if(o==="*")return a*b;if(o==="/")return b===0?NaN:a/b;return b;}' +
  'document.getElementById("pad").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var k=b.getAttribute("data-k");' +
  'if(k==="AC"){cur="0";expr="";op=null;prev=null;fresh=true;paint();return;}' +
  'if(k==="+-"){cur=cur.charAt(0)==="-"?cur.slice(1):"-"+cur;paint();return;}' +
  'if(k==="%"){cur=fmt(parseFloat(cur)/100);paint();return;}' +
  'if(k==="=" ){if(op!==null&&prev!==null){var r=apply(prev,parseFloat(cur),op);expr=expr+" "+cur+" =";cur=fmt(r);prev=null;op=null;fresh=true;}paint();return;}' +
  'if("+-*/".indexOf(k)>=0){if(op!==null&&prev!==null&&!fresh){var r2=apply(prev,parseFloat(cur),op);cur=fmt(r2);prev=r2;}else{prev=parseFloat(cur);}' +
  'op=k;expr=(expr&&!fresh?expr+" "+cur+" ":"")+k.replace("*","×").replace("/","÷");if(fresh)expr=cur+" "+k.replace("*","×").replace("/","÷");fresh=true;paint();return;}' +
  'if(k==="."){if(fresh){cur="0.";fresh=false;}else if(cur.indexOf(".")<0){cur+=".";}paint();return;}' +
  'if(fresh){cur=k;fresh=false;}else{cur=cur==="0"?k:cur+k;}paint();});'
);

/* ── 7. 반응속도 ───────────────────────────────────────────── */
const react = base(
  '반응속도 챌린지',
  '.hd h1{font-size:21px;font-weight:800;letter-spacing:-.6px}' +
  '.sub{font-size:12.5px;color:#8b8b9c;margin-top:5px}' +
  '.arena{margin-top:20px;height:330px;border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;' +
  'text-align:center;padding:24px;user-select:none;background:#1c1c26;border:1px solid rgba(255,255,255,.08);transition:background .12s ease}' +
  '.arena.ready{background:linear-gradient(160deg,#2a2148,#1a1526)}' +
  '.arena.wait{background:linear-gradient(160deg,#5a1f30,#2a1119)}' +
  '.arena.go{background:linear-gradient(160deg,#1f7a52,#0f3a28)}' +
  '.arena h2{font-size:27px;font-weight:850;letter-spacing:-.7px}' +
  '.arena p{font-size:13px;color:rgba(255,255,255,.72);line-height:1.5}' +
  '.big{font-size:64px;font-weight:850;letter-spacing:-3px;font-variant-numeric:tabular-nums}' +
  '.unit{font-size:16px;font-weight:700;color:rgba(255,255,255,.7)}' +
  '.below{display:flex;gap:9px;margin-top:14px}' +
  '.below div{flex:1;background:#17171f;border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:14px;text-align:center}' +
  '.below b{display:block;font-size:11px;color:#8b8b9c;font-weight:650;margin-bottom:5px}' +
  '.below span{font-size:19px;font-weight:800;font-variant-numeric:tabular-nums}' +
  '.foot{text-align:center;font-size:11px;color:#5f5f70;margin-top:14px}',
  '<div class="hd"><h1>반응속도</h1></div>' +
  '<p class="sub">초록색이 되는 순간 눌러요. 평균은 250ms.</p>' +
  '<div class="arena ready" id="arena"><h2 id="tt">눌러서 시작</h2><p id="dd">화면이 초록색이 되면 최대한 빨리!</p></div>' +
  '<div class="below"><div><b>마지막</b><span id="last">—</span></div><div><b>최고</b><span id="best">—</span></div></div>' +
  '<p class="foot">너무 빠르면 실격이에요</p>',
  'var arena=document.getElementById("arena"),tt=document.getElementById("tt"),dd=document.getElementById("dd");' +
  'var last=document.getElementById("last"),best=document.getElementById("best");' +
  'var state="idle",t0=0,timer=null,bestMs=null;' +
  'function reset(){state="ready";arena.className="arena ready";tt.textContent="눌러서 시작";dd.textContent="화면이 초록색이 되면 최대한 빨리!";}' +
  'arena.addEventListener("click",function(){' +
  'if(state==="idle"||state==="done"||state==="fail"){state="ready";arena.className="arena ready";tt.textContent="준비…";dd.textContent="곧 시작해요";' +
  'timer=setTimeout(function(){state="go";arena.className="arena go";tt.textContent="지금!";dd.textContent="눌러요!";t0=Date.now();},1200+Math.random()*2200);return;}' +
  'if(state==="ready"){clearTimeout(timer);state="fail";arena.className="arena wait";tt.textContent="너무 빨라요";dd.textContent="초록색이 되면 눌러요. 다시 도전!";return;}' +
  'if(state==="go"){var ms=Date.now()-t0;state="done";arena.className="arena ready";' +
  'var grade=ms<180?"번개 ⚡":ms<240?"엘리트":ms<320?"좋아요":"조금 더!";' +
  'tt.innerHTML=\'<span class="big">\'+ms+\'</span><span class="unit">ms</span>\';dd.textContent=grade+" · 다시 하려면 누르기";' +
  'last.textContent=ms+"ms";if(bestMs===null||ms<bestMs){bestMs=ms;best.textContent=ms+"ms";}return;}' +
  '});reset();'
);

/* ── 8. 숫자 야구 ──────────────────────────────────────────── */
const baseball = base(
  '숫자 야구',
  '.hd{display:flex;align-items:center;justify-content:space-between}' +
  '.hd h1{font-size:21px;font-weight:800;letter-spacing:-.6px}' +
  '.hd span{font-size:11.5px;font-weight:700;color:#8b8b9c}' +
  '.sub{font-size:12.5px;color:#8b8b9c;margin-top:5px;line-height:1.5}' +
  '.board{margin-top:18px;display:flex;gap:10px;justify-content:center}' +
  '.slot{width:66px;height:82px;border-radius:18px;background:#17171f;border:1px solid rgba(255,255,255,.1);' +
  'display:grid;place-items:center;font-size:34px;font-weight:820;color:#f6f6f9}' +
  '.slot.on{border-color:rgba(124,92,255,.7);box-shadow:0 0 0 3px rgba(124,92,255,.14)}' +
  '.msg{text-align:center;font-size:13px;color:#a99cff;font-weight:700;margin-top:14px;min-height:19px}' +
  '.pad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}' +
  '.pad button{height:52px;border-radius:14px;font-size:19px;font-weight:750;background:#1b1b25;border:1px solid rgba(255,255,255,.07)}' +
  '.pad button:active{transform:scale(.95);background:#262633}' +
  '.act{display:flex;gap:8px;margin-top:8px}' +
  '.act button{height:50px;border-radius:15px;font-size:14px;font-weight:800}' +
  '.act .back{flex:1;background:#17171f;border:1px solid rgba(255,255,255,.09);color:#b9b9c8}' +
  '.act .go{flex:2;background:linear-gradient(135deg,#7c5cff,#ff5c8a);color:#fff}' +
  '.log{margin-top:16px;display:flex;flex-direction:column;gap:6px;max-height:180px;overflow-y:auto}' +
  '.row{display:flex;justify-content:space-between;align-items:center;background:#14141c;border:1px solid rgba(255,255,255,.06);border-radius:12px;padding:10px 13px}' +
  '.row b{font-size:15px;letter-spacing:3px;font-weight:750}' +
  '.row span{font-size:12px;font-weight:750}' +
  '.hit{color:#3ddc97}.miss{color:#6c6c7e}.half{color:#ffb020}' +
  '.foot{text-align:center;font-size:11px;color:#5f5f70;margin-top:14px}',
  '<div class="hd"><h1>숫자 야구</h1><span id="tries">0 / 9</span></div>' +
  '<p class="sub">0~9 중 서로 다른 세 자리를 맞혀요. 자리와 숫자가 모두 맞으면 스트라이크.</p>' +
  '<div class="board"><div class="slot on" id="s0">·</div><div class="slot" id="s1">·</div><div class="slot" id="s2">·</div></div>' +
  '<p class="msg" id="msg">세 자리를 골라요</p>' +
  '<div class="pad" id="pad"></div>' +
  '<div class="act"><button class="back" id="back">지우기</button><button class="go" id="go">던지기</button></div>' +
  '<div class="log" id="log"></div>' +
  '<p class="foot">9번 안에 맞히면 승리</p>',
  'var secret=[],guess=[],tries=0,won=false;' +
  'function make(){secret=[];while(secret.length<3){var d=Math.floor(Math.random()*10);if(secret.indexOf(d)<0)secret.push(d);}}' +
  'function paint(){for(var i=0;i<3;i++){var el=document.getElementById("s"+i);el.textContent=guess[i]===undefined?"·":guess[i];' +
  'el.className="slot"+(i===guess.length?" on":"");}' +
  'document.getElementById("tries").textContent=tries+" / 9";}' +
  'var pad=document.getElementById("pad");' +
  'for(var n=0;n<10;n++){(function(n){var b=document.createElement("button");b.textContent=n;' +
  'b.addEventListener("click",function(){if(won||guess.length>=3||guess.indexOf(n)>=0)return;guess.push(n);paint();});pad.appendChild(b);})(n);}' +
  'document.getElementById("back").addEventListener("click",function(){if(won)return;guess.pop();paint();});' +
  'function judge(g){var s=0,b=0;for(var i=0;i<3;i++){if(g[i]===secret[i])s++;else if(secret.indexOf(g[i])>=0)b++;}return {s:s,b:b};}' +
  'document.getElementById("go").addEventListener("click",function(){' +
  'if(won){make();guess=[];tries=0;document.getElementById("log").innerHTML="";document.getElementById("msg").textContent="세 자리를 골라요";paint();return;}' +
  'if(guess.length<3){document.getElementById("msg").textContent="세 자리를 모두 골라요";return;}' +
  'tries++;var r=judge(guess);var label=r.s===0&&r.b===0?"아웃":(r.s+"S "+r.b+"B");' +
  'var row=document.createElement("div");row.className="row";row.innerHTML="<b>"+guess.join(" ")+"</b><span class=\\""+(r.s===3?"hit":r.b?"half":"miss")+"\\">"+label+"</span>";' +
  'var log=document.getElementById("log");log.insertBefore(row,log.firstChild);' +
  'if(r.s===3){won=true;document.getElementById("msg").textContent="정답! "+tries+"번 만에 맞혔어요 🎉";document.getElementById("go").textContent="새 게임";}' +
  'else if(tries>=9){won=true;document.getElementById("msg").textContent="정답은 "+secret.join("")+" 였어요";document.getElementById("go").textContent="새 게임";}' +
  'else{document.getElementById("msg").textContent=label+" — 계속!";}' +
  'guess=[];paint();});' +
  'make();paint();'
);

export const SEEDS = [
  { id: 'seed-lunch', title: '점심 룰렛', desc: '오늘 뭐 먹지? 3초 만에 결정', emoji: '🍜', tag: '인기', art: 'linear-gradient(150deg,#3b2a6b,#6b2b52)', html: lunch, prompt: '점심 메뉴를 골라주는 룰렛' },
  { id: 'seed-pomo', title: '뽀모도로', desc: '25분 집중 · 5분 휴식 타이머', emoji: '⏳', tag: '공부', art: 'linear-gradient(150deg,#2b2a6e,#1f5b6b)', html: pomo, prompt: '25분 집중하는 뽀모도로 타이머' },
  { id: 'seed-team', title: '팀 나누기', desc: '이름 넣고 버튼 한 번', emoji: '👥', tag: '모임', art: 'linear-gradient(150deg,#4a2a5e,#20395e)', html: team, prompt: '모둠 이름을 넣으면 팀을 나눠주는 앱' },
  { id: 'seed-words', title: '영단어 카드', desc: '고1 필수 20단어 플래시카드', emoji: '📚', tag: '공부', art: 'linear-gradient(150deg,#2f2a6e,#3f2352)', html: words, prompt: '영단어를 외우는 플래시카드 앱' },
  { id: 'seed-todo', title: '오늘 할 일', desc: '체크하면서 하루 마무리', emoji: '✅', tag: '생활', art: 'linear-gradient(150deg,#1f5b46,#2b3a6e)', html: todo, prompt: '오늘 할 일을 체크하는 투두 리스트' },
  { id: 'seed-calc', title: '미니 계산기', desc: '빠르게 계산하고 접기', emoji: '🧮', tag: '도구', art: 'linear-gradient(150deg,#3a2f5e,#243a4e)', html: calc, prompt: '간단한 계산기 앱' },
  { id: 'seed-react', title: '반응속도', desc: '초록불이 켜지면 바로 탭', emoji: '⚡', tag: '게임', art: 'linear-gradient(150deg,#5e2a34,#3b2a6b)', html: react, prompt: '반응속도를 재는 게임' },
  { id: 'seed-baseball', title: '숫자 야구', desc: '세 자리 숫자를 맞혀봐', emoji: '⚾', tag: '게임', art: 'linear-gradient(150deg,#2b4460,#4a2a3e)', html: baseball, prompt: '숫자 야구 게임' },
];

export const PROMPT_CHIPS = [
  '시험 D-day 세는 앱',
  '모의고사 등급 계산기',
  '물 마시는 습관 기록',
  '가위바위보 게임',
  '오늘 기분 일기',
  '랜덤 뽑기 제비',
  '스톱워치',
  '용돈 가계부',
];

export const REMIX_CHIPS = [
  '색을 더 밝게',
  '점수 기록 추가',
  '글씨 크게',
  '애니메이션 더 재밌게',
];
