/* 우진이의 몬스터 학교: 화면과 게임 진행 */
(function () {
  var KEY = 'woojin-math-v1';
  var INTERVALS = [1, 1, 3, 7, 14, 30];
  var app = document.getElementById('app');
  var S; // 저장되는 모든 기록
  var screen = 'home';
  var cur = null; // 지금 풀고 있는 계단/배틀/스피드 정보
  var lastAct = Date.now();

  /* ---------- 저장 ---------- */
  function fresh() {
    return { v: 1, stars: 0, lifetimeStars: 0, daily: {}, lastVisit: null, streak: 0, steps: {}, review: [], errors: {}, tickets: [], speedBest: {},
      settings: { ticketCost: 1000, dailyCap: 50, dailyMinutes: 30, unlockAll: false, sound: true }, pin: null, last: null, mig2: true };
  }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { var f = fresh(), old = !s.mig2; for (var k in f) if (!(k in s)) s[k] = f[k]; for (k in f.settings) if (!(k in s.settings)) s.settings[k] = f.settings[k]; if (old && s.settings.dailyMinutes === 20) s.settings.dailyMinutes = 30; if (!s.mig3) { Object.keys(s.steps).forEach(function (id) { if (/^[kstb][1-5]$/.test(id)) { s.steps['kor-' + id] = s.steps[id]; delete s.steps[id]; } }); s.mig3 = true; } return s; } } catch (e) {}
    return fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dstr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return dstr(new Date()); }
  function addDays(s, n) { var p = s.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); d.setDate(d.getDate() + n); return dstr(d); }
  function daysBetween(a, b) { var pa = a.split('-'), pb = b.split('-'); return Math.round((new Date(+pb[0], +pb[1] - 1, +pb[2]) - new Date(+pa[0], +pa[1] - 1, +pa[2])) / 86400000); }
  function day(d) { d = d || today(); if (!S.daily[d]) S.daily[d] = { stars: 0, seconds: 0, correct: 0, total: 0, battles: 0, sub: {}, subc: {}, cleared: [] }; var x = S.daily[d]; if (!x.sub) x.sub = {}; if (!x.subc) x.subc = {}; if (!x.cleared) x.cleared = []; return x; }
  // 예전 기록(과목 구분 전)은 모두 수학으로 봄
  function subSec(r, sid) { if (!r) return 0; if (r.sub && Object.keys(r.sub).length) return r.sub[sid] || 0; return sid === 'math' ? (r.seconds || 0) : 0; }
  function record(ok) {
    var d = day(), sid = (cur && cur.subject) || 'math';
    d.total++; if (ok) d.correct++;
    var c = d.subc[sid] || (d.subc[sid] = { c: 0, t: 0 }); c.t++; if (ok) c.c++;
  }
  function hashPin(p) { var h = 5381, s = 'woojin:' + p; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return 'h' + h.toString(36); }
  var esc = V.esc;

  /* ---------- 소리, 알림 ---------- */
  var actx = null;
  function beep(ok) {
    if (!S.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var notes = ok ? [660, 880] : [300, 220];
      notes.forEach(function (f, i) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.frequency.value = f; o.type = 'triangle'; g.gain.value = 0.08;
        o.connect(g); g.connect(actx.destination);
        var t = actx.currentTime + i * 0.12; o.start(t); g.gain.setTargetAtTime(0, t + 0.08, 0.03); o.stop(t + 0.2);
      });
    } catch (e) {}
  }
  var toastTimer;
  function toast(msg) {
    var t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = msg; t.classList.remove('hidden');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.add('hidden'); }, 2600);
  }
  function modal(html, mount) {
    var ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = '<div class="modal pop" role="dialog" aria-modal="true">' + html + '</div>';
    document.body.appendChild(ov);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); var b = e.target.closest('[data-close]'); if (b) close(); });
    if (mount) mount(ov.querySelector('.modal'), close);
    var f = ov.querySelector('[data-focus]') || ov.querySelector('button'); if (f) f.focus();
    return close;
  }

  /* ---------- 별과 요청권 ---------- */
  var capWarned = false;
  function addStars(n) {
    var d = day(), cap = S.settings.dailyCap, room = Math.max(0, cap - d.stars), give = Math.min(n, room);
    if (give < n && !capWarned) { capWarned = true; toast('오늘 모을 수 있는 별(' + cap + '개)을 다 모았어! 계속 연습하는 건 언제나 좋아.'); }
    if (give <= 0) return 0;
    var prev = S.stars;
    d.stars += give; S.stars += give; S.lifetimeStars += give;
    var cost = Math.max(10, S.settings.ticketCost), got = 0;
    while (S.stars >= cost) { S.stars -= cost; S.tickets.push({ id: Date.now() + '' + got, earned: today(), status: 'ready', msg: '' }); got++; }
    save(); updateTop();
    if (!got) { var stp = cost / 10; if (Math.floor(S.stars / stp) > Math.floor(prev / stp)) setTimeout(function () { cheer(milestoneMsg()); }, 900); }
    if (got) setTimeout(function () {
      modal('<div class="center">' + V.monster('guide', 110) + '<h2>요청권 획득!</h2><p style="font-size:18px">별 ' + cost + '개를 모아서 <b>로블록스 구매 요청권</b>을 받았어!<br>아빠에게 요청을 보내 봐.</p><div class="row-btns" style="justify-content:center"><button class="btn primary" data-close data-act="go-reward" data-focus>요청권 보러 가기</button><button class="btn" data-close>나중에</button></div></div>');
    }, 400);
    return give;
  }
  // 별 모으기 응원 메시지: 절반 전에는 모은 별, 절반 넘으면 남은 별
  function milestoneMsg() {
    var cost = S.settings.ticketCost, left = cost - S.stars, pct = S.stars / cost;
    if (pct < 0.5) return C.pick(['와! 별 <b>' + S.stars + '개</b>를 모았어!', '별 <b>' + S.stars + '개</b> 달성! 요청권을 향해 출발!', '벌써 별 <b>' + S.stars + '개</b>! 차근차근 잘하고 있어!']);
    if (pct < 0.9) return C.pick(['절반 넘었어! 요청권까지 별 <b>' + left + '개</b> 남았어!', '요청권까지 별 <b>' + left + '개</b> 남았어! 힘내!']);
    return '거의 다 왔어! 요청권까지 별 <b>' + left + '개</b>만 더!';
  }
  var cheerTimer;
  function cheer(html) {
    var c = document.querySelector('.cheer');
    if (!c) { c = document.createElement('div'); c.className = 'cheer'; c.setAttribute('role', 'status'); document.body.appendChild(c); }
    c.innerHTML = V.monster('guide', 56) + '<div>' + html + '<div class="track" style="margin-top:8px"><div style="width:' + Math.min(100, S.stars / S.settings.ticketCost * 100) + '%"></div></div></div>';
    c.classList.remove('hidden', 'cin'); void c.offsetWidth; c.classList.add('cin');
    clearTimeout(cheerTimer); cheerTimer = setTimeout(function () { c.classList.add('hidden'); }, 4000);
  }
  function readyTickets() { return S.tickets.filter(function (t) { return t.status === 'ready'; }).length; }

  /* ---------- 진도 ---------- */
  function sp(id) { if (!S.steps[id]) S.steps[id] = { stage: 0, prog: 0, done: false }; return S.steps[id]; }
  function regionDone(id) { var r = C.region(id); return r.steps.every(function (s) { return S.steps[s.id] && S.steps[s.id].done; }); }
  function regionOpen(r) { return S.settings.unlockAll || !r.requires || regionDone(r.requires); }
  function stepOpen(s) {
    var r = C.region(s.region); if (!regionOpen(r)) return false;
    if (S.settings.unlockAll) return true;
    var i = r.steps.indexOf(s); return i === 0 || (S.steps[r.steps[i - 1].id] && S.steps[r.steps[i - 1].id].done);
  }
  function nextSteps(sid) { return C.ALL.filter(function (s) { return (!sid || s.subject === sid) && stepOpen(s) && !sp(s.id).done; }); }
  function doneSteps() { return C.ALL.filter(function (s) { return S.steps[s.id] && S.steps[s.id].done; }); }
  function dueReview() { var t = today(); return S.review.filter(function (r) { return r.due <= t; }); }
  function scheduleReview(stepId) {
    if (S.review.some(function (r) { return r.step === stepId; })) return;
    S.review.push({ step: stepId, due: addDays(today(), 1), box: 1, learned: today() });
  }
  function noteResult(key, ok) {
    if (!key) return;
    var e = S.errors[key] || (S.errors[key] = { wrong: 0, right: 0 });
    if (ok) { e.right++; e.wrong = Math.max(0, e.wrong - 0.5); } else e.wrong++;
  }

  /* ---------- 위쪽 막대 ---------- */
  function topHTML() {
    var cost = S.settings.ticketCost, pct = Math.min(100, Math.round((S.stars / cost) * 100)), rt = readyTickets();
    return '<header class="topbar"><button class="brand" data-act="home" aria-label="학교 첫 화면으로">' + V.monster('guide', 46) +
      '<div><div class="t">우진이의 몬스터 학교</div><div class="s">오늘도 한 계단씩!</div></div></button>' +
      '<div class="topstats"><div class="streak">' + V.ICON.fire + '<b id="streakN">' + S.streak + '일</b> 연속</div>' +
      '<div class="starbar"><div class="row"><span>요청권까지</span><span><b id="starN">' + S.stars + '</b> / ' + cost + ' 별</span></div><div class="track"><div id="starFill" style="width:' + pct + '%"></div></div></div>' +
      '<button class="pill-btn" data-act="calendar">' + V.ICON.cal + '달력</button>' +
      '<button class="pill-btn" data-act="go-reward">' + V.ICON.ticket + '요청권' + (rt ? '<span class="badge">' + rt + '</span>' : '') + '</button>' +
      '<button class="pill-btn" data-act="go-parent" aria-label="아빠 화면">' + V.ICON.lock.replace('width="30" height="30"', 'width="20" height="20"') + '아빠</button></div></header>';
  }
  function updateTop() {
    var n = document.getElementById('starN'); if (!n) return;
    n.textContent = S.stars; document.getElementById('starFill').style.width = Math.min(100, Math.round((S.stars / S.settings.ticketCost) * 100)) + '%';
  }

  /* ---------- 홈 (모험 지도) ---------- */
  function renderMap(sid) {
    sid = sid || 'math'; var SB = C.subject(sid);
    screen = 'map'; cur = null;
    var h = topHTML() + '<main class="screen home"><section class="mapbox" aria-label="모험 지도"><div class="maptitle"><h2>' + SB.name + ' 모험 지도</h2><p>지역을 깨면 다음 지역이 열려요</p></div><button class="btn" data-act="home" style="position:absolute;right:20px;top:20px;z-index:2">학교로</button>';
    h += '<svg class="mapsvg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">';
    SB.regions.forEach(function (r) { if (r.requires) { var p = C.region(r.requires); h += '<line x1="' + p.x + '" y1="' + p.y + '" x2="' + r.x + '" y2="' + r.y + '" stroke="#fff" stroke-width="1.2" stroke-dasharray="0.5 3" stroke-linecap="round" vector-effect="non-scaling-stroke" style="stroke-width:8px"/>'; } });
    h += '</svg>';
    var nexts = nextSteps(sid), curRegion = nexts.length ? nexts[0].region : null;
    SB.regions.forEach(function (r) {
      var open = regionOpen(r), done = regionDone(r.id), total = r.steps.length;
      var dn = r.steps.filter(function (s) { return S.steps[s.id] && S.steps[s.id].done; }).length;
      var cls = !open ? 'locked' : done ? 'done' : (r.id === curRegion ? 'current' : 'open');
      var inner = !open ? V.ICON.lock : done ? V.ICON.check : V.monster(r.monster, r.id === curRegion ? 76 : 60);
      var st = !open ? '잠김' : done ? '완료' : '계단 ' + dn + ' / ' + total;
      h += '<button class="node ' + cls + '" style="left:' + r.x + '%;top:' + r.y + '%" data-act="region" data-id="' + r.id + '"><div class="ring">' + inner + '</div><div class="nm">' + r.name + '</div><div class="st">' + st + '</div></button>';
    });
    h += '</section><aside class="aside"><h2>오늘의 모험</h2>';
    if (nexts.length) {
      var s = nexts[0], p = sp(s.id);
      h += '<button class="task" data-act="learn" data-id="' + s.id + '"><div class="k" style="color:var(--orange-dark)">1. 오늘의 계단 · ' + C.region(s.region).name + '</div><div class="ti">' + s.title + '</div><div class="d">' + (p.stage > 0 ? '지금 ' + C.stageNames(s)[p.stage] + ' 단계' : C.stageNames(s).join(' → ')) + '</div></button>';
      if (nexts[1] && nexts[1].region !== s.region) h += '<button class="task" data-act="learn" data-id="' + nexts[1].id + '"><div class="k" style="color:var(--orange-dark)">다른 길 · ' + C.region(nexts[1].region).name + '</div><div class="ti">' + nexts[1].title + '</div></button>';
    } else h += '<div class="task"><div class="ti">모든 계단을 깼어! 대단해!</div><div class="d">복습 몬스터와 스피드 챌린지로 실력을 지켜 봐.</div></div>';
    var due = dueReview().length, dn2 = doneSteps().length;
    h += '<button class="task" data-act="battle"><div class="k" style="color:var(--purple-dark)">2. 복습 몬스터</div><div class="ti">' +
      (dn2 === 0 ? '계단을 하나 깨면 나타나요' : due ? '지난 단원 몬스터 ' + due + '마리 출몰!' : '오늘 복습은 끝! 더 싸워도 돼') + '</div><div class="d">잊어버릴 때쯤 다시 나타나요</div></button>';
    var tables = sid === 'math' ? speedTables() : [];
    if (tables.length) h += '<button class="task opt" data-act="speed"><div class="k" style="color:var(--ink2)">3. 스피드 챌린지 (하고 싶으면)</div><div class="ti">60초 동안 몇 개 맞힐까?</div><div class="d">원리를 배운 단만 나와요</div></button>';
    var mins = Math.floor(day().seconds / 60);
    h += '<button class="big-btn" data-act="' + (nexts.length ? 'learn' : 'battle') + '" data-id="' + (nexts.length ? nexts[0].id : '') + '">모험 시작!</button>';
    h += '<div class="muted center">오늘 공부 시간 ' + mins + '분 / 권장 ' + S.settings.dailyMinutes + '분' + (mins >= S.settings.dailyMinutes ? ' · 오늘 목표 달성!' : '') + '</div></aside></main>';
    app.innerHTML = h;
  }
  function openRegion(id) {
    var r = C.region(id);
    if (!regionOpen(r)) { toast(C.region(r.requires).name + '을(를) 모두 깨면 열려요!'); return; }
    var h = '<div style="display:flex;gap:14px;align-items:center">' + V.monster(r.monster, 70) + '<div><h2>' + r.name + '</h2><div class="muted">계단을 하나씩 깨 보자</div></div></div><div class="steplist">';
    r.steps.forEach(function (s, i) {
      var p = sp(s.id), open = stepOpen(s);
      var cls = p.done ? 'done' : open ? 'cur' : '';
      h += '<button class="stepitem ' + cls + '" data-close data-act="learn" data-id="' + s.id + '"' + (open ? '' : ' disabled') + '><div class="no">' + (p.done ? '✓' : i + 1) + '</div><div><div class="ti">' + s.title + '</div><div class="d">' + (p.done ? '완료 · 다시 연습할 수 있어요' : open ? (p.stage ? C.stageNames(s)[p.stage] + ' 단계 진행 중' : s.goal) : '앞 계단을 깨면 열려요') + '</div></div></button>';
    });
    h += '</div><div class="row-btns"><button class="btn" data-close>닫기</button></div>';
    modal(h);
  }

  /* ---------- 오늘의 명언 (접속할 때마다 하나씩) ---------- */
  var QUOTES = [
    ['천 리 길도 한 걸음부터.', '속담', '큰일도 작은 한 걸음에서 시작해요.'],
    ['티끌 모아 태산.', '속담', '별 하나하나가 모여 요청권이 되는 것처럼!'],
    ['시작이 반이다.', '속담', '시작만 해도 벌써 절반은 한 거예요.'],
    ['낙숫물이 댓돌을 뚫는다.', '속담', '작은 물방울도 계속 떨어지면 돌에 구멍을 내요. 꾸준함의 힘!'],
    ['구슬이 서 말이라도 꿰어야 보배.', '속담', '아는 것도 직접 해 봐야 내 것이 돼요.'],
    ['콩 심은 데 콩 나고 팥 심은 데 팥 난다.', '속담', '노력한 만큼 열매를 거둬요.'],
    ['실패는 성공의 어머니.', '속담', '틀려도 괜찮아요. 틀리면서 배우니까요.'],
    ['백지장도 맞들면 낫다.', '속담', '쉬운 일도 함께하면 더 쉬워요.'],
    ['가는 말이 고와야 오는 말이 곱다.', '속담', '내가 고운 말을 하면 친구도 고운 말을 해요.'],
    ['배우고 때때로 익히면 또한 기쁘지 아니한가.', '공자', '배운 것을 다시 연습하면 즐거워요. 복습 몬스터처럼!'],
    ['아는 것을 안다고 하고, 모르는 것을 모른다고 하는 것이 참으로 아는 것이다.', '공자', '모르는 걸 솔직하게 말하는 것도 실력이에요.'],
    ['세 사람이 길을 가면 그중에 반드시 나의 스승이 있다.', '공자', '누구에게서나 배울 점이 있어요.'],
    ['신에게는 아직 열두 척의 배가 있습니다.', '이순신 장군', '어려울 때도 포기하지 않는 마음!'],
    ['상상력은 지식보다 중요하다.', '알베르트 아인슈타인', '궁금해하고 상상하는 것이 공부의 시작이에요.'],
    ['아는 것이 힘이다.', '프랜시스 베이컨', '배울수록 할 수 있는 일이 많아져요.'],
    ['Practice makes perfect.', '영어 속담', '연습하면 완벽해진다! 타자 연습실에서 확인해 봐요.'],
    ['하늘은 스스로 돕는 자를 돕는다.', '서양 속담', '스스로 노력하는 사람에게 좋은 일이 생겨요.'],
    ['오늘 할 일을 내일로 미루지 말자.', '서양 속담', '오늘의 시간표를 오늘 끝내 볼까요?']
  ];
  var todayQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  function quoteHTML() {
    var q = todayQuote;
    return '<section class="quote" aria-label="오늘의 명언"><span class="qmark">“</span><div><div class="qt">' + V.esc(q[0]) + ' <span class="qw">- ' + V.esc(q[1]) + '</span></div><div class="qm">' + V.esc(q[2]) + '</div></div></section>';
  }

  /* ---------- 학교 첫 화면 ---------- */
  function weekDays(base) {
    var p = base.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]), dow = (d.getDay() + 6) % 7, out = [];
    for (var i = 0; i < 7; i++) out.push(addDays(base, i - dow));
    return out;
  }
  function stampsHTML(ds, size) {
    var r = S.daily[ds], h = '';
    C.SUBJECTS.forEach(function (sb) { if (subSec(r, sb.id) >= 30) h += '<i class="stamp" style="background:' + sb.color + ';width:' + size + 'px;height:' + size + 'px" title="' + sb.name + '"></i>'; });
    return h;
  }
  function isOpen(sb) { return !!(sb.custom || sb.regions.length); }
  function timetable() {
    var t = today(), d = day(), idx = daysBetween('2026-01-01', t);
    var langs = ['kor', 'eng'], lang = langs[idx % 2];
    if (!isOpen(C.subject(lang)) && isOpen(C.subject(langs[(idx + 1) % 2]))) lang = langs[(idx + 1) % 2];
    var items = [{ sid: 'math', min: 10 }, { sid: lang, min: 10 }, { sid: 'type', min: 5 }];
    return items.map(function (it) {
      var sb = C.subject(it.sid);
      return { sid: it.sid, sb: sb, min: it.min, ready: isOpen(sb), done: subSec(d, it.sid) >= it.min * 60, mins: Math.floor(subSec(d, it.sid) / 60) };
    });
  }
  function buildingSVG(sb) {
    return '<svg viewBox="0 0 200 70" width="100%" height="70" aria-hidden="true" preserveAspectRatio="none"><path d="M10 70 L100 8 L190 70Z" fill="' + sb.color + '"/><rect x="90" y="26" width="20" height="20" rx="10" fill="#fff" opacity=".85"/></svg>';
  }
  function renderHome() {
    screen = 'home'; cur = null;
    var h = topHTML() + '<div class="quotewrap">' + quoteHTML() + '</div><main class="screen home">';
    h += '<section class="school" aria-label="몬스터 학교">';
    var last = S.last && S.last.id && C.step(S.last.id);
    if (S.last && S.last.kind === 'typing') {
      h += '<button class="resume" data-act="resume">' + V.monster('guide', 54) + '<div style="flex:1"><div class="k">이어하기</div><div class="ti">지난번: 타자 연습실</div><div class="d">손가락 훈련을 계속해요</div></div><span class="go">계속하기</span></button>';
    } else if (last && stepOpen(last)) {
      var lp = sp(last.id), lr = C.region(last.region);
      h += '<button class="resume" data-act="resume">' + V.monster(lr.monster, 54) + '<div style="flex:1"><div class="k">이어하기</div><div class="ti">지난번: ' + lr.name + ' · ' + last.title + '</div><div class="d">' + (lp.done ? '다시 연습' : C.stageNames(last)[lp.stage] + ' 단계부터') + '</div></div><span class="go">계속하기</span></button>';
    }
    h += '<h2 style="font-size:28px;margin:6px 0 14px">몬스터 학교</h2><div class="buildings">';
    C.SUBJECTS.forEach(function (sb) {
      var steps = C.ALL.filter(function (x) { return x.subject === sb.id; });
      var dn = steps.filter(function (x) { return S.steps[x.id] && S.steps[x.id].done; }).length;
      var ready = isOpen(sb);
      var prog = sb.custom ? '자리 익히기 ' + T.doneCount() + ' / ' + T.totalLessons() : '깬 계단 ' + dn + ' / ' + steps.length;
      h += '<button class="building' + (ready ? '' : ' soon') + '" data-act="building" data-id="' + sb.id + '" style="--c:' + sb.color + ';--soft:' + sb.soft + '">' + buildingSVG(sb) +
        '<div class="body">' + V.monster(sb.monster, 64) + '<div class="nm">' + sb.name + '</div><div class="st">' + (ready ? prog : '공사 중 · 곧 열려요') + '</div></div></button>';
    });
    h += '</div></section><aside class="aside"><h2>오늘의 시간표</h2>';
    var tt = timetable(), mins = Math.floor(day().seconds / 60);
    tt.forEach(function (it, i) {
      h += '<button class="task tt' + (it.done ? ' done' : '') + (it.ready ? '' : ' opt') + '" data-act="building" data-id="' + it.sid + '" style="--c:' + it.sb.color + '"><div class="k" style="color:' + it.sb.color + '">' + (i + 1) + '교시 · ' + it.min + '분</div><div class="ti">' + it.sb.name + (it.done ? ' <span class="okmark">완료!</span>' : '') + '</div><div class="d">' + (it.ready ? '오늘 ' + it.mins + '분 했어요' : '곧 열려요') + '</div></button>';
    });
    var due = dueReview().length;
    h += '<button class="task" data-act="battle"><div class="k" style="color:var(--purple-dark)">복습 몬스터</div><div class="ti">' + (doneSteps().length === 0 ? '계단을 하나 깨면 나타나요' : due ? '몬스터 ' + due + '마리 출몰!' : '오늘 복습은 끝! 더 싸워도 돼') + '</div></button>';
    var wk = weekDays(today()), wn = ['월', '화', '수', '목', '금', '토', '일'];
    h += '<button class="task week" data-act="calendar"><div class="k" style="color:var(--ink2)">이번 주 공부 도장</div><div class="weekrow">' + wk.map(function (ds, i) {
      return '<div class="wd' + (ds === today() ? ' today' : '') + '"><span>' + wn[i] + '</span><div class="stamps">' + stampsHTML(ds, 10) + '</div></div>';
    }).join('') + '</div></button>';
    h += '<div class="muted center">오늘 공부 시간 ' + mins + '분 / 권장 ' + S.settings.dailyMinutes + '분' + (mins >= S.settings.dailyMinutes ? ' · 오늘 목표 달성!' : '') + '</div></aside></main>';
    app.innerHTML = h;
  }

  /* ---------- 내 공부 달력 ---------- */
  function renderCalendar(ym) {
    screen = 'calendar'; cur = null;
    var t = today(); ym = ym || t.slice(0, 7);
    var y = +ym.slice(0, 4), m = +ym.slice(5, 7);
    var first = new Date(y, m - 1, 1), daysIn = new Date(y, m, 0).getDate(), lead = first.getDay();
    var prev = dstr(new Date(y, m - 2, 1)).slice(0, 7), next = dstr(new Date(y, m, 1)).slice(0, 7);
    var studied = 0, totalSec = 0, subTot = {}, stars = 0;
    for (var dd = 1; dd <= daysIn; dd++) {
      var ds = ym + '-' + pad(dd), r = S.daily[ds]; if (!r) continue;
      var any = false;
      C.SUBJECTS.forEach(function (sb) { var v = subSec(r, sb.id); if (v) { subTot[sb.id] = (subTot[sb.id] || 0) + v; any = any || v >= 30; } });
      if (any) studied++; totalSec += r.seconds || 0; stars += r.stars || 0;
    }
    var top = Object.keys(subTot).sort(function (a, b) { return subTot[b] - subTot[a]; })[0];
    var h = topHTML() + '<main class="screen"><div class="learnhead"><div><div class="crumb" style="color:var(--purple-dark)">내 공부 달력</div><h1>' + y + '년 ' + m + '월</h1></div><div class="row-btns" style="margin:0"><button class="btn" data-act="calnav" data-id="' + prev + '">지난달</button>' + (next <= t.slice(0, 7) ? '<button class="btn" data-act="calnav" data-id="' + next + '">다음 달</button>' : '') + '<button class="btn dark" data-act="home">학교로</button></div></div>';
    h += '<div class="statgrid" style="margin:16px 0"><div class="stat"><div class="muted">공부한 날</div><div class="v">' + studied + '일</div></div><div class="stat"><div class="muted">공부한 시간</div><div class="v">' + Math.round(totalSec / 60) + '분</div></div><div class="stat"><div class="muted">모은 별</div><div class="v">' + stars + '개</div></div><div class="stat"><div class="muted">가장 많이 한 과목</div><div class="v" style="font-size:24px">' + (top ? C.subject(top).name : '-') + '</div></div></div>';
    h += '<div class="legend">' + C.SUBJECTS.map(function (sb) { return '<span><i class="stamp" style="background:' + sb.color + '"></i>' + sb.name + '</span>'; }).join('') + '</div>';
    h += '<div class="cal"><div class="cal-h">일</div><div class="cal-h">월</div><div class="cal-h">화</div><div class="cal-h">수</div><div class="cal-h">목</div><div class="cal-h">금</div><div class="cal-h">토</div>';
    for (var i = 0; i < lead; i++) h += '<div class="cal-c empty"></div>';
    for (dd = 1; dd <= daysIn; dd++) {
      var dsx = ym + '-' + pad(dd), rr = S.daily[dsx], st = stampsHTML(dsx, 16), fut = dsx > t;
      h += '<button class="cal-c' + (dsx === t ? ' today' : '') + (st ? ' has' : '') + '" data-act="calday" data-id="' + dsx + '"' + (fut ? ' disabled' : '') + '><span class="dn">' + dd + '</span><div class="stamps">' + st + '</div>' + (rr && rr.stars ? '<span class="sc">별 ' + rr.stars + '</span>' : '') + '</button>';
    }
    h += '</div>';
    if (studied >= daysIn) h += '<div class="panel center" style="margin-top:16px">' + V.monster('guide', 80) + '<h2>한 달 꽉 채우기 배지!</h2><p>' + m + '월 하루도 빠짐없이 공부했어. 정말 대단해!</p></div>';
    h += '<p class="muted">날짜를 누르면 그날 무엇을 했는지 볼 수 있어요. 30초 넘게 공부한 과목에 도장이 찍혀요.</p></main>';
    app.innerHTML = h;
  }
  function showDay(ds) {
    var r = S.daily[ds], p = ds.split('-');
    var h = '<h2>' + (+p[1]) + '월 ' + (+p[2]) + '일</h2>';
    if (!r || !r.seconds && !r.total) { h += '<p>이날은 공부 기록이 없어요.</p>'; }
    else {
      h += '<div class="statgrid" style="margin:10px 0"><div class="stat"><div class="muted">공부 시간</div><div class="v">' + Math.round((r.seconds || 0) / 60) + '분</div></div><div class="stat"><div class="muted">받은 별</div><div class="v">' + (r.stars || 0) + '개</div></div><div class="stat"><div class="muted">푼 문제</div><div class="v">' + (r.total || 0) + '개</div></div></div>';
      C.SUBJECTS.forEach(function (sb) { var v = subSec(r, sb.id); if (v >= 30) h += '<div class="ticketrow"><i class="stamp" style="background:' + sb.color + '"></i><div class="info"><b>' + sb.name + '</b></div><span>' + Math.round(v / 60) + '분</span></div>'; });
      if (r.cleared && r.cleared.length) h += '<p style="margin-top:14px"><b>깬 계단</b><br>' + r.cleared.map(function (id) { var st = C.step(id); return st ? st.title : id; }).join('<br>') + '</p>';
      if (r.battles) h += '<p><b>물리친 복습 몬스터</b> ' + r.battles + '번</p>';
    }
    h += '<div class="row-btns"><button class="btn primary" data-close data-focus>닫기</button></div>';
    modal(h);
  }

  /* ---------- 문제 화면 공통 ---------- */
  function fracInput(fr) {
    var top = '<input class="num sm" inputmode="numeric" maxlength="3" aria-label="분자 (위 숫자)" data-ans="' + fr[0] + '">';
    var bot = fr.fixD ? '<span>' + fr[1] + '</span>' : '<input class="num sm" inputmode="numeric" maxlength="3" aria-label="분모 (아래 숫자)" data-ans="' + fr[1] + '">';
    return '<span class="frac">' + top + '<span class="bar"></span>' + bot + '</span>';
  }
  function linesHTML(lines) {
    return lines.map(function (line) {
      return '<div class="eqline">' + line.map(function (p) {
        if (typeof p === 'string') return '<span>' + p + '</span>';
        if (p.fr) { var fr = p.fr.slice(); fr.fixD = p.fixD; return fracInput(fr); }
        return '<input class="num' + (p.sm ? ' sm' : '') + '" inputmode="numeric" maxlength="4" aria-label="답" data-ans="' + p.a + '">';
      }).join('') + '</div>';
    }).join('');
  }
  function answerText(q) {
    if (q.kind !== 'input') return '';
    return q.lines.map(function (line) {
      return line.map(function (p) { if (typeof p === 'string') return p; if (p.fr) return V.frac(p.fr[0], p.fr[1]); return '<b>' + p.a + '</b>'; }).join('');
    }).join('<br>');
  }
  // 소리로 들려주기 (브라우저 음성 기능, 인터넷 연결 없이도 동작)
  function say(text, lang) {
    try {
      if (!window.speechSynthesis) return false;
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text); u.lang = lang === 'en' ? 'en-US' : 'ko-KR'; u.rate = lang === 'en' ? 0.8 : 0.9;
      var vs = speechSynthesis.getVoices().filter(function (v) { return v.lang && v.lang.replace('_', '-').indexOf(u.lang.slice(0, 2)) === 0; });
      if (vs.length) u.voice = vs.filter(function (v) { return v.lang.replace('_', '-') === u.lang; })[0] || vs[0];
      speechSynthesis.speak(u); return true;
    } catch (e) { return false; }
  }
  function listenHTML(q) {
    if (!q.speak) return '';
    return '<div class="listen"><button class="btn listenb" id="listen">' + V.ICON.sound + ' 듣기</button>' + (q.slow ? '<button class="btn" id="listen2">천천히</button>' : '') + (q.hint ? '<button class="btn" id="hintb">소리가 안 나요</button><span class="hint" id="hintt" hidden>' + q.hint + '</span>' : '') + '</div>';
  }
  function bindListen(box, q) {
    if (!q.speak) return;
    var lang = q.lang || 'ko';
    box.querySelector('#listen').onclick = function () { if (!say(q.speak, lang)) { var h = box.querySelector('#hintt'); if (h) h.hidden = false; } };
    var l2 = box.querySelector('#listen2'); if (l2) l2.onclick = function () { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(q.speak); u.lang = lang === 'en' ? 'en-US' : 'ko-KR'; u.rate = 0.55; speechSynthesis.speak(u); } catch (e) {} };
    var hb = box.querySelector('#hintb'); if (hb) hb.onclick = function () { box.querySelector('#hintt').hidden = false; };
    if (q.autoSpeak !== false) setTimeout(function () { say(q.speak, lang); }, 300);
  }
  // q를 box 안에 그리고, 답하면 done(correct, fast) 호출
  function renderQ(box, q, done) {
    var shown = Date.now(), answered = false;
    function finish(ok, minMs) {
      if (answered) return; answered = true;
      var fast = ok && (Date.now() - shown) < (minMs || 0);
      done(ok, fast);
    }
    var h = '';
    if (q.claim) h += '<div class="monster-say">' + V.monster(q.monster || 'eye', 70) + '<div class="bubble">몬스터가 말했어.<br><b>' + q.claim + '</b></div></div>';
    if (q.kind === 'groups') {
      h += '<div class="qprompt">' + (q.n === 1 ? '사탕을 1개씩 담은 접시를 ' + q.k + '개 만들어 봐.' : '사탕 ' + q.n + '개씩 담은 접시를 ' + q.k + '개 만들어 봐. 뛰어 세기로 세어 보자!') + '</div>' +
        '<div class="qvisual" id="gv"></div><div class="center" style="font-size:22px;font-weight:700" id="gcount"></div>' +
        '<div class="qactions"><button class="btn" id="gminus">접시 빼기</button><button class="btn dark" id="gplus">+ ' + q.n + '개 접시 추가</button></div>' +
        '<div class="qanswer hidden" id="gans"><span>' + q.n + ' × ' + q.k + ' = </span><input class="num" inputmode="numeric" aria-label="답"></div>' +
        '<div class="qactions"><button class="btn primary" id="check">확인</button></div>';
      box.innerHTML = h;
      var k = 0;
      function draw() {
        box.querySelector('#gv').innerHTML = k ? V.groups(q.n, k) : '<div class="muted">아직 접시가 없어요</div>';
        var seq = []; for (var i = 1; i <= k; i++) seq.push(q.n * i);
        box.querySelector('#gcount').textContent = k ? '접시 ' + k + '개: ' + seq.join(', ') : '';
        box.querySelector('#gans').classList.toggle('hidden', k !== q.k);
        if (k === q.k) box.querySelector('#gans input').focus();
      }
      box.querySelector('#gplus').onclick = function () { if (k < 12) { k++; draw(); } };
      box.querySelector('#gminus').onclick = function () { if (k > 0) { k--; draw(); } };
      draw();
      box.querySelector('#check').onclick = function () {
        if (k !== q.k) { toast(q.k + '접시를 만들어야 해! 지금은 ' + k + '접시야.'); return; }
        var inp = box.querySelector('#gans input'); if (inp.value === '') { inp.focus(); return; }
        var ok = +inp.value === q.n * q.k; inp.classList.add(ok ? 'ok' : 'bad'); q._ans = q.n + ' × ' + q.k + ' = <b>' + q.n * q.k + '</b>'; finish(ok);
      };
      bindEnter(box, function () { box.querySelector('#check').click(); });
      return;
    }
    if (q.kind === 'split') {
      h += '<div class="qprompt">사탕이 ' + q.n + '개씩 ' + q.k + '줄 있어. 사탕 사이를 눌러서 두 덩어리로 나눠 봐!' + (q.a ? ' <span class="muted">(힌트: ' + q.a + '개와 ' + (q.n - q.a) + '개로 나누면 쉬워)</span>' : '') + '</div>';
      var cols = '';
      for (var c = 0; c < q.n; c++) {
        cols += '<div class="splitcol">'; for (var r = 0; r < q.k; r++) cols += '<div class="dot" data-c="' + c + '"></div>'; cols += '</div>';
        if (c < q.n - 1) cols += '<button class="gap" data-gap="' + (c + 1) + '" aria-label="' + (c + 1) + '번째 열 뒤에서 나누기"></button>';
      }
      h += '<div class="qvisual"><div class="splitgrid">' + cols + '</div></div><div class="qanswer hidden" id="sans"></div><div class="qactions"><button class="btn primary" id="check" disabled>확인</button></div>';
      box.innerHTML = h;
      var a = 0;
      box.querySelectorAll('.gap').forEach(function (g) {
        g.onclick = function () {
          if (answered) return;
          a = +g.getAttribute('data-gap');
          box.querySelectorAll('.gap').forEach(function (x) { x.classList.toggle('on', x === g); });
          box.querySelectorAll('.splitgrid .dot').forEach(function (d) { d.classList.toggle('b', +d.getAttribute('data-c') >= a); });
          var b = q.n - a, sa = box.querySelector('#sans');
          sa.innerHTML = linesHTML([[a + ' × ' + q.k + ' = ', { a: a * q.k }], [b + ' × ' + q.k + ' = ', { a: b * q.k }], [q.n + ' × ' + q.k + ' = ', { a: q.n * q.k }]]);
          sa.classList.remove('hidden'); box.querySelector('#check').disabled = false; sa.querySelector('input').focus();
        };
      });
      box.querySelector('#check').onclick = function () {
        var ok = checkInputs(box.querySelector('#sans')); if (ok === null) return;
        q._ans = (a) + ' × ' + q.k + ' = ' + a * q.k + ', ' + (q.n - a) + ' × ' + q.k + ' = ' + (q.n - a) * q.k + ', 합치면 <b>' + q.n * q.k + '</b>'; finish(ok);
      };
      bindEnter(box, function () { if (!box.querySelector('#check').disabled) box.querySelector('#check').click(); });
      return;
    }
    if (q.kind === 'shade') {
      h += '<div class="qprompt">' + V.frac(q.n, q.d, true) + ' 만큼 색칠해 봐! <span class="muted">(조각을 누르면 색칠돼요)</span></div><div class="qvisual" id="sv"></div><div class="center" id="scount" style="font-size:20px;font-weight:700"></div><div class="qactions"><button class="btn primary" id="check">확인</button></div>';
      box.innerHTML = h;
      var set = [];
      function drawS() {
        box.querySelector('#sv').innerHTML = q.shape === 'pizza' ? V.pizza(q.d, set, true, 260) : V.bar(q.d, set, true, 560);
        box.querySelector('#scount').innerHTML = q.d + '조각 중 ' + set.length + '조각 색칠';
        box.querySelectorAll('#sv [data-i]').forEach(function (el) {
          el.addEventListener('click', function () { if (answered) return; var i = +el.getAttribute('data-i'), at = set.indexOf(i); if (at >= 0) set.splice(at, 1); else set.push(i); drawS(); });
        });
      }
      drawS();
      box.querySelector('#check').onclick = function () { q._ans = q.d + '조각 중 <b>' + q.n + '조각</b>을 색칠하면 ' + V.frac(q.n, q.d, true); q.after = '정답! ' + V.frac(q.n, q.d, true); finish(set.length === q.n); };
      return;
    }
    if (q.kind === 'line') {
      h += '<div class="qprompt">' + q.prompt + ' <span class="muted">(수직선을 눌러요)</span></div><div class="qvisual" style="flex-direction:column">';
      if (q.ref) h += V.numberLine(q.ref.d, { marker: q.ref.n, labels: true, readings: q.reading, color: '#5B3FD9' });
      h += '<div id="lv" style="width:100%;display:flex;justify-content:center"></div></div><div class="qactions"><button class="btn primary" id="check" disabled>확인</button></div>';
      box.innerHTML = h;
      var pickI = null;
      function drawL() {
        box.querySelector('#lv').innerHTML = V.numberLine(q.d, { marker: pickI, clickable: true, labels: false, barN: q.bar ? q.n : null });
        box.querySelectorAll('#lv [data-i]').forEach(function (el) {
          el.addEventListener('click', function () { if (answered) return; pickI = +el.getAttribute('data-i'); box.querySelector('#check').disabled = false; drawL(); });
        });
      }
      drawL();
      box.querySelector('#check').onclick = function () {
        q._ans = '0과 1 사이를 ' + q.d + '칸으로 나눈 것 중 <b>' + q.n + '번째 눈금</b>이 ' + V.frac(q.n, q.d, true) + ' 이에요.';
        q.after = '정답! ' + V.frac(q.n, q.d, true); finish(pickI === q.n);
      };
      return;
    }
    if (q.kind === 'share') {
      h += '<div class="qprompt">사탕 ' + q.total + '개를 ' + q.g + '접시에 똑같이 나눠 줘. 한 개씩 차례로 나눠 주자!</div><div class="qvisual" style="flex-direction:column"><div class="pile" id="pile"></div><div class="plates" id="pl"></div></div>' +
        '<div class="qactions"><button class="btn dark" id="one">한 개씩 나눠 주기</button><button class="btn" id="round">한 바퀴 나눠 주기</button></div><div class="qanswer hidden" id="shans"><span>' + q.total + ' ÷ ' + q.g + ' = </span><input class="num" inputmode="numeric" aria-label="답"></div><div class="qactions"><button class="btn primary" id="check">확인</button></div>';
      box.innerHTML = h;
      var plates = []; for (var i = 0; i < q.g; i++) plates.push(0); var left = q.total, turn = 0;
      function drawSh() {
        var p = ''; for (var i = 0; i < left; i++) p += '<div class="dot"></div>';
        box.querySelector('#pile').innerHTML = p || '<span class="muted">다 나눠 줬어!</span>';
        box.querySelector('#pl').innerHTML = plates.map(function (n) { var d = ''; for (var i = 0; i < n; i++) d += '<div class="dot"></div>'; return '<div class="plate">' + d + '</div>'; }).join('');
        if (left === 0) { box.querySelector('#shans').classList.remove('hidden'); box.querySelector('#shans input').focus(); }
      }
      function give() { if (left > 0) { plates[turn % q.g]++; turn++; left--; } }
      box.querySelector('#one').onclick = function () { give(); drawSh(); };
      box.querySelector('#round').onclick = function () { for (var i = 0; i < q.g; i++) give(); drawSh(); };
      drawSh();
      box.querySelector('#check').onclick = function () {
        if (left > 0) { toast('사탕을 먼저 다 나눠 줘!'); return; }
        var inp = box.querySelector('#shans input'); if (inp.value === '') { inp.focus(); return; }
        var ok = +inp.value === q.total / q.g; inp.classList.add(ok ? 'ok' : 'bad'); q._ans = '한 접시에 <b>' + q.total / q.g + '개</b>씩이에요.'; finish(ok);
      };
      bindEnter(box, function () { box.querySelector('#check').click(); });
      return;
    }
    if (q.kind === 'blocks') {
      h += '<div class="qprompt">' + q.prompt + ' <span class="jua" style="font-size:34px;color:var(--purple-dark)">' + (q.start ? '' : q.target) + '</span></div><div class="qvisual" id="bv"></div>' +
        '<div class="qvisual"><div class="blockctl"></div></div><div class="center" id="bnum" style="font-size:22px;font-weight:700"></div><div class="qactions"><button class="btn primary" id="check">확인</button></div>';
      box.innerHTML = h;
      var val = [Math.floor(q.start / 100), Math.floor(q.start / 10) % 10, q.start % 10], names = ['백 모형 (100)', '십 모형 (10)', '일 모형 (1)'];
      function drawB() {
        box.querySelector('#bv').innerHTML = V.blocks(val[0] * 100 + val[1] * 10 + val[2]);
        box.querySelector('#bnum').textContent = '지금 만든 수: ' + (val[0] * 100 + val[1] * 10 + val[2]);
      }
      box.querySelector('.blockctl').innerHTML = names.map(function (n, i) { return '<div class="col">' + n + '<b id="bc' + i + '"></b><button data-b="' + i + '" data-d="-1" aria-label="' + n + ' 빼기">−</button><button data-b="' + i + '" data-d="1" aria-label="' + n + ' 더하기">+</button></div>'; }).join('');
      function counts() { for (var i = 0; i < 3; i++) box.querySelector('#bc' + i).textContent = val[i] + '개'; }
      box.querySelectorAll('[data-b]').forEach(function (b) { b.onclick = function () { if (answered) return; var i = +b.getAttribute('data-b'); val[i] = Math.max(0, Math.min(9, val[i] + +b.getAttribute('data-d'))); counts(); drawB(); }; });
      counts(); drawB();
      box.querySelector('#check').onclick = function () { var t = q.target; q._ans = '백 모형 ' + Math.floor(t / 100) + '개, 십 모형 ' + Math.floor(t / 10) % 10 + '개, 일 모형 ' + t % 10 + '개 = <b>' + t + '</b>'; finish(val[0] * 100 + val[1] * 10 + val[2] === t); };
      return;
    }
    if (q.kind === 'text') {
      h += '<div class="qprompt">' + q.prompt + '</div>' + listenHTML(q) + (q.visual ? '<div class="qvisual">' + q.visual + '</div>' : '') +
        '<div class="qanswer" style="flex-direction:column"><div class="eqline">' + (q.before ? '<span>' + q.before + '</span>' : '') + '<input class="txt" id="tans" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="답" lang="' + (q.lang || 'ko') + '">' + (q.after2 ? '<span>' + q.after2 + '</span>' : '') + '</div>' +
        '<div class="muted" style="font-size:14px">' + (q.lang === 'en' ? '영어로 써요. 한글이 나오면 키보드의 한/영 키를 눌러요.' : '한글로 써요. 글자가 영어로 나오면 키보드의 한/영 키를 눌러요.') + '</div>' + '</div><div class="qactions"><button class="btn primary" id="check">확인</button></div>';
      box.innerHTML = h; bindListen(box, q);
      var ti = box.querySelector('#tans'); ti.focus();
      var norm = function (x) { return x.replace(/\s+/g, ' ').trim().replace(/[.!?]$/, '').toLowerCase(); };
      box.querySelector('#check').onclick = function () {
        if (answered) return;
        var v = ti.value; if (!v.trim()) { ti.focus(); return; }
        var exact = function (x) { return x.replace(/\s+/g, ' ').trim(); };
        var acc = [q.answer].concat(q.accept || []), ok = acc.some(function (a) { return q.exact ? exact(a) === exact(v) : norm(a) === norm(v); });
        ti.classList.add(ok ? 'ok' : 'bad'); ti.disabled = true;
        q._ans = '정답: <b>' + V.esc(q.answer) + '</b>'; finish(ok, 1200);
      };
      ti.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); box.querySelector('#check').click(); } });
      return;
    }
    if (q.kind === 'spacing') {
      // 띄어 쓸 곳을 눌러서 띄어쓰기 만들기
      var chars = q.text.replace(/ /g, '').split(''), gaps = [];
      h += '<div class="qprompt">' + q.prompt + '</div><div class="spacing" id="spc">' + chars.map(function (c, i) {
        return '<span class="sy">' + V.esc(c) + '</span>' + (i < chars.length - 1 ? '<button class="gapb" data-g="' + i + '" aria-label="' + (i + 1) + '번째 글자 뒤 띄우기"></button>' : '');
      }).join('') + '</div><div class="muted center">글자 사이를 누르면 띄어져요. 다시 누르면 붙어요.</div><div class="qactions"><button class="btn primary" id="check">확인</button></div>';
      box.innerHTML = h;
      box.querySelectorAll('.gapb').forEach(function (g) { g.onclick = function () { if (!answered) g.classList.toggle('on'); }; });
      box.querySelector('#check').onclick = function () {
        if (answered) return;
        var out = '';
        chars.forEach(function (c, i) { out += c; var g = box.querySelector('.gapb[data-g="' + i + '"]'); if (g && g.classList.contains('on')) out += ' '; });
        var ok = out === q.text;
        box.querySelectorAll('.gapb').forEach(function (g) { g.disabled = true; });
        box.querySelector('#spc').classList.add(ok ? 'ok' : 'bad');
        q._ans = '바르게 띄어 쓰면: <b>' + V.esc(q.text) + '</b>'; finish(ok, 1500);
      };
      return;
    }
    if (q.kind === 'order') {
      // 낱말 카드를 차례대로 눌러 문장 만들기
      var pool = C.shuffle(q.words.map(function (w, i) { return i; }));
      if (pool.join() === q.words.map(function (w, i) { return i; }).join() && q.words.length > 1) pool.reverse();
      var picked = [];
      h += '<div class="qprompt">' + q.prompt + '</div>' + listenHTML(q) + (q.visual ? '<div class="qvisual">' + q.visual + '</div>' : '') + '<div class="tiles ans" id="tans"></div><div class="tiles" id="tpool"></div><div class="qactions"><button class="btn" id="treset">다시 놓기</button><button class="btn primary" id="check">확인</button></div>';
      box.innerHTML = h; bindListen(box, q);
      var draw = function () {
        box.querySelector('#tans').innerHTML = picked.length ? picked.map(function (i, k) { return '<button class="tile" data-k="' + k + '">' + V.esc(q.words[i]) + '</button>'; }).join('') : '<span class="muted">아래 카드를 차례대로 눌러 봐</span>';
        box.querySelector('#tpool').innerHTML = pool.map(function (i) { return picked.indexOf(i) >= 0 ? '<span class="tile ghost">' + V.esc(q.words[i]) + '</span>' : '<button class="tile" data-i="' + i + '">' + V.esc(q.words[i]) + '</button>'; }).join('');
      };
      draw();
      box.addEventListener('click', function (e) {
        if (answered) return;
        var t = e.target.closest('.tile'); if (!t) return;
        if (t.hasAttribute('data-i')) picked.push(+t.getAttribute('data-i'));
        else if (t.hasAttribute('data-k')) picked.splice(+t.getAttribute('data-k'), 1);
        else return;
        draw();
      });
      box.querySelector('#treset').onclick = function () { if (!answered) { picked = []; draw(); } };
      box.querySelector('#check').onclick = function () {
        if (answered) return;
        if (picked.length < q.words.length) { toast('카드를 모두 놓아 봐!'); return; }
        var made = picked.map(function (i) { return q.words[i]; }).join(q.join === undefined ? ' ' : q.join);
        var target = q.words.join(q.join === undefined ? ' ' : q.join);
        var ok = made === target || (q.alt || []).indexOf(made) >= 0;
        box.querySelector('#tans').classList.add(ok ? 'ok' : 'bad');
        q._ans = '정답: <b>' + V.esc(target) + '</b>'; finish(ok, 1500);
      };
      return;
    }
    if (q.kind === 'mcq') {
      h += '<div class="qprompt">' + q.prompt + '</div>' + listenHTML(q) + (q.visual ? '<div class="qvisual">' + q.visual + '</div>' : '') + '<div class="opts">' +
        q.options.map(function (o, i) { return '<button class="opt" data-o="' + i + '">' + o + '</button>'; }).join('') + '</div>';
      box.innerHTML = h; bindListen(box, q);
      box.querySelectorAll('.opt').forEach(function (b) {
        b.onclick = function () {
          if (answered) return;
          var i = +b.getAttribute('data-o'), ok = i === q.answer;
          b.classList.add(ok ? 'ok' : 'bad'); box.querySelectorAll('.opt')[q.answer].classList.add('ok');
          box.querySelectorAll('.opt').forEach(function (x) { x.disabled = true; });
          q._ans = '정답: ' + q.options[q.answer]; finish(ok, 1500);
        };
      });
      return;
    }
    // input
    h += '<div class="qprompt">' + q.prompt + '</div>' + (q.visual ? '<div class="qvisual">' + q.visual + '</div>' : '') + '<div class="qanswer" style="flex-direction:column">' + linesHTML(q.lines) + '</div><div class="qactions"><button class="btn primary" id="check">확인</button></div>';
    box.innerHTML = h;
    var first = box.querySelector('input.num'); if (first) first.focus();
    box.querySelector('#check').onclick = function () { var ok = checkInputs(box); if (ok === null) return; q._ans = answerText(q); finish(ok, 800); };
    bindEnter(box, function () { box.querySelector('#check').click(); });
  }
  function checkInputs(scope) {
    var ins = scope.querySelectorAll('input.num'), all = true;
    for (var i = 0; i < ins.length; i++) if (ins[i].value.trim() === '') { ins[i].focus(); return null; }
    ins.forEach(function (x) { var ok = x.value.trim() === x.getAttribute('data-ans'); x.classList.add(ok ? 'ok' : 'bad'); x.disabled = true; if (!ok) all = false; });
    return all;
  }
  // Enter: 빈 칸이 있으면 다음 칸으로, 다 채웠으면 확인
  function bindEnter(box, submit) {
    box.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || !e.target.matches('input.num')) return;
      e.preventDefault();
      var ins = Array.prototype.slice.call(box.querySelectorAll('input.num:not([disabled])')).filter(function (x) { return x.offsetParent !== null; });
      var i = ins.indexOf(e.target);
      for (var j = i + 1; j < ins.length; j++) if (ins[j].value === '') { ins[j].focus(); return; }
      for (j = 0; j < ins.length; j++) if (ins[j].value === '') { ins[j].focus(); return; }
      submit();
    });
  }
  function feedbackHTML(q, ok, fast, extra) {
    if (fast) return '<div class="feedback bad">' + V.monster('guide', 44) + '<div><b>너무 빨라!</b> 문제를 잘 읽고 천천히 생각해 봐. 이번 문제는 별이 없어.</div></div>';
    if (ok) return '<div class="feedback ok">' + V.monster('guide', 44) + '<div><b>' + C.pick(['정답!', '훌륭해!', '바로 그거야!', '멋져!']) + '</b> ' + (extra || '') + (q.after ? '<br>' + q.after : '') + '</div></div>';
    return '<div class="feedback bad">' + V.monster('guide', 44) + '<div><b>괜찮아, 다시 생각해 보자.</b><br>' + (q._ans ? q._ans + '<br>' : '') + (q.explain || '') + '</div></div>';
  }

  /* ---------- 계단 배우기 ---------- */
  function startLearn(id, mode) {
    var s = C.step(id); if (!s || !stepOpen(s)) return;
    var p = sp(id);
    cur = { type: 'learn', id: id, subject: s.subject, mode: mode || 'learn', practice: p.done && mode !== 'test', tests: 0, testOk: 0 };
    S.last = { id: id, at: today() }; save();
    if (cur.practice) cur.pstage = 0, cur.pprog = 0;
    screen = 'learn'; renderLearn();
  }
  function stageState() {
    var p = sp(cur.id);
    if (cur.practice) return { stage: cur.pstage, prog: cur.pprog };
    return { stage: p.stage, prog: p.prog };
  }
  function renderLearn() {
    var s = C.step(cur.id), r = C.region(s.region), st = stageState(), test = cur.mode === 'test';
    var h = topHTML() + '<main class="screen"><div class="learnhead"><div><div class="crumb">' + r.name + ' · 계단 ' + (r.steps.indexOf(s) + 1) + (cur.practice ? ' · 다시 연습' : '') + (test ? ' · 도전 시험' : '') + '</div><h1>' + s.title + '</h1><div class="goal">' + s.goal + '</div></div>' +
      '<div class="row-btns" style="margin:0">' + (!cur.practice && !test && st.stage === 0 && st.prog === 0 ? '<button class="btn" data-act="test">이미 알아요! 도전 시험</button>' : '') + '<button class="btn" data-act="map" data-id="' + s.subject + '">지도로 돌아가기</button><button class="btn dark" data-act="saveexit">저장하고 나가기</button></div></div>';
    if (!test) {
      h += '<div class="stages">' + C.stageNames(s).map(function (n, i) { var c = i < st.stage ? 'done' : i === st.stage ? 'cur' : ''; return '<div class="stage ' + c + '"><div class="n">' + (i < st.stage ? '✓' : i + 1) + '</div><div class="l">' + n + '</div></div>'; }).join('') + '</div>';
    } else h += '<div style="height:18px"></div>';
    h += '<section class="qcard" id="qbox" aria-live="polite"></section><div id="fb" style="margin-top:14px"></div>';
    var need = C.STAGE_NEED[st.stage];
    h += '<div class="progressbar"><div style="font-weight:700">' + (test ? '도전 시험' : '이 단계 통과까지') + '</div><div class="track"><div id="pfill" style="width:' + (test ? cur.tests / 6 * 100 : st.prog / need * 100) + '%"></div></div><div id="ptext">' + (test ? cur.tests + ' / 6 문제' : '정답 ' + st.prog + ' / ' + need) + ' · 시간 제한 없음</div></div></main>';
    app.innerHTML = h;
    nextLearnQ();
  }
  function nextLearnQ() {
    var s = C.step(cur.id), st = stageState(), q;
    if (cur.mode === 'test') q = cur.tests < 5 ? s.stages[2]({ prog: 99, need: 6 }) : s.stages[3]();
    else q = s.stages[st.stage]({ prog: st.prog, need: C.STAGE_NEED[st.stage] });
    cur.q = q;
    document.getElementById('fb').innerHTML = '';
    renderQ(document.getElementById('qbox'), q, onLearnAnswer);
  }
  function onLearnAnswer(ok, fast) {
    var q = cur.q, extra = '';
    record(ok);
    noteResult(q.key, ok && !fast);
    beep(ok && !fast);
    var s = C.step(cur.id), p = sp(cur.id), after = null;
    if (cur.mode === 'test') {
      if (!fast) { cur.tests++; if (ok) { cur.testOk++; extra = '별 +' + addStars(1); } }
      if (cur.tests >= 6) after = cur.testOk === 6 ? 'testpass' : 'testfail';
    } else if (!fast) {
      var need;
      if (cur.practice) {
        need = C.STAGE_NEED[cur.pstage];
        if (ok) { cur.pprog++; extra = '별 +' + addStars(1); if (cur.pprog >= need) { cur.pstage = (cur.pstage + 1) % 4; cur.pprog = 0; after = 'pstage'; } }
        else cur.pprog = Math.max(0, cur.pprog - 1);
      } else {
        need = C.STAGE_NEED[p.stage];
        if (ok) {
          p.prog++; extra = '별 +' + addStars(1);
          if (p.prog >= need) { p.stage++; p.prog = 0; addStars(3); after = p.stage >= 4 ? 'stepdone' : 'stage'; if (p.stage >= 4) { p.done = true; p.stage = 4; addStars(10); scheduleReview(cur.id); day().cleared.push(cur.id); } }
        } else p.prog = Math.max(0, p.prog - 1);
      }
    }
    save();
    if (!ok && !fast) { var box = document.getElementById('qbox'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
    var fb = document.getElementById('fb');
    fb.innerHTML = feedbackHTML(q, ok, fast, extra) + '<div class="qactions" style="margin-top:12px"><button class="btn primary" id="nextq">다음 문제</button></div>';
    var btn = document.getElementById('nextq'); btn.focus();
    // 진행 막대 갱신
    var st = stageState();
    if (cur.mode === 'test') { document.getElementById('pfill').style.width = (cur.tests / 6 * 100) + '%'; document.getElementById('ptext').textContent = cur.tests + ' / 6 문제 · 시간 제한 없음'; }
    else if (!after) { var nd = C.STAGE_NEED[st.stage]; document.getElementById('pfill').style.width = (st.prog / nd * 100) + '%'; document.getElementById('ptext').textContent = '정답 ' + st.prog + ' / ' + nd + ' · 시간 제한 없음'; }
    btn.onclick = function () {
      if (after === 'stage' || after === 'pstage') {
        var stn = after === 'stage' ? p.stage : cur.pstage;
        modal('<div class="center">' + V.monster('guide', 100) + '<h2>단계 통과!</h2><p style="font-size:18px">' + (after === 'stage' ? '별 +3 · ' : '') + '다음은 <b>' + C.stageNames(s)[stn] + '</b> 단계야.</p><div class="row-btns" style="justify-content:center"><button class="btn primary" data-close data-focus>계속하기</button></div></div>', function (m, close) { m.querySelector('[data-focus]').onclick = function () { close(); renderLearn(); }; });
      } else if (after === 'stepdone' || after === 'testpass') {
        if (after === 'testpass') { p.done = true; p.stage = 4; p.prog = 0; addStars(10); scheduleReview(cur.id); day().cleared.push(cur.id); save(); }
        var nx = nextSteps()[0];
        modal('<div class="center">' + V.monster(C.region(s.region).monster, 110) + '<h2>계단 클리어!</h2><p style="font-size:18px"><b>' + s.title + '</b>을(를) 깼어! 별 +10<br>이 계단은 며칠 뒤 복습 몬스터로 다시 나타날 거야.</p><div class="row-btns" style="justify-content:center">' +
          (nx ? '<button class="btn primary" data-close data-act="learn" data-id="' + nx.id + '" data-focus>다음 계단: ' + nx.title + '</button>' : '') + '<button class="btn" data-close data-act="map" data-id="' + s.subject + '">지도로</button></div></div>');
      } else if (after === 'testfail') {
        modal('<div class="center">' + V.monster('guide', 100) + '<h2>아깝다!</h2><p style="font-size:18px">6문제 중 ' + cur.testOk + '문제 맞혔어. 6문제를 다 맞히면 통과야.<br>만져보기부터 차근차근 해 보자. 원리를 알면 더 쉬워져!</p><div class="row-btns" style="justify-content:center"><button class="btn primary" data-close data-focus>차근차근 하기</button></div></div>', function (m, close) { m.querySelector('[data-focus]').onclick = function () { close(); startLearn(cur.id); }; });
      } else nextLearnQ();
    };
  }

  /* ---------- 복습 몬스터 배틀 ---------- */
  function startBattle() {
    var done = doneSteps();
    if (!done.length) { toast('먼저 계단을 하나 깨면 복습 몬스터가 나타나요!'); return; }
    var due = dueReview().sort(function (a, b) { return a.due < b.due ? -1 : 1; }).slice(0, 5);
    var items = due.map(function (r) { return { step: r.step, item: r, note: daysBetween(r.learned || r.due, today()) + '일 전에 배움' }; });
    var pool = C.shuffle(done);
    var i = 0;
    while (items.length < 5 && pool.length) { items.push({ step: pool[i % pool.length].id, item: null, note: '연습 문제' }); i++; if (i > 20) break; }
    items = C.shuffle(items);
    items.forEach(function (it) { it.q = C.step(it.step).review(); it.firstTry = true; });
    var kind = C.region(C.step(items[0].step).region).monster;
    cur = { type: 'battle', queue: items, max: items.length, hp: items.length, combo: 0, earned: 0, monster: kind };
    screen = 'battle'; renderBattle();
  }
  function renderBattle() {
    var b = cur, it = b.queue[0];
    b.subject = C.step(it.step).subject;
    var names = { flame: '불꽃 몬스터', eye: '외눈 몬스터', wave: '물결 몬스터', leaf: '나뭇잎 몬스터', rock: '바위 몬스터' };
    var h = topHTML() + '<div class="battle"><main class="screen"><div class="learnhead"><div><div class="crumb" style="color:#C8BEFF">복습 몬스터 배틀</div><h1>' + names[b.monster] + '가 나타났다!</h1></div><div class="row-btns" style="margin:0"><span class="pill-btn">시간 제한 없음</span>' + (b.combo >= 2 ? '<span class="pill-btn" style="background:var(--yellow);color:var(--ink)">콤보 ' + b.combo + '연속!</span>' : '') + '<button class="btn" data-act="home">그만하기</button></div></div>' +
      '<div class="arena"><div class="main"><div class="hp"><div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:6px"><span>몬스터 체력</span><span>' + b.hp + ' / ' + b.max + '</span></div><div class="track"><div style="width:' + (b.hp / b.max * 100) + '%"></div></div></div>' +
      '<div id="mon">' + V.monster(b.monster, 200, names[b.monster]) + '</div><section class="qcard" id="qbox" aria-live="polite"></section><div id="fb" style="width:100%"></div></div>' +
      '<aside class="side"><div class="sidecard"><b>이번 문제</b><div class="chip">' + C.step(it.step).title + ' · ' + (it.firstTry ? it.note : '아까 틀렸던 문제') + '</div></div>' +
      '<div class="sidecard"><b>다음에 나올 몬스터 공격</b>' + (b.queue.slice(1).map(function (x) { return '<div class="chip">' + C.step(x.step).title + (x.firstTry ? '' : ' · 다시 도전') + '</div>'; }).join('') || '<div class="chip">이게 마지막이야!</div>') + '</div>' +
      '<div class="sidecard"><b>보상</b><div style="margin-top:8px;display:flex;gap:8px;align-items:center">' + V.ICON.star + '정답 +2 · 틀린 걸 다시 맞히면 +3</div><div class="muted" style="color:#C9D2E8;margin-top:6px">이번 배틀에서 받은 별: ' + b.earned + '</div></div></aside></div></main></div>';
    app.innerHTML = h;
    renderQ(document.getElementById('qbox'), it.q, onBattleAnswer);
  }
  function onBattleAnswer(ok, fast) {
    var b = cur, it = b.queue[0], extra = '';
    record(ok);
    noteResult(it.q.key, ok && !fast); beep(ok && !fast);
    if (fast) { /* 다시 같은 자리 */ }
    else if (ok) {
      b.queue.shift(); b.hp--; b.combo++;
      var g = addStars(it.firstTry ? 2 : 3); b.earned += g; extra = it.firstTry ? '몬스터에게 공격! 별 +' + g : '틀렸던 문제를 다시 맞혔어! 별 +' + g;
      if (it.item) {
        if (it.firstTry && !it.item.failed) { it.item.box = Math.min(5, it.item.box + 1); it.item.due = addDays(today(), INTERVALS[it.item.box]); }
        else { it.item.box = 1; it.item.due = addDays(today(), 1); }
        delete it.item.failed;
      }
      var m = document.getElementById('mon'); m.classList.remove('hit'); void m.offsetWidth; m.classList.add('hit');
    } else {
      b.combo = 0; b.queue.shift();
      if (it.item) it.item.failed = true;
      var retry = { step: it.step, item: it.item, note: it.note, q: it.q, firstTry: false };
      // 같은 문제를 다시 풀 수 있게 입력칸 상태를 지운 새 객체로
      retry.q = JSON.parse(JSON.stringify(it.q)); if (it.q.kind === 'mcq') retry.q = C.step(it.step).review();
      b.queue.push(retry);
      var q = document.getElementById('qbox'); q.classList.remove('shake'); void q.offsetWidth; q.classList.add('shake');
    }
    save();
    var fb = document.getElementById('fb');
    fb.innerHTML = feedbackHTML(it.q, ok, fast, extra) + '<div class="qactions" style="margin-top:12px"><button class="btn primary" id="nextq">' + (b.queue.length ? '다음 공격' : '마무리') + '</button></div>';
    var btn = document.getElementById('nextq'); btn.focus();
    btn.onclick = function () {
      if (fast) { renderBattle(); return; }
      if (!b.queue.length) {
        day().battles++; save();
        modal('<div class="center">' + V.monster(b.monster, 110) + '<h2>몬스터 퇴치!</h2><p style="font-size:18px">이번 배틀에서 별 <b>' + b.earned + '개</b>를 모았어.<br>배운 걸 잊지 않게 지켜 냈어!</p><div class="row-btns" style="justify-content:center">' + (dueReview().length ? '<button class="btn primary" data-close data-act="battle" data-focus>다음 몬스터</button>' : '') + '<button class="btn ' + (dueReview().length ? '' : 'primary') + '" data-close data-act="home">지도로</button></div></div>');
      } else renderBattle();
    };
  }

  /* ---------- 스피드 챌린지 ---------- */
  function speedTables() {
    return [2, 3, 4, 5, 6, 7, 8, 9].filter(function (n) { return S.settings.unlockAll || (S.steps['g' + n] && S.steps['g' + n].done); });
  }
  function openSpeed() {
    var t = speedTables();
    if (!t.length) { toast('구구단 계단을 하나 깨면 열려요!'); return; }
    var h = '<h2>스피드 챌린지</h2><p>60초 동안 몇 개 맞힐 수 있을까? 틀려도 괜찮아. 내 기록만 깨면 돼!</p><div class="opts">' +
      t.map(function (n) { return '<button class="opt" data-close data-act="speedgo" data-id="' + n + '">' + n + '단 <span class="muted">최고 ' + (S.speedBest[n] || 0) + '개</span></button>'; }).join('') +
      (t.length > 1 ? '<button class="opt" data-close data-act="speedgo" data-id="mix">섞어서 <span class="muted">최고 ' + (S.speedBest.mix || 0) + '개</span></button>' : '') + '</div><div class="row-btns"><button class="btn" data-close>닫기</button></div>';
    modal(h);
  }
  function startSpeed(key) {
    var tables = key === 'mix' ? speedTables() : [+key];
    cur = { type: 'speed', subject: 'math', key: key, tables: tables, left: 60, score: 0, timer: null };
    screen = 'speed';
    app.innerHTML = topHTML() + '<main class="screen"><div class="learnhead"><div><div class="crumb">스피드 챌린지 · ' + (key === 'mix' ? '섞어서' : key + '단') + '</div><h1>60초 도전!</h1><div class="goal">최고 기록: ' + (S.speedBest[key] || 0) + '개</div></div><button class="btn" data-act="home">그만하기</button></div>' +
      '<section class="qcard" style="align-items:center;justify-content:center"><div style="display:flex;gap:30px;font-size:20px;font-weight:700"><span>남은 시간 <b id="sleft">60</b>초</span><span>맞힌 개수 <b id="sscore">0</b></span></div><div class="speedq" id="sq"></div><input class="num" id="sin" inputmode="numeric" aria-label="답" style="width:140px;height:70px;font-size:36px"><div class="muted">답을 쓰고 Enter!</div><div id="sfb" style="height:24px;font-weight:700"></div></section></main>';
    var inp = document.getElementById('sin'), qa;
    function next() { var n = C.pick(cur.tables), k = C.rnd(2, 9); qa = n * k; document.getElementById('sq').textContent = n + ' × ' + k; inp.value = ''; inp.focus(); }
    inp.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || inp.value === '' || cur.left <= 0) return;
      if (+inp.value === qa) { cur.score++; document.getElementById('sscore').textContent = cur.score; document.getElementById('sfb').textContent = '좋아!'; noteResult(document.getElementById('sq').textContent.replace(/ /g, ''), true); }
      else { document.getElementById('sfb').textContent = '정답은 ' + qa; noteResult(document.getElementById('sq').textContent.replace(/ /g, ''), false); }
      next();
    });
    next();
    cur.timer = setInterval(function () {
      if (screen !== 'speed') { clearInterval(cur && cur.timer); return; }
      cur.left--; document.getElementById('sleft').textContent = cur.left;
      if (cur.left <= 0) {
        clearInterval(cur.timer); inp.disabled = true;
        var best = S.speedBest[key] || 0, rec = cur.score > best, g = 0;
        if (rec) { S.speedBest[key] = cur.score; g = addStars(5); }
        save();
        modal('<div class="center">' + V.monster('flame', 100) + '<h2>' + (rec ? '새 기록!' : '끝!') + '</h2><p style="font-size:18px">60초 동안 <b>' + cur.score + '개</b> 맞혔어.' + (rec ? ' 별 +' + g : ' 최고 기록은 ' + best + '개야.') + '</p><div class="row-btns" style="justify-content:center"><button class="btn primary" data-close data-act="speedgo" data-id="' + key + '" data-focus>한 번 더</button><button class="btn" data-close data-act="home">지도로</button></div></div>');
      }
    }, 1000);
  }

  /* ---------- 요청권 ---------- */
  var STATUS = { ready: '아직 안 보냄', requested: '아빠에게 보냄', confirmed: '아빠가 확인함', done: '구매 완료' };
  function renderReward() {
    screen = 'reward'; cur = null;
    var cost = S.settings.ticketCost, ready = S.tickets.filter(function (t) { return t.status === 'ready'; });
    var h = topHTML() + '<main class="screen"><div class="reward-grid"><section><h1 style="font-size:34px;margin-bottom:14px">로블록스 구매 요청권</h1>';
    if (ready.length) {
      h += '<div class="ticket"><div style="font-size:14px;color:var(--yellow);font-weight:700">요청권 ' + ready.length + '장 있음</div><div class="jua" style="font-size:34px;margin-top:6px">로블록스 구매 요청권</div><div class="sub">별 ' + cost + '개를 모아 받은 요청권이야. 아빠에게 보내면 아빠가 직접 사 줄 거야.</div>' +
        '<label for="wish" style="display:block;margin-top:16px" class="sub">아빠에게 한마디 (사고 싶은 것)</label><input id="wish" maxlength="80" placeholder="예: 아빠, 로벅스로 새 펫 사고 싶어요!">' +
        '<button class="big-btn" style="margin-top:14px" data-act="request" data-id="' + ready[0].id + '">아빠에게 요청하기</button></div>';
    } else {
      h += '<div class="ticket"><div class="jua" style="font-size:30px">다음 요청권까지</div><div style="font-size:40px;font-weight:700;margin:10px 0">별 ' + (cost - S.stars) + '개 남음</div><div class="track"><div style="width:' + Math.min(100, S.stars / cost * 100) + '%"></div></div><p class="sub" style="margin-top:12px">하루에 별은 최대 ' + S.settings.dailyCap + '개까지 모을 수 있어. 매일 꾸준히 하면 한 달쯤 걸려!</p></div>';
    }
    h += '<div class="muted" style="margin-top:12px">실제 구매는 아빠가 직접 해요. 이 게임에서는 결제가 일어나지 않아요.</div></section><section class="panel"><h2>내 요청권 기록</h2>';
    var list = S.tickets.slice().reverse();
    if (!list.length) h += '<p class="muted">아직 받은 요청권이 없어. 첫 요청권을 향해 출발!</p>';
    list.forEach(function (t) { h += '<div class="ticketrow"><div class="info"><b>' + t.earned + ' 받음</b>' + (t.msg ? '<div class="muted">"' + esc(t.msg) + '"</div>' : '') + '</div><span class="status ' + t.status + '">' + STATUS[t.status] + '</span></div>'; });
    h += '</section></div></main>';
    app.innerHTML = h;
  }
  function requestTicket(id) {
    var t = S.tickets.filter(function (x) { return x.id === id; })[0]; if (!t) return;
    var w = document.getElementById('wish'); t.msg = (w && w.value.trim()) || '아빠, 요청권 보냈어요!'; t.status = 'requested'; t.requested = today(); save();
    modal('<div class="center">' + V.monster('guide', 100) + '<h2>요청을 보냈어!</h2><p style="font-size:18px">아빠가 아빠 화면에서 확인할 거야.<br>아빠에게 "요청권 보냈어요!" 하고 말해 줘.</p><div class="row-btns" style="justify-content:center"><button class="btn primary" data-close data-focus>알겠어</button></div></div>');
    renderReward();
  }

  /* ---------- 아빠 화면 ---------- */
  var parentOpen = false;
  function renderParent() {
    screen = 'parent'; cur = null;
    if (!parentOpen) {
      var setup = !S.pin;
      app.innerHTML = topHTML() + '<main class="screen" style="max-width:520px"><section class="panel"><h2>' + (setup ? '아빠 비밀번호 만들기' : '아빠 화면') + '</h2><p class="muted">' + (setup ? '아빠 화면을 지킬 숫자 4자리를 정해 주세요. 우진이에게는 비밀!' : '비밀번호 4자리를 입력하세요.') + '</p>' +
        '<div class="field"><label for="pin1">비밀번호</label><input id="pin1" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div>' +
        (setup ? '<div class="field" style="margin-top:10px"><label for="pin2">한 번 더</label><input id="pin2" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div>' : '') +
        '<div class="row-btns"><button class="btn" data-act="home">돌아가기</button><button class="btn dark" id="pinok">' + (setup ? '만들기' : '열기') + '</button></div><p id="pinmsg" style="color:#B3261E;font-weight:700"></p></section></main>';
      var p1 = document.getElementById('pin1'); p1.focus();
      function go() {
        var a = p1.value.trim(), msg = document.getElementById('pinmsg');
        if (!/^\d{4}$/.test(a)) { msg.textContent = '숫자 4자리를 입력해 주세요.'; return; }
        if (setup) { if (a !== document.getElementById('pin2').value.trim()) { msg.textContent = '두 번 입력한 숫자가 달라요.'; return; } S.pin = hashPin(a); save(); parentOpen = true; renderParent(); return; }
        if (hashPin(a) === S.pin) { parentOpen = true; renderParent(); } else { msg.textContent = '비밀번호가 달라요.'; p1.value = ''; }
      }
      document.getElementById('pinok').onclick = go;
      app.querySelectorAll('input').forEach(function (i) { i.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); }); });
      return;
    }
    var t = today(), days = [], sumC = 0, sumT = 0, maxM = 1;
    for (var i = 6; i >= 0; i--) { var ds = addDays(t, -i), r = S.daily[ds] || { seconds: 0, correct: 0, total: 0 }; days.push({ ds: ds, m: Math.round(r.seconds / 60) }); sumC += r.correct; sumT += r.total; }
    days.forEach(function (x) { if (x.m > maxM) maxM = x.m; });
    var wd = ['일', '월', '화', '수', '목', '금', '토'];
    var acc = sumT ? Math.round(sumC / sumT * 100) : 0, dn = doneSteps().length;
    var h = topHTML() + '<main class="screen" style="display:flex;flex-direction:column;gap:18px"><div class="learnhead"><div><div class="crumb" style="color:var(--purple-dark)">아빠 화면</div><h1>우진이 공부 기록</h1></div><div class="row-btns" style="margin:0"><button class="btn dark" data-act="lock">잠그고 나가기</button></div></div>';
    var reqs = S.tickets.filter(function (x) { return x.status === 'requested' || x.status === 'confirmed'; });
    h += '<section class="panel"><h2>요청권</h2>' + (reqs.length ? '' : '<p class="muted">지금 처리할 요청이 없어요. 받은 요청권은 모두 ' + S.tickets.length + '장이에요.</p>');
    reqs.forEach(function (x) {
      h += '<div class="ticketrow" style="border:3px solid var(--orange)"><div class="info"><b>' + (x.requested || x.earned) + ' 요청</b><div>"' + esc(x.msg) + '"</div></div><span class="status ' + x.status + '">' + STATUS[x.status] + '</span>' +
        (x.status === 'requested' ? '<button class="btn" data-act="tk-confirm" data-id="' + x.id + '">확인했어</button>' : '') + '<button class="btn dark" data-act="tk-done" data-id="' + x.id + '">구매 완료</button></div>';
    });
    h += '</section>';
    h += '<section class="panel"><h2>최근 7일</h2><div class="statgrid"><div class="stat"><div class="muted">오늘 공부 시간</div><div class="v">' + Math.floor(day().seconds / 60) + '분</div></div><div class="stat"><div class="muted">7일 정답률</div><div class="v">' + acc + '%</div><div class="muted">' + sumC + ' / ' + sumT + ' 문제</div></div><div class="stat"><div class="muted">연속 출석</div><div class="v">' + S.streak + '일</div></div><div class="stat"><div class="muted">깬 계단</div><div class="v">' + dn + ' / ' + C.ALL.length + '</div></div></div>' +
      '<div class="muted" style="margin-top:14px">하루 공부 시간 (분)</div><div class="bars">' + days.map(function (x) { var p = x.ds.split('-'); var w = wd[new Date(+p[0], +p[1] - 1, +p[2]).getDay()]; return '<div class="b"><span>' + x.m + '</span><i style="height:' + Math.round(x.m / maxM * 80) + 'px"></i>' + w + '</div>'; }).join('') + '</div></section>';
    h += '<section class="panel"><h2>과목별 (최근 7일)</h2><table class="subj"><thead><tr><th>과목</th><th>공부 시간</th><th>정답률</th></tr></thead><tbody>' + C.SUBJECTS.map(function (sb) {
      var sec = 0, c = 0, tt = 0;
      for (var i = 0; i < 7; i++) { var r = S.daily[addDays(t, -i)]; if (!r) continue; sec += subSec(r, sb.id); var x = r.subc && r.subc[sb.id]; if (x) { c += x.c; tt += x.t; } else if (sb.id === 'math' && r.total && !(r.subc && Object.keys(r.subc).length)) { c += r.correct; tt += r.total; } }
      return '<tr><td><i class="stamp" style="background:' + sb.color + '"></i> ' + sb.name + '</td><td>' + Math.round(sec / 60) + '분</td><td>' + (tt ? Math.round(c / tt * 100) + '%' : '-') + '</td></tr>';
    }).join('') + '</tbody></table><div class="row-btns" style="justify-content:flex-start"><button class="btn" data-act="calendar">공부 달력 보기</button></div></section>';
    var weak = Object.keys(S.errors).filter(function (k) { return S.errors[k].wrong >= 1; }).sort(function (a, b) { return S.errors[b].wrong - S.errors[a].wrong; }).slice(0, 8);
    h += '<section class="panel"><h2>더 연습이 필요한 부분</h2>' + (weak.length ? '<div style="display:flex;flex-wrap:wrap;gap:8px">' + weak.map(function (k) { return '<span class="status requested" style="font-size:15px">' + esc(k) + ' (틀림 ' + Math.round(S.errors[k].wrong) + ')</span>'; }).join('') + '</div>' : '<p class="muted">아직 자주 틀리는 부분이 없어요.</p>') + '</section>';
    h += '<section class="panel"><h2>지역별 진도</h2><div class="statgrid">' + C.REGIONS.map(function (r) { var n = r.steps.filter(function (s) { return S.steps[s.id] && S.steps[s.id].done; }).length; return '<div class="stat"><div class="muted">' + r.name + '</div><div class="v">' + n + ' / ' + r.steps.length + '</div></div>'; }).join('') + '</div></section>';
    var st = S.settings;
    h += '<section class="panel"><h2>규칙 정하기</h2><div class="settings">' +
      '<div class="field"><label for="s-cost">요청권 1장에 필요한 별</label><input id="s-cost" type="number" min="10" step="10" value="' + st.ticketCost + '"></div>' +
      '<div class="field"><label for="s-cap">하루 최대 별</label><input id="s-cap" type="number" min="1" value="' + st.dailyCap + '"></div>' +
      '<div class="field"><label for="s-min">하루 권장 공부 시간 (분)</label><input id="s-min" type="number" min="5" value="' + st.dailyMinutes + '"></div></div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;margin-top:14px"><label><input type="checkbox" id="s-unlock"' + (st.unlockAll ? ' checked' : '') + '> 모든 지역과 계단 열기 (이미 아는 내용은 건너뛸 수 있게)</label><label><input type="checkbox" id="s-sound"' + (st.sound ? ' checked' : '') + '> 효과음 켜기</label></div>' +
      '<p class="muted">지금 규칙이면 매일 꾸준히 할 때 약 ' + Math.ceil(st.ticketCost / st.dailyCap) + '일에 요청권 1장이에요.</p><div class="row-btns"><button class="btn dark" data-act="save-settings">규칙 저장</button></div></section>';
    h += '<section class="panel"><h2>관리</h2><p class="muted">기록은 이 컴퓨터의 브라우저에 저장돼요. 브라우저 기록을 지우면 사라질 수 있으니 가끔 백업해 두세요.</p><div class="row-btns" style="justify-content:flex-start"><button class="btn" data-act="backup">백업 파일 내려받기</button><label class="btn" style="cursor:pointer">백업 불러오기<input type="file" id="restore" accept=".json,application/json" class="hidden"></label><button class="btn" data-act="change-pin">비밀번호 바꾸기</button><button class="btn" data-act="reset" style="color:#B3261E">모든 기록 지우기</button></div></section></main>';
    app.innerHTML = h;
    document.getElementById('restore').addEventListener('change', function (e) {
      var f = e.target.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () { try { var s = JSON.parse(rd.result); if (s && s.v === 1 && s.settings) { S = s; save(); toast('백업을 불러왔어요.'); renderParent(); } else toast('올바른 백업 파일이 아니에요.'); } catch (err) { toast('파일을 읽지 못했어요.'); } };
      rd.readAsText(f);
    });
  }

  /* ---------- 버튼 처리 ---------- */
  var ACT = {
    home: renderHome,
    map: function (el) { renderMap(el.getAttribute('data-id')); },
    building: function (el) { var sb = C.subject(el.getAttribute('data-id')); if (sb.custom) { T.render(); return; } if (!sb.regions.length) { toast(sb.name + '은 지금 짓고 있어요. 곧 열려요!'); return; } renderMap(sb.id); },
    calendar: function () { renderCalendar(); },
    calnav: function (el) { renderCalendar(el.getAttribute('data-id')); },
    calday: function (el) { showDay(el.getAttribute('data-id')); },
    resume: function () { if (S.last && S.last.kind === 'typing') T.render(); else if (S.last && C.step(S.last.id)) startLearn(S.last.id); },
    saveexit: function () { save(); renderHome(); cheer('저장했어! 다음에 <b>이어하기</b>를 누르면 여기서 다시 시작해.'); },
    region: function (el) { openRegion(el.getAttribute('data-id')); },
    learn: function (el) { var id = el.getAttribute('data-id'); if (id) startLearn(id); else renderMap('math'); },
    test: function () { startLearn(cur.id, 'test'); },
    battle: startBattle,
    speed: openSpeed,
    speedgo: function (el) { startSpeed(el.getAttribute('data-id')); },
    'go-reward': renderReward,
    'go-parent': function () { parentOpen = false; renderParent(); },
    request: function (el) { requestTicket(el.getAttribute('data-id')); },
    lock: function () { parentOpen = false; renderHome(); },
    'tk-confirm': function (el) { S.tickets.forEach(function (t) { if (t.id === el.getAttribute('data-id')) t.status = 'confirmed'; }); save(); renderParent(); },
    'tk-done': function (el) { S.tickets.forEach(function (t) { if (t.id === el.getAttribute('data-id')) { t.status = 'done'; t.doneAt = today(); } }); save(); toast('구매 완료로 표시했어요.'); renderParent(); },
    'save-settings': function () {
      var st = S.settings;
      st.ticketCost = Math.max(10, parseInt(document.getElementById('s-cost').value, 10) || 1000);
      st.dailyCap = Math.max(1, parseInt(document.getElementById('s-cap').value, 10) || 50);
      st.dailyMinutes = Math.max(5, parseInt(document.getElementById('s-min').value, 10) || 20);
      st.unlockAll = document.getElementById('s-unlock').checked; st.sound = document.getElementById('s-sound').checked;
      save(); toast('규칙을 저장했어요.'); renderParent();
    },
    backup: function () {
      var blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = '우진이수학_백업_' + today() + '.json'; document.body.appendChild(a); a.click(); a.remove();
    },
    'change-pin': function () { S.pin = null; save(); parentOpen = false; renderParent(); },
    reset: function () {
      modal('<h2>모든 기록을 지울까요?</h2><p>별, 진도, 요청권 기록이 모두 사라져요. 되돌릴 수 없어요.</p><div class="row-btns"><button class="btn" data-close data-focus>취소</button><button class="btn" style="background:#B3261E;color:#fff" data-close id="really">모두 지우기</button></div>', function (m) {
        m.querySelector('#really').onclick = function () { var pin = S.pin; S = fresh(); S.pin = pin; S.lastVisit = today(); S.streak = 1; save(); toast('기록을 지웠어요.'); renderParent(); };
      });
    }
  };
  document.addEventListener('click', function (e) {
    lastAct = Date.now();
    var el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
    var f = ACT[el.getAttribute('data-act')];
    if (f && el.getAttribute('data-act').indexOf('ty-') !== 0) T.stop();
    if (f) { if (cur && cur.timer && el.getAttribute('data-act') !== 'speedgo') clearInterval(cur.timer); if (cur && cur.timer && el.getAttribute('data-act') === 'speedgo') clearInterval(cur.timer); f(el); }
  });
  document.addEventListener('keydown', function () { lastAct = Date.now(); });

  /* ---------- 공부 시간 재기 ---------- */
  var goalToasted = false;
  setInterval(function () {
    if (document.visibilityState !== 'visible') return;
    if (['learn', 'battle', 'speed', 'typing'].indexOf(screen) < 0) return;
    if (Date.now() - lastAct > 60000) return;
    var d = day(); d.seconds += 5; var sid = (cur && cur.subject) || 'math'; d.sub[sid] = (d.sub[sid] || 0) + 5;
    if (!goalToasted && d.seconds >= S.settings.dailyMinutes * 60) { goalToasted = true; toast('오늘 목표 ' + S.settings.dailyMinutes + '분 달성! 더 해도 되고, 쉬어도 좋아.'); }
    if (d.seconds % 30 === 0) save();
  }, 5000);

  /* ---------- 타자 연습실 연결 ---------- */
  T.init({
    S: function () { return S; }, save: save, topHTML: topHTML, modal: modal, toast: toast, beep: beep, today: today, addStars: addStars,
    say: say, record: record, cleared: function (label) { day().cleared.push(label); },
    setScreen: function (name, c) { screen = name; cur = c; },
    addActs: function (o) { for (var k in o) ACT[k] = o[k]; }
  });

  /* ---------- 시작 ---------- */
  S = load();
  var t = today();
  if (S.lastVisit !== t) {
    S.streak = S.lastVisit === addDays(t, -1) ? S.streak + 1 : 1;
    S.lastVisit = t; save();
    day(); addStars(5);
    setTimeout(function () { cheer('출석 ' + S.streak + '일째! 별 +5<br>' + milestoneMsg()); }, 600);
  }
  goalToasted = day().seconds >= S.settings.dailyMinutes * 60;
  renderHome();
})();
