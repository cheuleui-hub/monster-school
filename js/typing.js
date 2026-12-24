/* 타자 연습실: 자리 익히기, 낱말·문장 쓰기, 게임 2가지
   글쇠는 키보드의 실제 위치(e.code)로 확인해서, 한/영 상태와 상관없이 연습할 수 있어요. */
var T = (function () {
  'use strict';
  var A; // app.js가 넘겨주는 도구 모음
  var SUB = 'type';

  /* ---------- 자판 정보 ---------- */
  var ROWS = [
    ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP'],
    ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon'],
    ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash']
  ];
  var EN = { Semicolon: ';', Comma: ',', Period: '.', Slash: '/' };
  ROWS.forEach(function (r) { r.forEach(function (c) { if (c.indexOf('Key') === 0) EN[c] = c.slice(3).toLowerCase(); }); });
  var KO = { KeyQ: 'ㅂ', KeyW: 'ㅈ', KeyE: 'ㄷ', KeyR: 'ㄱ', KeyT: 'ㅅ', KeyY: 'ㅛ', KeyU: 'ㅕ', KeyI: 'ㅑ', KeyO: 'ㅐ', KeyP: 'ㅔ',
    KeyA: 'ㅁ', KeyS: 'ㄴ', KeyD: 'ㅇ', KeyF: 'ㄹ', KeyG: 'ㅎ', KeyH: 'ㅗ', KeyJ: 'ㅓ', KeyK: 'ㅏ', KeyL: 'ㅣ', Semicolon: ';',
    KeyZ: 'ㅋ', KeyX: 'ㅌ', KeyC: 'ㅊ', KeyV: 'ㅍ', KeyB: 'ㅠ', KeyN: 'ㅜ', KeyM: 'ㅡ', Comma: ',', Period: '.', Slash: '/' };
  var KO_SHIFT = { KeyQ: 'ㅃ', KeyW: 'ㅉ', KeyE: 'ㄸ', KeyR: 'ㄲ', KeyT: 'ㅆ', KeyO: 'ㅒ', KeyP: 'ㅖ' };
  // 손가락: 0 왼새끼 1 왼약지 2 왼중지 3 왼검지 4 오른검지 5 오른중지 6 오른약지 7 오른새끼 8 엄지
  var FINGER = {}, FNAME = ['왼손 새끼', '왼손 약지', '왼손 중지', '왼손 검지', '오른손 검지', '오른손 중지', '오른손 약지', '오른손 새끼', '엄지'];
  var FCOLOR = ['#FFC2CF', '#FFDCA8', '#BFE9CF', '#B5D8FF', '#D3C6FF', '#BFE9CF', '#FFDCA8', '#FFC2CF', '#E3E7EA'];
  ROWS.forEach(function (r) { r.forEach(function (c, i) { FINGER[c] = [0, 1, 2, 3, 3, 4, 4, 5, 6, 7][i]; }); });
  FINGER.Space = 8;

  // 글자 → 눌러야 할 글쇠 목록 [{c:code, s:shift}]
  var JAMO = {};
  Object.keys(KO).forEach(function (c) { JAMO[KO[c]] = [{ c: c, s: false }]; });
  Object.keys(KO_SHIFT).forEach(function (c) { JAMO[KO_SHIFT[c]] = [{ c: c, s: true }]; });
  function J() { var o = []; for (var i = 0; i < arguments.length; i++) o = o.concat(JAMO[arguments[i]]); return o; }
  'ㅘㅗㅏ ㅙㅗㅐ ㅚㅗㅣ ㅝㅜㅓ ㅞㅜㅔ ㅟㅜㅣ ㅢㅡㅣ ㄳㄱㅅ ㄵㄴㅈ ㄶㄴㅎ ㄺㄹㄱ ㄻㄹㅁ ㄼㄹㅂ ㄽㄹㅅ ㄾㄹㅌ ㄿㄹㅍ ㅀㄹㅎ ㅄㅂㅅ'.split(' ').forEach(function (t) { JAMO[t[0]] = J(t[1], t[2]); });
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', JONG = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
  var PUNCT = { ' ': [{ c: 'Space', s: false }], '.': [{ c: 'Period', s: false }], ',': [{ c: 'Comma', s: false }], '?': [{ c: 'Slash', s: true }], '!': [{ c: 'Digit1', s: true }], ';': [{ c: 'Semicolon', s: false }], "'": [{ c: 'Quote', s: false }] };
  function keysOf(ch) {
    if (PUNCT[ch]) return PUNCT[ch];
    var code = ch.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) {
      var n = code - 0xAC00, jo = n % 28;
      var k = J(CHO[Math.floor(n / 588)], JUNG[Math.floor((n % 588) / 28)]);
      if (jo) k = k.concat(J(JONG[jo]));
      return k;
    }
    if (JAMO[ch]) return JAMO[ch];
    if (/[a-z]/.test(ch)) return [{ c: 'Key' + ch.toUpperCase(), s: false }];
    if (/[A-Z]/.test(ch)) return [{ c: 'Key' + ch, s: true }];
    return [];
  }

  /* ---------- 연습 내용 ---------- */
  var LESSONS = {
    ko: [
      { id: 'k1', name: '기본자리 왼손', keys: 'ㅁㄴㅇㄹ', tip: '왼손 네 손가락을 ㅁ ㄴ ㅇ ㄹ 위에 올려요. 검지는 돌기가 있는 ㄹ 위!' },
      { id: 'k2', name: '기본자리 오른손', keys: 'ㅓㅏㅣ', tip: '오른손 검지는 돌기가 있는 ㅓ, 중지는 ㅏ, 약지는 ㅣ 위에 올려요.' },
      { id: 'k3', name: '가운데 ㅎ ㅗ', keys: 'ㅎㅗ', tip: 'ㅎ은 왼손 검지, ㅗ는 오른손 검지를 옆으로 뻗어서 눌러요.' },
      { id: 'k4', name: '윗줄 왼손', keys: 'ㅂㅈㄷㄱㅅ', tip: '손가락을 위로 살짝 뻗었다가 다시 기본자리로 돌아와요.' },
      { id: 'k5', name: '윗줄 오른손', keys: 'ㅛㅕㅑㅐㅔ', tip: 'ㅛ는 오른손 검지, ㅔ는 새끼손가락이 맡아요.' },
      { id: 'k6', name: '아랫줄 왼손', keys: 'ㅋㅌㅊㅍㅠ', tip: '손가락을 아래로 살짝 굽혀서 눌러요. ㅠ는 왼손 검지예요.' },
      { id: 'k7', name: '아랫줄 오른손', keys: 'ㅜㅡ', tip: 'ㅜ는 오른손 검지, ㅡ도 오른손 검지가 맡아요.' },
      { id: 'k8', name: '쌍자음과 Shift', keys: 'ㅃㅉㄸㄲㅆㅒㅖ', tip: '반대쪽 손 새끼손가락으로 Shift를 누른 채 글쇠를 눌러요.' }
    ],
    en: [
      { id: 'e1', name: 'Home row left', keys: 'asdf', tip: '왼손 네 손가락을 a s d f 위에. 검지는 돌기가 있는 f!' },
      { id: 'e2', name: 'Home row right', keys: 'jkl;', tip: '오른손 검지는 돌기가 있는 j 위에 올려요.' },
      { id: 'e3', name: 'Middle g h', keys: 'gh', tip: 'g는 왼손 검지, h는 오른손 검지를 옆으로 뻗어요.' },
      { id: 'e4', name: 'Top row left', keys: 'qwert', tip: '위로 뻗었다가 다시 기본자리로!' },
      { id: 'e5', name: 'Top row right', keys: 'yuiop', tip: 'y는 오른손 검지가 맡아요.' },
      { id: 'e6', name: 'Bottom row', keys: 'zxcvbnm', tip: 'b는 왼손 검지, n m은 오른손 검지예요.' },
      { id: 'e7', name: 'Capital letters', keys: 'ASDFJKL', tip: '대문자는 반대쪽 손으로 Shift를 누른 채 눌러요.' }
    ]
  };
  var WORDS = {
    ko: '나무 바다 하늘 구름 사과 포도 학교 친구 선생님 공책 연필 지우개 가방 운동장 도서관 무지개 강아지 고양이 토끼 호랑이 기차 비행기 자전거 우산 모자 신발 양말 바지 우유 김밥 수박 딸기 바나나 시계 거울 의자 책상 창문 냉장고 컴퓨터 몬스터 별빛 햇살 바람 눈사람 놀이터 그네 축구 야구 줄넘기 피아노 노래 그림 편지 선물 생일 가족 엄마 아빠 할머니 할아버지 동생 구구단 분수 곱셈 나눗셈 사탕 과자 공룡 로봇'.split(' '),
    en: 'cat dog sun moon star tree fish bird book pen cup red blue green pink apple milk cake ball game play jump run home school friend happy monster water rain snow wind frog duck lion bear desk door hand foot nose'.split(' ')
  };
  var SENTS = {
    ko: ['나는 몬스터 학교에 다녀요.', '오늘은 하늘이 맑아요.', '친구와 함께 축구를 했어요.', '강아지가 꼬리를 흔들어요.', '책을 읽으면 마음이 즐거워요.', '아빠와 자전거를 탔어요.', '눈이 오면 눈사람을 만들어요.', '구구단을 다 외웠어요!', '분수는 피자를 똑같이 나누는 거예요.', '내일은 도서관에 갈 거예요.', '우리 가족은 저녁을 함께 먹어요.', '바다에서 조개를 주웠어요.', '고양이가 햇볕에서 낮잠을 자요.', '열심히 하면 무엇이든 할 수 있어요.', '물을 아껴 쓰면 지구가 웃어요.', '몬스터가 별을 모으러 가요.', '오늘 저녁 반찬은 무엇일까?', '비가 와서 우산을 썼어요.'],
    en: ['I like cats.', 'The sun is hot.', 'I can run fast.', 'This is my dog.', 'I have a red ball.', 'We play games.', 'Monsters are fun!', 'Good morning, Dad.', 'I love my family.', 'It is a sunny day.', 'I see a big tree.', 'My bag is blue.']
  };

  /* ---------- 저장 ---------- */
  function data() {
    var S = A.S();
    if (!S.typing) S.typing = { lang: 'ko', lessons: {}, best: {} };
    return S.typing;
  }
  function lessonOpen(lang, i) { return i === 0 || A.S().settings.unlockAll || !!(data().lessons[LESSONS[lang][i - 1].id] || {}).done; }
  function doneCount() { var d = data(), n = 0; LESSONS.ko.concat(LESSONS.en).forEach(function (l) { if ((d.lessons[l.id] || {}).done) n++; }); return n; }
  function totalLessons() { return LESSONS.ko.length + LESSONS.en.length; }

  /* ---------- 화면: 타자 연습실 ---------- */
  var app = function () { return document.getElementById('app'); };
  var run = null; // 지금 진행 중인 연습/게임

  function stop() { if (run && run.raf) cancelAnimationFrame(run.raf); if (run && run.iv) clearInterval(run.iv); run = null; }

  function render(lang) {
    stop();
    var d = data(); if (lang) { d.lang = lang; A.save(); } lang = d.lang;
    A.setScreen('typing', { subject: SUB });
    A.S().last = { kind: 'typing', at: A.today() }; A.save();
    var esc = V.esc, L = LESSONS[lang], b = d.best;
    var h = A.topHTML() + '<main class="screen" id="tyroot"><div class="learnhead"><div><div class="crumb" style="color:#6A50E0">타자 연습실</div><h1>손가락 몬스터 훈련소</h1><div class="goal">하루 5분이면 충분해요. 손가락은 늘 기본자리로 돌아와요!</div></div><div class="row-btns" style="margin:0">' +
      '<div class="seg" role="group" aria-label="언어"><button class="' + (lang === 'ko' ? 'on' : '') + '" data-act="ty-lang" data-id="ko">한글</button><button class="' + (lang === 'en' ? 'on' : '') + '" data-act="ty-lang" data-id="en">영어</button></div><button class="btn dark" data-act="home">학교로</button></div></div>';
    h += '<div class="tygrid"><section class="panel"><h2>1. 자리 익히기</h2><p class="muted">차례대로 깨면 다음 자리가 열려요. 정확도 90% 넘으면 통과! (처음 통과하면 별 +10)</p><div class="lessons">';
    L.forEach(function (l, i) {
      var st = d.lessons[l.id] || {}, open = lessonOpen(lang, i);
      h += '<button class="lesson' + (st.done ? ' done' : '') + (open ? '' : ' locked') + '" data-act="ty-lesson" data-id="' + l.id + '"' + (open ? '' : ' disabled') + '><span class="n">' + (i + 1) + '</span><span class="nm">' + esc(l.name) + '</span><span class="ks">' + esc(l.keys.split('').join(' ')) + '</span><span class="bs">' + (st.done ? '통과 · 최고 ' + st.acc + '%' : open ? '도전!' : '잠김') + '</span></button>';
    });
    h += '</div></section><section class="panel"><h2>2. 낱말 · 문장 쓰기</h2><p class="muted">기록을 깨면 별 +5. 1분 동안 누른 글쇠 수를 <b>타수</b>라고 해요.</p><div class="tycards">' +
      card('ty-words', '낱말 쓰기', '낱말 10개', b[lang + '_word'] ? '최고 ' + b[lang + '_word'] + '타' : '첫 기록 도전!', 'leaf') +
      card('ty-sents', '문장 쓰기', '문장 5개', b[lang + '_sent'] ? '최고 ' + b[lang + '_sent'] + '타' : '첫 기록 도전!', 'eye') +
      '</div><h2 style="margin-top:18px">3. 게임</h2><div class="tycards">' +
      card('ty-rain', '몬스터 비 내리기', '떨어지는 낱말을 쳐서 몬스터를 구해요', b[lang + '_rain'] ? '최고 ' + b[lang + '_rain'] + '마리' : '첫 기록 도전!', 'wave') +
      card('ty-race', '몬스터 달리기 경주', '내 최고 기록 유령과 달리기 시합', b[lang + '_sent'] ? '유령 속도 ' + b[lang + '_sent'] + '타' : '유령 속도 ' + ghostDefault(lang) + '타', 'flame') +
      '</div></section></div><p class="muted center">타자 연습은 키보드가 있는 컴퓨터에서 해요. 한/영 키는 신경 쓰지 않아도 돼요.</p></main>';
    app().innerHTML = h;
  }
  function card(act, t, d, best, m) {
    return '<button class="tycard" data-act="' + act + '">' + V.monster(m, 54) + '<div><div class="ti">' + t + '</div><div class="d">' + d + '</div><div class="bs">' + best + '</div></div></button>';
  }
  function ghostDefault(lang) { return lang === 'ko' ? 60 : 40; }

  /* ---------- 화면 키보드 ---------- */
  function keyboardHTML(lang) {
    var h = '<div class="kbd" id="kbd">';
    ROWS.forEach(function (r, ri) {
      h += '<div class="krow r' + ri + '">';
      if (ri === 2) h += '<div class="key wide" data-k="ShiftLeft" style="--f:' + FCOLOR[0] + '">Shift</div>';
      r.forEach(function (c) {
        var big = lang === 'ko' ? KO[c] : EN[c], small = lang === 'ko' ? EN[c] : '', sh = lang === 'ko' && KO_SHIFT[c] ? KO_SHIFT[c] : '';
        h += '<div class="key' + (c === 'KeyF' || c === 'KeyJ' ? ' bump' : '') + '" data-k="' + c + '" style="--f:' + FCOLOR[FINGER[c]] + '">' + (sh ? '<i class="sh">' + sh + '</i>' : '') + '<b>' + big + '</b>' + (small ? '<i>' + small + '</i>' : '') + '</div>';
      });
      if (ri === 2) h += '<div class="key wide" data-k="ShiftRight" style="--f:' + FCOLOR[7] + '">Shift</div>';
      h += '</div>';
    });
    h += '<div class="krow"><div class="key space" data-k="Space" style="--f:' + FCOLOR[8] + '">스페이스</div></div></div>';
    return h;
  }
  function markNext(k) {
    var kb = document.getElementById('kbd'); if (!kb) return;
    kb.querySelectorAll('.next').forEach(function (x) { x.classList.remove('next'); });
    var hint = document.getElementById('tyhint');
    if (!k) { if (hint) hint.textContent = ''; return; }
    var el = kb.querySelector('[data-k="' + k.c + '"]'); if (el) el.classList.add('next');
    var f = FINGER[k.c];
    if (k.s) { var sh = kb.querySelector('[data-k="' + (f >= 4 && f !== 8 ? 'ShiftLeft' : 'ShiftRight') + '"]'); if (sh) sh.classList.add('next'); }
    if (hint) hint.textContent = (f === undefined ? '' : FNAME[f] + (f === 8 ? '가락' : ' 손가락')) + (k.s ? ' + 반대쪽 손으로 Shift' : '');
  }
  function flashKey(code, ok) {
    var el = document.querySelector('#kbd [data-k="' + code + '"]'); if (!el) return;
    el.classList.remove('hit', 'miss'); void el.offsetWidth; el.classList.add(ok ? 'hit' : 'miss');
  }

  /* ---------- 공통 입력 ---------- */
  // 목표 글을 글자 단위 → 글쇠 단위로 펼침
  function expand(text) {
    var seq = [];
    text.split('').forEach(function (ch, i) { keysOf(ch).forEach(function (k, j, arr) { seq.push({ c: k.c, s: k.s, ch: i, last: j === arr.length - 1 }); }); });
    return seq;
  }
  function onKey(e) {
    if (!run || !run.key) return;
    if (!document.getElementById('tyroot')) { stop(); return; }
    if (document.querySelector('.overlay')) return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'CapsLock' || e.code === 'Tab') return;
    if (e.code === 'Escape') return;
    if (e.code === 'Backspace' || e.code === 'Space' || e.code === 'Slash' || e.code === 'Quote' || e.code.indexOf('Key') === 0 || e.code.indexOf('Digit') === 0 || EN[e.code]) e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'Backspace') return;
    run.key(e);
  }
  function match(e, k) { return e.code === k.c && (k.c === 'Space' || e.shiftKey === k.s); }
  function cpm(keys, ms) { return ms < 1000 ? 0 : Math.round(keys / (ms / 60000)); }

  /* ---------- 자리 익히기 / 낱말 / 문장: 한 줄씩 치기 ---------- */
  function lessonText(lang, l) {
    var L = LESSONS[lang], idx = L.indexOf(l), prev = L.slice(0, idx).map(function (x) { return x.keys; }).join('');
    var cur = l.keys.split(''), old = prev.split(''), lines = [];
    for (var li = 0; li < 3; li++) {
      var groups = [];
      for (var g = 0; g < 4; g++) {
        var w = '';
        for (var c = 0; c < 3; c++) w += (old.length && Math.random() < 0.35 ? C.pick(old) : C.pick(cur));
        groups.push(w);
      }
      lines.push(groups.join(' '));
    }
    return lines;
  }
  function startLines(kind, lang, lines, meta) {
    stop();
    A.setScreen('typing', { subject: SUB });
    run = { kind: kind, lang: lang, lines: lines, li: 0, meta: meta, ok: 0, bad: 0, t0: 0, typedKeys: 0 };
    var title = kind === 'lesson' ? '자리 익히기 · ' + V.esc(meta.name) : kind === 'words' ? '낱말 쓰기' : '문장 쓰기';
    var h = A.topHTML() + '<main class="screen" id="tyroot"><div class="learnhead"><div><div class="crumb" style="color:#6A50E0">타자 연습실 · ' + (lang === 'ko' ? '한글' : '영어') + '</div><h1>' + title + '</h1>' + (meta && meta.tip ? '<div class="goal">' + V.esc(meta.tip) + '</div>' : '') + '</div><button class="btn" data-act="ty-room">그만하기</button></div>' +
      '<section class="typer"><div class="tystat"><span id="tyline"></span><span>정확도 <b id="tyacc">100</b>%</span><span>타수 <b id="tycpm">0</b></span></div><div class="target" id="tytarget"></div><div class="tyhint" id="tyhint"></div>' + keyboardHTML(lang) + '</section></main>';
    app().innerHTML = h;
    loadLine();
    run.key = function (e) {
      var r = run, k = r.seq[r.pos];
      if (!r.t0) r.t0 = Date.now();
      if (match(e, k)) {
        flashKey(e.code, true); r.ok++; r.pos++;
        if (r.pos >= r.seq.length) { r.typedKeys += r.seq.length; r.li++; if (r.li >= r.lines.length) return finishLines(); loadLine(); return; }
      } else { flashKey(e.code, false); r.bad++; r.miss[k.ch] = true; A.beep(false); }
      paintLine();
    };
  }
  function loadLine() {
    var r = run; r.seq = expand(r.lines[r.li]); r.pos = 0; r.miss = {};
    document.getElementById('tyline').textContent = (r.li + 1) + ' / ' + r.lines.length;
    paintLine();
  }
  function paintLine() {
    var r = run, text = r.lines[r.li], curCh = r.pos < r.seq.length ? r.seq[r.pos].ch : text.length;
    var h = '';
    text.split('').forEach(function (ch, i) {
      var cls = i < curCh ? (r.miss[i] ? 'done bad' : 'done') : i === curCh ? 'cur' : '';
      h += '<span class="' + cls + '">' + (ch === ' ' ? '&nbsp;' : V.esc(ch)) + '</span>';
    });
    document.getElementById('tytarget').innerHTML = h;
    markNext(r.seq[r.pos]);
    var acc = r.ok + r.bad ? Math.round(r.ok / (r.ok + r.bad) * 100) : 100;
    document.getElementById('tyacc').textContent = acc;
    document.getElementById('tycpm').textContent = r.t0 ? cpm(r.ok, Date.now() - r.t0) : 0;
  }
  function finishLines() {
    var r = run, ms = Date.now() - r.t0, acc = Math.round(r.ok / Math.max(1, r.ok + r.bad) * 100), sp = cpm(r.typedKeys, ms), d = data(), msg = '', stars = 0;
    r.key = null; markNext(null);
    A.record(acc >= 90);
    if (r.kind === 'lesson') {
      var st = d.lessons[r.meta.id] || (d.lessons[r.meta.id] = { done: false, acc: 0 });
      var pass = acc >= 90, first = pass && !st.done;
      st.acc = Math.max(st.acc, acc); if (pass) st.done = true;
      if (first) { stars = A.addStars(10); A.cleared('타자 · ' + r.meta.name); }
      msg = pass ? (first ? '통과! 다음 자리가 열렸어. 별 +' + stars : '통과! 손가락이 점점 빨라지고 있어.') : '정확도 ' + acc + '%. 90%를 넘으면 통과야. 천천히 정확하게 해 봐!';
    } else {
      var key = r.lang + (r.kind === 'words' ? '_word' : '_sent'), best = d.best[key] || 0;
      if (acc >= 80 && sp > best && sp < 1200) { d.best[key] = sp; if (best) stars = A.addStars(5); msg = best ? '새 기록! 별 +' + stars : '첫 기록이 생겼어! 다음엔 이 기록을 깨 봐.'; }
      else msg = acc < 80 ? '정확도가 80%를 넘어야 기록이 돼요. 빠른 것보다 정확한 게 먼저!' : '최고 기록은 ' + best + '타야. 조금만 더!';
    }
    A.save();
    var again = r.kind === 'lesson' ? 'ty-lesson" data-id="' + r.meta.id : r.kind === 'words' ? 'ty-words' : 'ty-sents';
    var L = LESSONS[r.lang], nx = r.kind === 'lesson' && d.lessons[r.meta.id].done ? L[L.indexOf(r.meta) + 1] : null;
    A.modal('<div class="center">' + V.monster('guide', 100) + '<h2>' + (r.kind === 'lesson' && acc < 90 ? '거의 다 왔어!' : '잘했어!') + '</h2><div class="statgrid" style="margin:10px 0"><div class="stat"><div class="muted">정확도</div><div class="v">' + acc + '%</div></div><div class="stat"><div class="muted">타수</div><div class="v">' + sp + '</div></div></div><p style="font-size:18px">' + msg + '</p><div class="row-btns" style="justify-content:center">' +
      (nx ? '<button class="btn primary" data-close data-act="ty-lesson" data-id="' + nx.id + '" data-focus>다음: ' + V.esc(nx.name) + '</button>' : '') +
      '<button class="btn ' + (nx ? '' : 'primary') + '" data-close data-act="' + again + '"' + (nx ? '' : ' data-focus') + '>한 번 더</button><button class="btn" data-close data-act="ty-room">연습실로</button></div></div>');
  }

  /* ---------- 게임 1: 몬스터 비 내리기 ---------- */
  var KINDS = ['flame', 'eye', 'wave', 'leaf', 'rock'];
  function startRain(lang) {
    stop();
    A.setScreen('typing', { subject: SUB });
    var h = A.topHTML() + '<main class="screen" id="tyroot"><div class="learnhead"><div><div class="crumb" style="color:#6A50E0">타자 연습실 · 게임</div><h1>몬스터 비 내리기</h1><div class="goal">낱말을 다 치면 몬스터가 풍선을 타고 날아가요. 땅에 닿기 전에 구해 줘!</div></div><button class="btn" data-act="ty-room">그만하기</button></div>' +
      '<section class="typer"><div class="tystat"><span>구한 몬스터 <b id="rscore">0</b></span><span id="rlives"></span><span>최고 ' + (data().best[lang + '_rain'] || 0) + '</span></div><div class="rain" id="rain"><div class="ground"></div></div><div class="tyhint" id="tyhint"></div>' + keyboardHTML(lang) + '</section></main>';
    app().innerHTML = h;
    var box = document.getElementById('rain');
    run = { kind: 'rain', lang: lang, words: [], score: 0, lives: 3, target: null, t0: performance.now(), last: performance.now(), spawnAt: 0, ok: 0, bad: 0 };
    var r = run, H = box.clientHeight - 40;
    function lives() { document.getElementById('rlives').innerHTML = '목숨 ' + '<b style="color:#E0475B">' + new Array(r.lives + 1).join('♥') + '</b>' + new Array(4 - r.lives).join('♡'); }
    lives();
    function spawn(now) {
      var w = C.pick(WORDS[lang]), el = document.createElement('div');
      el.className = 'drop'; el.innerHTML = V.monster(C.pick(KINDS), 36) + '<span></span>';
      box.appendChild(el);
      var o = { text: w, seq: expand(w), pos: 0, y: -10, x: 0, el: el };
      el.style.left = (5 + Math.random() * 75) + '%';
      r.words.push(o); paintWord(o);
    }
    function paintWord(o) {
      var curCh = o.pos < o.seq.length ? o.seq[o.pos].ch : o.text.length;
      o.el.querySelector('span').innerHTML = o.text.split('').map(function (ch, i) { return '<em class="' + (i < curCh ? 'done' : '') + '">' + V.esc(ch) + '</em>'; }).join('');
      o.el.classList.toggle('tgt', o === r.target);
    }
    function remove(o) { var i = r.words.indexOf(o); if (i >= 0) r.words.splice(i, 1); if (r.target === o) { r.target = null; } }
    r.key = function (e) {
      var o = r.target;
      if (!o) {
        var cands = r.words.filter(function (w) { return match(e, w.seq[0]); }).sort(function (a, b) { return b.y - a.y; });
        if (!cands.length) { flashKey(e.code, false); r.bad++; A.beep(false); return; }
        o = r.target = cands[0]; r.words.forEach(paintWord);
      }
      if (match(e, o.seq[o.pos])) {
        flashKey(e.code, true); r.ok++; o.pos++;
        if (o.pos >= o.seq.length) {
          r.score++; document.getElementById('rscore').textContent = r.score;
          o.el.classList.add('saved'); var el = o.el; setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 600);
          remove(o); A.beep(true);
        }
      } else { flashKey(e.code, false); r.bad++; }
      r.words.forEach(paintWord);
      markNext(r.target ? r.target.seq[r.target.pos] : null);
    };
    function frame(now) {
      if (!run || run !== r) return;
      if (!document.getElementById('rain')) { stop(); return; }
      var dt = Math.min(100, now - r.last); r.last = now;
      if (document.querySelector('.overlay')) { r.raf = requestAnimationFrame(frame); return; }
      var el = (now - r.t0) / 1000, speed = 20 + Math.min(40, el * 0.4);
      if (now >= r.spawnAt) { spawn(now); r.spawnAt = now + Math.max(1300, 3200 - el * 25); }
      r.words.slice().forEach(function (o) {
        o.y += speed * dt / 1000; o.el.style.top = o.y + 'px';
        if (o.y > H) { o.el.classList.add('fall'); var e2 = o.el; setTimeout(function () { if (e2.parentNode) e2.parentNode.removeChild(e2); }, 500); remove(o); r.lives--; lives(); A.beep(false); markNext(r.target ? r.target.seq[r.target.pos] : null); }
      });
      if (r.lives <= 0) return endRain();
      r.raf = requestAnimationFrame(frame);
    }
    r.raf = requestAnimationFrame(frame);
  }
  function endRain() {
    var r = run, d = data(), key = r.lang + '_rain', best = d.best[key] || 0, msg, stars = 0;
    r.key = null; if (r.raf) cancelAnimationFrame(r.raf);
    A.record(r.score >= 5);
    if (r.score > best) { d.best[key] = r.score; if (r.score >= 5) stars = A.addStars(5); msg = '새 기록! 몬스터 ' + r.score + '마리를 구했어.' + (stars ? ' 별 +' + stars : ''); }
    else msg = '몬스터 ' + r.score + '마리를 구했어. 최고 기록은 ' + best + '마리!';
    A.save();
    A.modal('<div class="center">' + V.monster('wave', 100) + '<h2>게임 끝!</h2><p style="font-size:18px">' + msg + '</p><div class="row-btns" style="justify-content:center"><button class="btn primary" data-close data-act="ty-rain" data-focus>한 번 더</button><button class="btn" data-close data-act="ty-room">연습실로</button></div></div>');
  }

  /* ---------- 게임 2: 몬스터 달리기 경주 ---------- */
  function startRace(lang) {
    stop();
    A.setScreen('typing', { subject: SUB });
    var d = data(), ghost = d.best[lang + '_sent'] || ghostDefault(lang), text = C.pick(SENTS[lang]);
    var h = A.topHTML() + '<main class="screen" id="tyroot"><div class="learnhead"><div><div class="crumb" style="color:#6A50E0">타자 연습실 · 게임</div><h1>몬스터 달리기 경주</h1><div class="goal">유령은 내 최고 기록(' + ghost + '타) 속도로 달려요. 첫 글쇠를 누르면 출발!</div></div><button class="btn" data-act="ty-room">그만하기</button></div>' +
      '<section class="typer"><div class="track2"><div class="lane"><div class="runner" id="me">' + V.monster('flame', 48) + '<span>우진</span></div><div class="flag"></div></div><div class="lane ghost"><div class="runner" id="gh">' + V.monster('guide', 48) + '<span>유령</span></div><div class="flag"></div></div></div>' +
      '<div class="target" id="tytarget"></div><div class="tyhint" id="tyhint"></div>' + keyboardHTML(lang) + '</section></main>';
    app().innerHTML = h;
    run = { kind: 'race', lang: lang, lines: [text], li: 0, seq: expand(text), pos: 0, miss: {}, ok: 0, bad: 0, t0: 0, ghost: ghost };
    var r = run;
    paintRace();
    r.key = function (e) {
      var k = r.seq[r.pos];
      if (!r.t0) { r.t0 = Date.now(); r.raf = requestAnimationFrame(tick); }
      if (match(e, k)) { flashKey(e.code, true); r.ok++; r.pos++; if (r.pos >= r.seq.length) return endRace(true); }
      else { flashKey(e.code, false); r.bad++; r.miss[k.ch] = true; A.beep(false); }
      paintRace();
    };
    function tick() {
      if (!run || run !== r || !document.getElementById('gh')) return;
      if (document.querySelector('.overlay')) { r.raf = requestAnimationFrame(tick); return; }
      var gp = (Date.now() - r.t0) / 60000 * r.ghost / r.seq.length;
      document.getElementById('gh').style.left = Math.min(1, gp) * 88 + '%';
      if (gp >= 1) return endRace(false);
      r.raf = requestAnimationFrame(tick);
    }
  }
  function paintRace() {
    var r = run, text = r.lines[0], curCh = r.pos < r.seq.length ? r.seq[r.pos].ch : text.length;
    document.getElementById('tytarget').innerHTML = text.split('').map(function (ch, i) { return '<span class="' + (i < curCh ? (r.miss[i] ? 'done bad' : 'done') : i === curCh ? 'cur' : '') + '">' + (ch === ' ' ? '&nbsp;' : V.esc(ch)) + '</span>'; }).join('');
    document.getElementById('me').style.left = (r.pos / r.seq.length) * 88 + '%';
    markNext(r.seq[r.pos]);
  }
  function endRace(win) {
    var r = run; r.key = null; if (r.raf) cancelAnimationFrame(r.raf); markNext(null);
    var d = data(), ms = Date.now() - r.t0, acc = Math.round(r.ok / Math.max(1, r.ok + r.bad) * 100), sp = cpm(r.seq.length, ms), key = r.lang + '_sent', best = d.best[key] || 0, msg, stars = 0;
    A.record(win);
    if (win && acc >= 80 && sp > best && sp < 1200) { d.best[key] = sp; if (best) stars = A.addStars(5); msg = '유령을 이겼어! 새 기록 ' + sp + '타.' + (stars ? ' 별 +' + stars : ' 다음엔 유령이 이 속도로 달려!'); }
    else if (win) msg = '이겼어! ' + sp + '타' + (acc < 80 ? ' (정확도 80%를 넘으면 기록이 돼요)' : '');
    else msg = '아깝다! 유령이 먼저 도착했어. 손가락을 기본자리에 두고 다시 해 봐.';
    A.save();
    A.modal('<div class="center">' + V.monster(win ? 'flame' : 'guide', 100) + '<h2>' + (win ? '우진 승리!' : '유령 승리') + '</h2><p style="font-size:18px">' + msg + '</p><div class="row-btns" style="justify-content:center"><button class="btn primary" data-close data-act="ty-race" data-focus>한 번 더</button><button class="btn" data-close data-act="ty-room">연습실로</button></div></div>');
  }

  /* ---------- 연결 ---------- */
  function init(api) {
    A = api;
    document.addEventListener('keydown', onKey);
    A.addActs({
      'ty-room': function () { render(); },
      'ty-lang': function (el) { render(el.getAttribute('data-id')); },
      'ty-lesson': function (el) {
        var d = data(), id = el.getAttribute('data-id'), lang = id[0] === 'k' ? 'ko' : 'en', l = LESSONS[lang].filter(function (x) { return x.id === id; })[0];
        startLines('lesson', lang, lessonText(lang, l), l);
      },
      'ty-words': function () { var lang = data().lang; startLines('words', lang, C.shuffle(WORDS[lang].slice()).slice(0, 10), null); },
      'ty-sents': function () { var lang = data().lang; startLines('sents', lang, C.shuffle(SENTS[lang].slice()).slice(0, 5), null); },
      'ty-rain': function () { startRain(data().lang); },
      'ty-race': function () { startRace(data().lang); }
    });
  }
  return { init: init, render: render, stop: stop, doneCount: doneCount, totalLessons: totalLessons, keysOf: keysOf, expand: expand };
})();
