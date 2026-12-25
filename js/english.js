/* 영어 동: 알파벳 → 파닉스 → 단어 → 표현 → 문장 → 문법
   소리는 브라우저 음성 기능으로 들려줘요 (마이크 채점 없음).
   각 계단은 4단계: 듣고 보기 → 골라보기 → 직접 해보기 → 왜 그럴까? */
(function () {
  'use strict';
  var mcq = C.mcq, pick = C.pick, shuffle = C.shuffle, rnd = C.rnd;
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function others(pool, not, n) { return shuffle(uniq(pool).filter(function (x) { return not.indexOf(x) < 0; })).slice(0, n); }
  function card(w) { return '<div class="center"><span class="wordcard en">' + w + '</span></div>'; }
  function emo(e) { return '<div class="emo">' + e + '</div>'; }
  function en(o) { o.lang = 'en'; return o; }
  function m(o) { return en(mcq(o)); }
  function txt(o) { o.kind = 'text'; o.lang = 'en'; return o; }
  function order(o) { o.kind = 'order'; o.lang = 'en'; return o; }
  var M = 'wave'; // 영어 동 몬스터

  /* ---------- 알파벳 마을 ---------- */
  var UP = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  var LOW = UP.map(function (c) { return c.toLowerCase(); });
  var NAME = { A: '에이', B: '비', C: '씨', D: '디', E: '이', F: '에프', G: '쥐', H: '에이치', I: '아이', J: '제이', K: '케이', L: '엘', M: '엠', N: '엔', O: '오', P: '피', Q: '큐', R: '알', S: '에스', T: '티', U: '유', V: '브이', W: '더블유', X: '엑스', Y: '와이', Z: '지' };
  function letterStep(id, title, goal, set, lower) {
    var L = function (c) { return lower ? c.toLowerCase() : c; };
    return {
      id: id, title: title, goal: goal,
      stages: [
        function () { var c = pick(set); return m({ prompt: '잘 듣고 알맞은 글자를 골라 봐.', speak: c, hint: NAME[c], options: [L(c)].concat(others(set, [c], 2).map(L)), explain: L(c) + ' 는 "' + NAME[c] + '"라고 읽어요.', key: '알파벳 ' + L(c) }); },
        function () { var c = pick(set); return m({ prompt: '이 글자의 이름은?', visual: card(L(c)), options: [NAME[c]].concat(others(set, [c], 2).map(function (x) { return NAME[x]; })), explain: L(c) + ' = ' + NAME[c], key: '알파벳 ' + L(c) }); },
        function () { var c = pick(set); return txt({ prompt: '듣고 ' + (lower ? '소문자' : '대문자') + '로 써 봐.', speak: c, hint: NAME[c], answer: L(c), exact: true, explain: '"' + NAME[c] + '" → ' + L(c), key: '알파벳 ' + L(c) }); },
        function () {
          return m({ monster: M, claim: lower ? '"a"랑 "A"는 다른 글자야!' : '"O"와 "Q"는 똑같은 글자야!', prompt: '몬스터 말이 맞을까?',
            options: lower ? ['아니야. a는 A의 소문자야. 이름도 소리도 같아', '맞아, 완전히 다른 글자야', 'a는 숫자야'] : ['아니야. Q는 O에 꼬리가 달려 있어', '맞아, 똑같아', 'Q는 소문자야'],
            explain: lower ? '대문자와 소문자는 모양만 다른 같은 글자예요.' : '비슷하게 생긴 글자는 작은 차이를 잘 봐요.', key: '알파벳' });
        }
      ],
      review: function () { var c = pick(set); return m({ prompt: '잘 듣고 알맞은 글자를 골라 봐.', speak: c, hint: NAME[c], options: [L(c)].concat(others(set, [c], 2).map(L)), key: '알파벳 ' + L(c) }); }
    };
  }
  var alpha = [
    letterStep('a1', '대문자 A부터 M까지', 'A B C ... M 대문자의 모양과 이름', UP.slice(0, 13), false),
    letterStep('a2', '대문자 N부터 Z까지', 'N O P ... Z 대문자의 모양과 이름', UP.slice(13), false),
    letterStep('a3', '소문자 a부터 z까지', '작은 글자(소문자)의 모양과 이름', UP, true),
    {
      id: 'a4', title: '대문자와 소문자 짝꿍', goal: 'A-a, B-b처럼 짝을 찾아요',
      stages: [
        function () { var i = rnd(0, 25); return m({ prompt: '"' + UP[i] + '"의 소문자는?', visual: card(UP[i] + ' → ?'), options: [LOW[i]].concat(others(LOW, [LOW[i]], 2)), explain: UP[i] + ' - ' + LOW[i], key: '대소문자' }); },
        function () { var i = rnd(0, 25); return m({ prompt: '"' + LOW[i] + '"의 대문자는?', visual: card(LOW[i] + ' → ?'), options: [UP[i]].concat(others(UP, [UP[i]], 3)), explain: LOW[i] + ' - ' + UP[i], key: '대소문자' }); },
        function () { var i = rnd(0, 25), up = Math.random() < 0.5; return txt({ prompt: (up ? '"' + LOW[i] + '"의 대문자' : '"' + UP[i] + '"의 소문자') + '를 써 봐.', visual: card(up ? LOW[i] : UP[i]), answer: up ? UP[i] : LOW[i], exact: true, explain: UP[i] + ' - ' + LOW[i], key: '대소문자' }); },
        function () {
          return m({ monster: M, claim: '"b"의 대문자는 "D"야!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. b의 대문자는 B야. d의 대문자가 D야', '맞는 말이야', 'b는 대문자가 없어'],
            explain: 'b와 d는 방향이 반대라서 헷갈리기 쉬워요. b는 막대 오른쪽에 배가 있어요.', key: '대소문자' });
        }
      ],
      review: function () { var i = rnd(0, 25); return m({ prompt: '"' + UP[i] + '"의 소문자는?', options: [LOW[i]].concat(others(LOW, [LOW[i]], 2)), key: '대소문자' }); }
    },
    {
      id: 'a5', title: '알파벳 차례', goal: 'A B C D ... 노래처럼 차례를 익혀요',
      stages: [
        function () { var i = rnd(0, 24); return m({ prompt: '"' + UP[i] + '" 다음 글자는?', visual: card(UP.slice(Math.max(0, i - 2), i + 1).join(' ') + ' ?'), options: [UP[i + 1]].concat(others(UP, [UP[i], UP[i + 1]], 2)), explain: UP.slice(Math.max(0, i - 2), i + 2).join(' '), key: '알파벳 차례' }); },
        function () { var i = rnd(1, 25); return m({ prompt: '"' + LOW[i] + '" 바로 앞 글자는?', options: [LOW[i - 1]].concat(others(LOW, [LOW[i], LOW[i - 1]], 2)), explain: LOW.slice(Math.max(0, i - 2), i + 1).join(' '), key: '알파벳 차례' }); },
        function () { var i = rnd(0, 21), w = LOW.slice(i, i + 4); return order({ prompt: '알파벳 차례대로 놓아 봐.', words: w, explain: w.join(' '), key: '알파벳 차례' }); },
        function () {
          return m({ monster: M, claim: 'Z 다음에는 Y가 와!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. Z가 마지막 글자야. Y 다음이 Z야', '맞아, Z 다음은 Y야', 'Z 다음은 A야'],
            explain: '알파벳은 26글자이고 A로 시작해서 Z로 끝나요.', key: '알파벳 차례' });
        }
      ],
      review: function () { var i = rnd(0, 24); return m({ prompt: '"' + UP[i] + '" 다음 글자는?', options: [UP[i + 1]].concat(others(UP, [UP[i], UP[i + 1]], 2)), key: '알파벳 차례' }); }
    }
  ];

  /* ---------- 파닉스 숲 ---------- */
  var FIRST = { b: ['bat', 'ball', 'bed', 'bus'], c: ['cat', 'cup', 'cap'], d: ['dog', 'duck', 'desk'], f: ['fish', 'fan', 'fox'], g: ['goat', 'gum', 'girl'], h: ['hat', 'hen', 'hand'], j: ['jam', 'jet', 'juice'], k: ['kite', 'king', 'key'], l: ['lion', 'leg', 'lamp'], m: ['map', 'moon', 'milk'], n: ['nut', 'net', 'nose'], p: ['pig', 'pen', 'pot'], r: ['rat', 'red', 'ring'], s: ['sun', 'sock', 'six'], t: ['top', 'ten', 'tent'], v: ['van', 'vet', 'vest'], w: ['web', 'wig', 'water'], y: ['yak', 'yes', 'yellow'], z: ['zoo', 'zip', 'zebra'] };
  var FL = Object.keys(FIRST);
  var SHORT = { a: ['cat', 'hat', 'map', 'bag', 'fan', 'jam', 'cap', 'man', 'rat', 'pan'], e: ['bed', 'hen', 'pen', 'ten', 'red', 'jet', 'leg', 'net', 'wet', 'pet'], i: ['pig', 'sit', 'big', 'fin', 'pin', 'six', 'lip', 'wig', 'hit', 'zip'], o: ['dog', 'hot', 'box', 'top', 'pot', 'fox', 'log', 'mop', 'hop', 'dot'], u: ['sun', 'cup', 'bus', 'bug', 'run', 'nut', 'hug', 'mud', 'gum', 'cut'] };
  var SAY = { a: '애', e: '에', i: '이', o: '아', u: '어' };
  function swapVowel(w, v) { return w.replace(/[aeiou]/, v); }
  function vowelStep(id, title, vs) {
    var pool = []; vs.forEach(function (v) { pool = pool.concat(SHORT[v]); });
    function vOf(w) { return w.match(/[aeiou]/)[0]; }
    return {
      id: id, title: title, goal: vs.map(function (v) { return v + ' [' + SAY[v] + ']'; }).join(', ') + ' 소리를 들어요',
      stages: [
        function () { var w = pick(pool), v = vOf(w); return m({ prompt: '잘 듣고 가운데 소리를 골라 봐.', speak: w, hint: w, options: [v].concat(others(['a', 'e', 'i', 'o', 'u'], [v], 2)), explain: w + ' 의 가운데 소리는 ' + v + ' [' + SAY[v] + ']', key: '짧은 모음 ' + v }); },
        function () { var w = pick(pool), v = vOf(w); var wrong = others(['a', 'e', 'i', 'o', 'u'], [v], 2).map(function (x) { return swapVowel(w, x); }); return m({ prompt: '들리는 낱말을 골라 봐.', speak: w, slow: true, hint: w, options: [w].concat(wrong), explain: w + ' [' + SAY[v] + ']', key: '짧은 모음 ' + v }); },
        function () { var w = pick(pool); return txt({ prompt: '잘 듣고 낱말을 써 봐.', speak: w, slow: true, hint: w.replace(/[aeiou]/, '_'), answer: w, explain: '소리를 하나씩: ' + w.split('').join('-') + ' → ' + w, key: '짧은 모음 ' + vOf(w) }); },
        function () {
          var w = pick(pool), v = vOf(w), o = others(['a', 'e', 'i', 'o', 'u'], [v], 1)[0];
          return m({ monster: M, claim: '"' + w + '"에서 ' + v + '를 ' + o + '로 바꿔도 같은 낱말이야!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. 모음 하나만 바뀌어도 ' + swapVowel(w, o) + ' 처럼 다른 소리, 다른 낱말이 돼', '맞아, 똑같은 낱말이야', '모음은 소리가 없어'],
            explain: '가운데 모음 소리를 잘 들으면 낱말을 구별할 수 있어요.', key: '짧은 모음' });
        }
      ],
      review: function () { var w = pick(pool); return m({ prompt: '들리는 낱말을 골라 봐.', speak: w, hint: w, options: [w].concat(others(['a', 'e', 'i', 'o', 'u'], [vOf(w)], 2).map(function (x) { return swapVowel(w, x); })), key: '짧은 모음 ' + vOf(w) }); }
    };
  }
  var MAGIC = [['cap', 'cape'], ['kit', 'kite'], ['hop', 'hope'], ['cub', 'cube'], ['tap', 'tape'], ['pin', 'pine'], ['not', 'note'], ['man', 'mane'], ['rid', 'ride'], ['tub', 'tube'], ['can', 'cane'], ['bit', 'bite']];
  var DIG = [['sh', ['ship', 'shop', 'fish', 'dish', 'shell']], ['ch', ['chip', 'chin', 'lunch', 'chick', 'chair']], ['th', ['this', 'bath', 'three', 'thin', 'that']]];
  var phon = [
    {
      id: 'p1', title: '첫소리 듣기', goal: 'b는 [브], m은 [므]... 글자마다 소리가 있어요',
      stages: [
        function () { var l = pick(FL), w = pick(FIRST[l]); return m({ prompt: '잘 듣고 첫소리 글자를 골라 봐.', speak: w, hint: w, options: [l].concat(others(FL, [l], 2)), explain: w + ' 는 ' + l + ' 소리로 시작해요.', key: '첫소리 ' + l }); },
        function () { var l = pick(FL), w = pick(FIRST[l]), wr = others(FL, [l], 3).map(function (x) { return pick(FIRST[x]); }); return m({ prompt: '"' + l + '" 소리로 시작하는 낱말은?', options: [w].concat(wr.slice(0, 2)), explain: w + ' 는 ' + l + ' 로 시작해요.', key: '첫소리 ' + l }); },
        function () { var l = pick(FL), w = pick(FIRST[l]); return txt({ prompt: '잘 듣고 첫 글자를 써 봐.', speak: w, hint: '_' + w.slice(1), visual: card('_' + w.slice(1)), answer: l, explain: w, key: '첫소리 ' + l }); },
        function () {
          return m({ monster: M, claim: '"cat"은 k 소리가 나니까 k로 시작해!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. c도 [크] 소리가 날 때가 있어. cat은 c로 시작해', '맞아, kat이라고 써', 'cat은 s로 시작해'],
            explain: '같은 소리를 다른 글자로 쓸 때도 있어요. cat, cup, cap은 c로 써요.', key: '첫소리 c' });
        }
      ],
      review: function () { var l = pick(FL), w = pick(FIRST[l]); return m({ prompt: '잘 듣고 첫소리 글자를 골라 봐.', speak: w, hint: w, options: [l].concat(others(FL, [l], 2)), key: '첫소리 ' + l }); }
    },
    vowelStep('p2', '짧은 a 소리 [애]', ['a']),
    vowelStep('p3', '짧은 e, i 소리', ['e', 'i']),
    vowelStep('p4', '짧은 o, u 소리', ['o', 'u']),
    {
      id: 'p5', title: '마법의 e', goal: '끝에 e가 붙으면 모음이 자기 이름 소리를 내요 (cap → cape)',
      stages: [
        function () { var p = pick(MAGIC), r = Math.random() < 0.5, w = r ? p[1] : p[0]; return m({ prompt: '들리는 낱말을 골라 봐.', speak: w, slow: true, hint: w, options: [w, r ? p[0] : p[1]], explain: p[0] + ' → ' + p[1] + ' (끝의 e는 소리 없이 앞 모음을 바꿔요)', key: '마법의 e' }); },
        function () { var p = pick(MAGIC); return m({ prompt: '"' + p[0] + '"에 e를 붙이면?', visual: card(p[0] + ' + e'), options: [p[1], p[0] + 'ee', 'e' + p[0]], explain: p[0] + ' + e = ' + p[1], key: '마법의 e' }); },
        function () { var p = pick(MAGIC), r = Math.random() < 0.5, w = r ? p[1] : p[0]; return txt({ prompt: '잘 듣고 낱말을 써 봐. e가 있을까, 없을까?', speak: w, slow: true, hint: w, answer: w, explain: w, key: '마법의 e' }); },
        function () {
          return m({ monster: M, claim: '"kite"의 끝에 있는 e는 [이]라고 읽어야 해!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. 끝의 e는 소리가 없고, 앞의 i를 [아이]로 바꿔 줘', '맞아, 카이티라고 읽어', 'e를 빼도 같은 낱말이야'],
            explain: 'kit [킷] → kite [카이트]. 끝의 e는 조용한 마법사예요.', key: '마법의 e' });
        }
      ],
      review: function () { var p = pick(MAGIC), w = pick(p); return m({ prompt: '들리는 낱말은?', speak: w, hint: w, options: [w, w === p[0] ? p[1] : p[0]], key: '마법의 e' }); }
    },
    {
      id: 'p6', title: '두 글자가 한 소리 (sh, ch, th)', goal: 'sh [쉬], ch [취], th [쓰/드]',
      stages: [
        function () { var d = pick(DIG), w = pick(d[1]); return m({ prompt: '잘 듣고 어떤 소리가 들어 있는지 골라 봐.', speak: w, hint: w, options: [d[0]].concat(DIG.filter(function (x) { return x !== d; }).map(function (x) { return x[0]; })), explain: w + ' 에는 ' + d[0] + ' 소리가 있어요.', key: d[0] }); },
        function () { var d = pick(DIG), w = pick(d[1]), wr = DIG.filter(function (x) { return x !== d; }).map(function (x) { return pick(x[1]); }); return m({ prompt: '"' + d[0] + '"가 들어 있는 낱말은?', options: [w].concat(wr), explain: w, key: d[0] }); },
        function () { var d = pick(DIG), w = pick(d[1]); return txt({ prompt: '잘 듣고 낱말을 써 봐.', speak: w, slow: true, hint: w.replace(d[0], '__'), visual: card(w.replace(d[0], '__')), answer: w, explain: w, key: d[0] }); },
        function () {
          return m({ monster: M, claim: '"ship"은 s 소리와 h 소리를 따로 내서 [스흡]이야!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. s와 h가 만나면 한 소리 [쉬]가 돼. ship [쉽]', '맞아, 따로 읽어', 'h는 소리가 없고 [십]이야'],
            explain: 'sh, ch, th는 두 글자가 합쳐서 새 소리 하나를 내요.', key: 'sh' });
        }
      ],
      review: function () { var d = pick(DIG), w = pick(d[1]); return m({ prompt: '어떤 소리가 들어 있을까?', speak: w, hint: w, options: [d[0]].concat(DIG.filter(function (x) { return x !== d; }).map(function (x) { return x[0]; })), key: d[0] }); }
    }
  ];

  /* ---------- 단어 정원 ---------- */
  function vocabStep(id, title, list, claim, visualFn) {
    var words = list.map(function (x) { return x[0]; });
    var V2 = visualFn || function (x) { return emo(x[1]); };
    function misspell(w) {
      var a = [], v = 'aeiou';
      if (w.length > 3) a.push(w.slice(0, 1) + w.slice(2, 3) + w.slice(1, 2) + w.slice(3));
      a.push(w.replace(/[aeiou]/, function (c) { return v[(v.indexOf(c) + 1) % 5]; }));
      a.push(w.length > 3 ? w.slice(0, -1) : w + w.slice(-1));
      return uniq(a.filter(function (x) { return x !== w; })).slice(0, 2);
    }
    return {
      id: id, title: title, goal: list.slice(0, 4).map(function (x) { return x[0]; }).join(', ') + ' ...',
      stages: [
        function () { var x = pick(list); return m({ prompt: '그림에 맞는 낱말은? (소리도 들어 봐)', visual: V2(x), speak: x[0], hint: x[0], options: [x[0]].concat(others(words, [x[0]], 2)), explain: x[0] + ' = ' + x[2], key: x[0] }); },
        function () { var x = pick(list), o = others(list, [x], 2); return m({ prompt: '잘 듣고 뜻을 골라 봐.', speak: x[0], hint: x[0], options: [x[2]].concat(o.map(function (y) { return y[2]; })), explain: x[0] + ' = ' + x[2], key: x[0] }); },
        function () {
          var x = pick(list);
          if (x[0].length <= 5 && Math.random() < 0.6) return txt({ prompt: '그림을 보고 영어로 써 봐.', visual: V2(x), speak: x[0], autoSpeak: false, hint: x[0].replace(/[aeiou]/g, '_'), answer: x[0], explain: x[0] + ' = ' + x[2], key: x[0] });
          return m({ prompt: '철자를 바르게 쓴 것은?', visual: V2(x), options: [x[0]].concat(misspell(x[0])), explain: x[0], key: x[0] });
        },
        function () { return m({ monster: M, claim: claim[0], prompt: '몬스터 말이 맞을까?', options: claim[1], explain: claim[2], key: title }); }
      ],
      review: function () { var x = pick(list); return m({ prompt: '그림에 맞는 낱말은?', visual: V2(x), speak: x[0], autoSpeak: false, hint: x[0], options: [x[0]].concat(others(words, [x[0]], 2)), key: x[0] }); }
    };
  }
  var ANIMALS = [['cat', '🐱', '고양이'], ['dog', '🐶', '개'], ['pig', '🐷', '돼지'], ['cow', '🐮', '소'], ['duck', '🦆', '오리'], ['fish', '🐟', '물고기'], ['bird', '🐦', '새'], ['lion', '🦁', '사자'], ['bear', '🐻', '곰'], ['frog', '🐸', '개구리'], ['rabbit', '🐰', '토끼'], ['monkey', '🐵', '원숭이']];
  var COLORS = [['red', '#E0475B', '빨간색'], ['blue', '#3A8FD9', '파란색'], ['yellow', '#FFC93D', '노란색'], ['green', '#2FA37A', '초록색'], ['pink', '#FF8FB5', '분홍색'], ['purple', '#8E73FF', '보라색'], ['orange', '#FF8A3D', '주황색'], ['black', '#1F2A44', '검은색'], ['white', '#FFFFFF', '흰색'], ['brown', '#8B5A3C', '갈색']];
  var NUMS = [['one', '1', '하나'], ['two', '2', '둘'], ['three', '3', '셋'], ['four', '4', '넷'], ['five', '5', '다섯'], ['six', '6', '여섯'], ['seven', '7', '일곱'], ['eight', '8', '여덟'], ['nine', '9', '아홉'], ['ten', '10', '열'], ['eleven', '11', '열하나'], ['twelve', '12', '열둘']];
  var FOOD = [['apple', '🍎', '사과'], ['banana', '🍌', '바나나'], ['grape', '🍇', '포도'], ['milk', '🥛', '우유'], ['bread', '🍞', '빵'], ['egg', '🥚', '달걀'], ['pizza', '🍕', '피자'], ['cake', '🍰', '케이크'], ['water', '💧', '물'], ['carrot', '🥕', '당근']];
  var BODY = [['head', '🙂', '머리'], ['eye', '👁️', '눈'], ['ear', '👂', '귀'], ['nose', '👃', '코'], ['mouth', '👄', '입'], ['hand', '✋', '손'], ['foot', '🦶', '발'], ['leg', '🦵', '다리'], ['arm', '💪', '팔'], ['tooth', '🦷', '이']];
  var SCHOOL = [['book', '📕', '책'], ['pen', '🖊️', '펜'], ['pencil', '✏️', '연필'], ['bag', '🎒', '가방'], ['desk', '🪑', '책상'], ['ruler', '📏', '자'], ['eraser', '🧽', '지우개'], ['clock', '⏰', '시계'], ['scissors', '✂️', '가위'], ['ball', '⚽', '공']];
  var words = [
    vocabStep('w1', '동물', ANIMALS, ['"pig"는 개라는 뜻이야!', ['아니야. pig는 돼지야. 개는 dog야', '맞아, pig는 개야', 'pig는 고양이야'], 'pig 🐷 = 돼지, dog 🐶 = 개']),
    vocabStep('w2', '색깔', COLORS, ['"blue"는 빨간색이야!', ['아니야. blue는 파란색이야. 빨간색은 red야', '맞아, blue는 빨간색이야', 'blue는 노란색이야'], 'blue = 파란색, red = 빨간색'], function (x) { return '<div class="center"><span class="swatch" style="background:' + x[1] + '"></span></div>'; }),
    vocabStep('w3', '숫자 1부터 12까지', NUMS, ['"two"랑 "too"랑 "to"는 모두 숫자 2야!', ['아니야. 소리는 비슷해도 숫자 2는 two야', '맞아, 셋 다 숫자 2야', '숫자 2는 tree야'], '소리가 같아도 철자가 다르면 뜻이 달라요. 숫자 2 = two'], function (x) { return '<div class="emo num">' + x[1] + '</div>'; }),
    vocabStep('w4', '과일과 음식', FOOD, ['"apple"은 바나나야!', ['아니야. apple은 사과야. 바나나는 banana야', '맞아, apple은 바나나야', 'apple은 포도야'], 'apple 🍎 = 사과']),
    vocabStep('w5', '우리 몸', BODY, ['"ear"는 눈이라는 뜻이야!', ['아니야. ear는 귀야. 눈은 eye야', '맞아, ear는 눈이야', 'ear는 코야'], 'ear 👂 = 귀, eye 👁️ = 눈']),
    vocabStep('w6', '학교 물건', SCHOOL, ['"pen"과 "pencil"은 똑같은 거야!', ['아니야. pen은 펜, pencil은 연필이야', '맞아, 똑같아', 'pencil은 지우개야'], 'pen 🖊️ = 펜, pencil ✏️ = 연필'])
  ];

  /* ---------- 표현 광장 ---------- */
  function exprStep(id, title, goal, items, claim) {
    // items: [영어, 뜻, 알맞은 대답, 틀린 대답들]
    return {
      id: id, title: title, goal: goal,
      stages: [
        function () { var x = pick(items), o = others(items, [x], 2); return m({ prompt: '잘 듣고 뜻을 골라 봐.', speak: x[0], hint: x[0], visual: card(x[0]), options: [x[1]].concat(o.map(function (y) { return y[1]; })), explain: x[0] + ' = ' + x[1], key: x[0] }); },
        function () { var x = pick(items); return m({ prompt: '이렇게 말하면 뭐라고 대답할까?', speak: x[0], hint: x[0], visual: card(x[0]), options: [x[2]].concat(x[3]), explain: x[0] + ' → ' + x[2], key: x[0] }); },
        function () { var x = pick(items), s = Math.random() < 0.5 ? x[0] : x[2]; var ws = s.split(' '); if (ws.length < 2) { s = x[0]; ws = s.split(' '); } if (ws.length < 2) return m({ prompt: '"' + x[1] + '"를 영어로 하면?', options: [x[0]].concat(others(items, [x], 2).map(function (y) { return y[0]; })), explain: x[0] + ' = ' + x[1], key: x[0] }); return order({ prompt: '듣고 낱말 카드를 차례대로 놓아 봐.', speak: s, hint: s, words: ws, explain: s, key: x[0] }); },
        function () { return m({ monster: M, claim: claim[0], prompt: '몬스터 말이 맞을까?', options: claim[1], explain: claim[2], key: title }); }
      ],
      review: function () { var x = pick(items); return m({ prompt: '대답으로 알맞은 것은?', speak: x[0], hint: x[0], visual: card(x[0]), options: [x[2]].concat(x[3]), key: x[0] }); }
    };
  }
  var expr = [
    exprStep('e1', '인사하기', 'Hello! Good morning! Goodbye!', [
      ['Hello!', '안녕! (만났을 때)', 'Hi!', ['Goodbye!', 'Thank you.']],
      ['Good morning!', '좋은 아침!', 'Good morning!', ['Good night!', 'I am sorry.']],
      ['Goodbye!', '잘 가! (헤어질 때)', 'Bye! See you!', ['Hello!', 'Nice to meet you.']],
      ['Nice to meet you.', '만나서 반가워.', 'Nice to meet you, too.', ['Good night.', 'I am fine.']],
      ['Good night!', '잘 자!', 'Good night!', ['Good morning!', 'Hello!']],
      ['See you tomorrow!', '내일 보자!', 'See you!', ['Nice to meet you.', 'Yes, I do.']]
    ], ['아침에 학교에서 친구를 만나면 "Good night!"이라고 해!', ['아니야. 아침에는 "Good morning!"이나 "Hello!"라고 해', '맞아, Good night!이 맞아', '"Goodbye!"라고 해'], 'Good night은 밤에 잘 자라고 할 때 써요.']),
    exprStep('e2', '이름과 나이', "What's your name? I'm Woojin.", [
      ["What's your name?", '네 이름은 뭐니?', "I'm Woojin.", ["I'm ten.", "I'm fine."]],
      ['How old are you?', '너는 몇 살이니?', "I'm ten years old.", ["I'm Woojin.", 'Yes, I can.']],
      ['Who is he?', '그는 누구니?', 'He is my friend.', ["I'm nine.", 'It is a dog.']],
      ['Are you Woojin?', '네가 우진이니?', 'Yes, I am.', ['Yes, I can.', 'It is red.']]
    ], ['"How old are you?"라고 물으면 "I\'m Woojin."이라고 대답해!', ['아니야. 나이를 물었으니까 "I\'m ten."처럼 대답해', '맞아, 이름을 말하면 돼', '"Thank you."라고 해'], 'How old = 몇 살, What\'s your name = 이름이 뭐니']),
    exprStep('e3', '기분 말하기', "How are you? I'm happy.", [
      ['How are you?', '어떻게 지내니? / 기분 어때?', "I'm fine, thank you.", ['Nice to meet you.', "I'm ten."]],
      ["I'm happy.", '나는 행복해. 😊', "That's great!", ["I'm sorry.", 'Good night.']],
      ["I'm sad.", '나는 슬퍼. 😢', "Oh, I'm sorry.", ["That's great!", 'Me too, yay!']],
      ["I'm hungry.", '나는 배고파.', "Let's eat!", ["Let's sleep!", 'Good morning.']],
      ["I'm tired.", '나는 피곤해.', 'Take a rest.', ["Let's run!", 'Nice to meet you.']]
    ], ['친구가 "I\'m sad."라고 하면 "That\'s great!"이라고 해!', ['아니야. 슬픈 친구에게는 "Oh, I\'m sorry."라고 위로해', '맞아, That\'s great!이 좋아', '"Good night!"이라고 해'], "sad = 슬픈. That's great!은 좋은 일이 있을 때 써요."]),
    exprStep('e4', '고마워, 미안해', "Thank you. You're welcome.", [
      ['Thank you.', '고마워.', "You're welcome.", ["I'm sorry.", 'Goodbye.']],
      ["I'm sorry.", '미안해.', "That's okay.", ["You're welcome.", 'Nice to meet you.']],
      ['Here you are.', '여기 있어.', 'Thank you.', ['Good night.', "I'm ten."]],
      ['Excuse me.', '실례합니다.', 'Yes?', ['Me too.', 'Good night.']]
    ], ['친구가 "Thank you."라고 하면 "I\'m sorry."라고 대답해!', ['아니야. "You\'re welcome." (천만에)이라고 대답해', '맞아, I\'m sorry가 맞아', '"Thank you."라고 다시 말해야 해'], "Thank you → You're welcome. I'm sorry → That's okay."]),
    exprStep('e5', '좋아하는 것 묻기', 'Do you like pizza? Yes, I do.', [
      ['Do you like pizza?', '피자 좋아하니?', 'Yes, I do.', ['Yes, I am.', "I'm ten."]],
      ['Do you like cats?', '고양이 좋아하니?', "No, I don't.", ['No, I am not happy.', 'Thank you.']],
      ['What color do you like?', '무슨 색을 좋아하니?', 'I like blue.', ['Yes, I do.', "I'm nine."]],
      ['What animal do you like?', '무슨 동물을 좋아하니?', 'I like dogs.', ['I like red.', "You're welcome."]],
      ['Do you like soccer?', '축구 좋아하니?', 'Yes, I do.', ['Yes, I can swim.', 'Good morning.']]
    ], ['"Do you like apples?"에 "Yes, I am."이라고 대답해!', ['아니야. Do로 물으면 "Yes, I do." / "No, I don\'t."로 대답해', '맞아, Yes, I am.이 맞아', '"I like blue."라고 해'], 'Do you ...? → Yes, I do. / No, I don\'t.'])
  ];

  /* ---------- 문장 다리 ---------- */
  var THIS = ANIMALS.slice(0, 8).concat(FOOD.slice(0, 4), SCHOOL.slice(0, 4));
  var CAN = [['swim', '🏊', '수영하다'], ['run', '🏃', '달리다'], ['jump', '🤸', '뛰어오르다'], ['dance', '💃', '춤추다'], ['sing', '🎤', '노래하다'], ['cook', '🍳', '요리하다'], ['ride a bike', '🚲', '자전거를 타다'], ['read', '📖', '읽다']];
  var ADJ = [['big', '크다'], ['small', '작다'], ['hot', '뜨겁다'], ['cold', '차갑다'], ['long', '길다'], ['short', '짧다'], ['fast', '빠르다'], ['slow', '느리다']];
  var ADJ_EX = [['🐘', 'big', 'small', 'The elephant is big.'], ['🐭', 'small', 'big', 'The mouse is small.'], ['🔥', 'hot', 'cold', 'The fire is hot.'], ['🧊', 'cold', 'hot', 'The ice is cold.'], ['🐢', 'slow', 'fast', 'The turtle is slow.'], ['🐆', 'fast', 'slow', 'The cheetah is fast.'], ['🦒', 'long', 'short', 'The neck is long.']];
  var sent = [
    {
      id: 'n1', title: 'This is a ...', goal: '"이것은 ~이야"를 영어로 말해요',
      stages: [
        function () { var x = pick(THIS); return m({ prompt: '그림을 보고 알맞은 문장을 골라 봐.', visual: emo(x[1]), speak: 'This is a ' + x[0] + '.', autoSpeak: false, hint: 'This is a ' + x[0] + '.', options: ['This is a ' + x[0] + '.'].concat(others(THIS, [x], 2).map(function (y) { return 'This is a ' + y[0] + '.'; })), explain: 'This is a ' + x[0] + '. = 이것은 ' + x[2] + '이야.', key: 'This is' }); },
        function () { var x = pick(THIS); return m({ prompt: '"이것은 ' + x[2] + '이야."를 영어로 하면?', visual: emo(x[1]), options: ['This is a ' + x[0] + '.', 'This a is ' + x[0] + '.', 'Is this a ' + x[0] + '.'], explain: 'This is a ' + x[0] + '.', key: 'This is' }); },
        function () { var x = pick(THIS); return order({ prompt: '그림을 보고 문장을 만들어 봐.', visual: emo(x[1]), speak: 'This is a ' + x[0] + '.', autoSpeak: false, words: ['This', 'is', 'a', x[0] + '.'], explain: 'This is a ' + x[0] + '.', key: 'This is' }); },
        function () { return m({ monster: M, claim: '"This is dog."이라고 말해도 돼!', prompt: '빠진 것은?', options: ['"a"가 빠졌어. This is a dog.', '빠진 게 없어', '"is"를 빼야 해'], explain: '하나를 말할 때는 앞에 a를 붙여요.', key: 'This is' }); }
      ],
      review: function () { var x = pick(THIS); return order({ prompt: '문장을 만들어 봐.', visual: emo(x[1]), words: ['This', 'is', 'a', x[0] + '.'], key: 'This is' }); }
    },
    {
      id: 'n2', title: 'I can ...', goal: '"나는 ~할 수 있어"를 말해요',
      stages: [
        function () { var x = pick(CAN); return m({ prompt: '잘 듣고 그림에 맞는 문장을 골라 봐.', visual: emo(x[1]), speak: 'I can ' + x[0] + '.', hint: 'I can ' + x[0] + '.', options: ['I can ' + x[0] + '.'].concat(others(CAN, [x], 2).map(function (y) { return 'I can ' + y[0] + '.'; })), explain: 'I can ' + x[0] + '. = 나는 ' + x[2] + ' 수 있어.', key: 'I can' }); },
        function () { var x = pick(CAN); return m({ prompt: '"Can you ' + x[0] + '?"에 알맞은 대답은?', speak: 'Can you ' + x[0] + '?', hint: 'Can you ' + x[0] + '?', visual: emo(x[1]), options: ['Yes, I can.', 'Yes, I do.', 'Yes, I am.'], explain: 'Can you ...? → Yes, I can. / No, I can\'t.', key: 'I can' }); },
        function () { var x = pick(CAN); var s = (Math.random() < 0.5 ? 'I can ' : 'Can you ') + x[0] + (Math.random() < 0.5 ? '.' : ''); s = s.indexOf('Can') === 0 ? s.replace(/\.?$/, '?') : s.replace(/\.?$/, '.'); return order({ prompt: '듣고 낱말 카드를 차례대로 놓아 봐.', speak: s, hint: s, visual: emo(x[1]), words: s.split(' '), explain: s, key: 'I can' }); },
        function () { return m({ monster: M, claim: '"I can swims."라고 써야 해!', prompt: '몬스터 말이 맞을까?', options: ['아니야. can 뒤에는 원래 모양 그대로: I can swim.', '맞아, swims가 맞아', '"I swim can."이 맞아'], explain: 'can 다음에는 s를 붙이지 않아요.', key: 'I can' }); }
      ],
      review: function () { var x = pick(CAN); return m({ prompt: '그림에 맞는 문장은?', visual: emo(x[1]), options: ['I can ' + x[0] + '.'].concat(others(CAN, [x], 2).map(function (y) { return 'I can ' + y[0] + '.'; })), key: 'I can' }); }
    },
    {
      id: 'n3', title: 'I like ... / I have ...', goal: '좋아하는 것, 가진 것을 말해요',
      stages: [
        function () { var x = pick(FOOD.concat(ANIMALS.slice(0, 6))); var lk = Math.random() < 0.5; var s = (lk ? 'I like ' : 'I have ') + (lk ? x[0] + (x[0] === 'milk' || x[0] === 'water' || x[0] === 'bread' || x[0] === 'fish' ? '' : 's') : 'a ' + x[0]) + '.'; s = s.replace('a apple', 'an apple').replace('a egg', 'an egg'); return m({ prompt: '잘 듣고 뜻을 골라 봐.', speak: s, hint: s, visual: emo(x[1]), options: [lk ? '나는 ' + x[2] + '을(를) 좋아해.' : '나는 ' + x[2] + '을(를) 가지고 있어.', lk ? '나는 ' + x[2] + '을(를) 가지고 있어.' : '나는 ' + x[2] + '을(를) 좋아해.'], explain: 'like = 좋아하다, have = 가지고 있다', key: 'like/have' }); },
        function () { var x = pick(SCHOOL.slice(0, 6)); return m({ prompt: '"나는 ' + x[2] + '을(를) 가지고 있어."를 영어로 하면?', visual: emo(x[1]), options: ['I have a ' + x[0] + '.', 'I like a ' + x[0] + '.', 'I am a ' + x[0] + '.'], explain: 'have = 가지고 있다', key: 'like/have' }); },
        function () { var x = pick(ANIMALS.slice(0, 8)); var lk = Math.random() < 0.5; var ws = lk ? ['I', 'like', x[0] + (x[0] === 'fish' ? '.' : 's.')] : ['I', 'have', 'a', x[0] + '.']; return order({ prompt: '듣고 문장을 만들어 봐.', speak: ws.join(' '), hint: ws.join(' '), visual: emo(x[1]), words: ws, explain: ws.join(' '), key: 'like/have' }); },
        function () { return m({ monster: M, claim: '"I like apple."이라고 말하면 사과를 좋아한다는 뜻이야!', prompt: '더 자연스럽게 말하면?', options: ['I like apples. 좋아하는 것은 보통 여러 개(-s)로 말해', 'I like a apple.', 'I apple like.'], explain: '좋아하는 것을 말할 때는 apples, dogs처럼 s를 붙여요.', key: 'like/have' }); }
      ],
      review: function () { var x = pick(SCHOOL.slice(0, 6)); return m({ prompt: '"나는 ' + x[2] + '을(를) 가지고 있어."는?', visual: emo(x[1]), options: ['I have a ' + x[0] + '.', 'I like a ' + x[0] + '.'], key: 'like/have' }); }
    },
    {
      id: 'n4', title: 'It is big!', goal: '크다, 작다, 뜨겁다처럼 모습을 말해요',
      stages: [
        function () { var a = pick(ADJ); return m({ prompt: '잘 듣고 뜻을 골라 봐.', speak: a[0], hint: a[0], visual: card(a[0]), options: [a[1]].concat(others(ADJ.map(function (x) { return x[1]; }), [a[1]], 2)), explain: a[0] + ' = ' + a[1], key: a[0] }); },
        function () { var x = pick(ADJ_EX); return m({ prompt: '그림에 알맞은 말은?', visual: emo(x[0]), options: ['It is ' + x[1] + '.', 'It is ' + x[2] + '.'], explain: x[3], key: x[1] }); },
        function () { var x = pick(ADJ_EX); return order({ prompt: '듣고 문장을 만들어 봐.', speak: x[3], hint: x[3], visual: emo(x[0]), words: x[3].split(' '), explain: x[3], key: x[1] }); },
        function () { return m({ monster: M, claim: '"It big."이라고 해도 돼!', prompt: '빠진 것은?', options: ['"is"가 빠졌어. It is big.', '빠진 게 없어', '"a"가 빠졌어. It a big.'], explain: '영어 문장에는 is, am, are 같은 말이 꼭 필요해요.', key: 'It is' }); }
      ],
      review: function () { var x = pick(ADJ_EX); return m({ prompt: '그림에 알맞은 말은?', visual: emo(x[0]), options: ['It is ' + x[1] + '.', 'It is ' + x[2] + '.'], key: x[1] }); }
    }
  ];

  /* ---------- 문법 성 ---------- */
  var AN = ['apple', 'egg', 'orange', 'ant', 'umbrella', 'elephant', 'owl', 'ice cream'];
  var AA = ['cat', 'dog', 'banana', 'book', 'pen', 'bag', 'ball', 'cake', 'lion', 'pig'];
  var PL = [['cat', 'cats', '🐱'], ['dog', 'dogs', '🐶'], ['apple', 'apples', '🍎'], ['book', 'books', '📕'], ['pen', 'pens', '🖊️'], ['ball', 'balls', '⚽'], ['egg', 'eggs', '🥚'], ['car', 'cars', '🚗'], ['star', 'stars', '⭐'], ['bus', 'buses', '🚌'], ['box', 'boxes', '📦']];
  var BE = [['I', 'am', 'happy'], ['You', 'are', 'tall'], ['He', 'is', 'my dad'], ['She', 'is', 'my mom'], ['It', 'is', 'a cat'], ['We', 'are', 'friends'], ['They', 'are', 'students']];
  var CAPS = [['I like dogs.', 'i like dogs.'], ['My name is Woojin.', 'my name is woojin.'], ['It is hot.', 'it is hot'], ['I can swim.', 'I can swim'], ['This is my bag.', 'this is my bag'], ['We are friends.', 'we are friends.']];
  var PREP = [['on', '위에', 'The cat is on the box.'], ['in', '안에', 'The cat is in the box.'], ['under', '아래에', 'The cat is under the box.']];
  function prepPic(p) {
    var cat = '<span class="pp-cat">🐱</span>', box = '<span class="pp-box">📦</span>';
    var pos = p === 'on' ? 'top:-6px' : p === 'under' ? 'top:78px' : 'top:30px;transform:translateX(-50%) scale(.6)';
    return '<div class="pp"><span class="pp-box">📦</span><span class="pp-cat" style="' + pos + '">🐱</span></div>';
  }
  var gram = [
    {
      id: 'g1', title: 'a와 an', goal: 'a, e, i, o, u 소리로 시작하면 an을 써요',
      stages: [
        function () { var useAn = Math.random() < 0.5, w = pick(useAn ? AN : AA); return m({ prompt: '빈칸에 알맞은 말은?', visual: card('___ ' + w), options: [useAn ? 'an' : 'a', useAn ? 'a' : 'an'], explain: (useAn ? 'an ' : 'a ') + w + (useAn ? ' (모음 소리로 시작해요)' : ''), key: 'a/an' }); },
        function () { var w = pick(AN), w2 = pick(AA); var r = Math.random() < 0.5; return m({ prompt: '바르게 쓴 것은?', options: r ? ['an ' + w, 'a ' + w] : ['a ' + w2, 'an ' + w2], explain: 'an은 a, e, i, o, u 소리 앞에서 써요.', key: 'a/an' }); },
        function () { var useAn = Math.random() < 0.5, w = pick(useAn ? AN : AA); return txt({ prompt: '빈칸에 a 또는 an을 써 봐.', visual: card('I have ___ ' + w + '.'), answer: useAn ? 'an' : 'a', explain: 'I have ' + (useAn ? 'an ' : 'a ') + w + '.', key: 'a/an' }); },
        function () { return m({ monster: M, claim: '"a apple"이라고 써야 해!', prompt: '몬스터 말이 맞을까?', options: ['아니야. apple은 a 소리로 시작해서 an apple이야', '맞아, a apple이 맞아', 'the apple만 써야 해'], explain: 'a apple은 [어 애플]로 발음이 끊겨서, 부드럽게 an apple이라고 해요.', key: 'a/an' }); }
      ],
      review: function () { var useAn = Math.random() < 0.5, w = pick(useAn ? AN : AA); return m({ prompt: '빈칸에 알맞은 말은?', visual: card('___ ' + w), options: [useAn ? 'an' : 'a', useAn ? 'a' : 'an'], key: 'a/an' }); }
    },
    {
      id: 'g2', title: '여러 개일 때 -s', goal: 'one cat, two cats',
      stages: [
        function () { var p = pick(PL), n = rnd(2, 5); return m({ prompt: '그림에 맞는 말은?', visual: emo(new Array(n + 1).join(p[2])), options: [['', '', 'two', 'three', 'four', 'five'][n] + ' ' + p[1], ['', '', 'two', 'three', 'four', 'five'][n] + ' ' + p[0]], explain: '두 개 이상이면 끝에 s(es)를 붙여요: ' + p[1], key: '-s' }); },
        function () { var p = pick(PL); return m({ prompt: '"' + p[0] + '"이(가) 여러 개면?', options: [p[1]].concat(uniq([p[0] + 'es', p[0] + 'ies', p[0] + 's'].filter(function (x) { return x !== p[1]; })).slice(0, 2)), explain: p[0] + ' → ' + p[1] + (p[1].slice(-2) === 'es' ? ' (s, x로 끝나면 es)' : ''), key: '-s' }); },
        function () { var p = pick(PL.slice(0, 9)), n = rnd(2, 4); var nw = ['', '', 'two', 'three', 'four'][n]; return txt({ prompt: '그림을 보고 빈칸을 채워 봐.', visual: emo(new Array(n + 1).join(p[2])) + card(nw + ' ______'), answer: p[1], explain: nw + ' ' + p[1], key: '-s' }); },
        function () { return m({ monster: M, claim: '"three dog"라고 해도 돼!', prompt: '몬스터 말이 맞을까?', options: ['아니야. 여러 마리니까 three dogs야', '맞아, three dog가 맞아', 'three doges야'], explain: '둘 이상일 때는 낱말 끝에 s를 붙여요.', key: '-s' }); }
      ],
      review: function () { var p = pick(PL); return m({ prompt: '"' + p[0] + '"이(가) 여러 개면?', options: [p[1], p[0]], key: '-s' }); }
    },
    {
      id: 'g3', title: 'I am / You are / He is', goal: '누구냐에 따라 am, are, is를 골라요',
      stages: [
        function () { var b = pick(BE); return m({ prompt: '빈칸에 알맞은 말은?', visual: card(b[0] + ' ___ ' + b[2] + '.'), options: [b[1]].concat(['am', 'are', 'is'].filter(function (x) { return x !== b[1]; })), explain: 'I → am, You/We/They → are, He/She/It → is', key: 'be동사' }); },
        function () { var b = pick(BE); return m({ prompt: '바른 문장은?', options: [b[0] + ' ' + b[1] + ' ' + b[2] + '.'].concat(['am', 'are', 'is'].filter(function (x) { return x !== b[1]; }).map(function (x) { return b[0] + ' ' + x + ' ' + b[2] + '.'; })), explain: b[0] + ' ' + b[1] + ' ...', key: 'be동사' }); },
        function () { var b = pick(BE); if (Math.random() < 0.5) return txt({ prompt: '빈칸에 am, are, is 중 하나를 써 봐.', visual: card(b[0] + ' ___ ' + b[2] + '.'), answer: b[1], explain: b[0] + ' ' + b[1] + ' ' + b[2] + '.', key: 'be동사' }); return order({ prompt: '문장을 만들어 봐.', speak: b[0] + ' ' + b[1] + ' ' + b[2] + '.', hint: b[0] + ' ' + b[1] + ' ' + b[2] + '.', words: [b[0], b[1]].concat((b[2] + '.').split(' ')), explain: b[0] + ' ' + b[1] + ' ' + b[2] + '.', key: 'be동사' }); },
        function () { return m({ monster: M, claim: '"I is happy."라고 써도 돼!', prompt: '몬스터 말이 맞을까?', options: ['아니야. I 다음에는 항상 am: I am happy.', '맞아, I is happy.', '"I are happy."가 맞아'], explain: 'I와 짝꿍은 am이에요.', key: 'be동사' }); }
      ],
      review: function () { var b = pick(BE); return m({ prompt: '빈칸에 알맞은 말은?', visual: card(b[0] + ' ___ ' + b[2] + '.'), options: [b[1]].concat(['am', 'are', 'is'].filter(function (x) { return x !== b[1]; })), key: 'be동사' }); }
    },
    {
      id: 'g4', title: '대문자와 마침표', goal: '문장은 대문자로 시작해서 마침표로 끝나요. I는 늘 대문자!',
      stages: [
        function () { var c = pick(CAPS); return m({ prompt: '바르게 쓴 문장은?', options: [c[0], c[1]], explain: '첫 글자는 대문자, 끝에는 마침표(.)를 써요. 이름과 I도 대문자!', key: '대문자' }); },
        function () { var c = pick(CAPS); return m({ prompt: '바르게 쓴 문장은?', options: [c[0], c[1], c[0].replace('.', '')].filter(function (x, i, a) { return a.indexOf(x) === i; }), explain: c[0], key: '대문자' }); },
        function () { var c = pick(CAPS); return txt({ prompt: '바르게 고쳐 써 봐. (대문자와 마침표!)', visual: card(c[1]), answer: c[0], exact: true, explain: c[0], key: '대문자' }); },
        function () { return m({ monster: M, claim: '"i like pizza."처럼 i는 소문자로 써도 돼!', prompt: '몬스터 말이 맞을까?', options: ['아니야. "나"를 뜻하는 I는 언제나 대문자야: I like pizza.', '맞아, 소문자도 괜찮아', '문장 끝에만 대문자를 써'], explain: 'I는 문장 어디에 있든 대문자로 써요.', key: '대문자' }); }
      ],
      review: function () { var c = pick(CAPS); return m({ prompt: '바르게 쓴 문장은?', options: [c[0], c[1]], key: '대문자' }); }
    },
    {
      id: 'g5', title: 'in / on / under', goal: '어디에 있는지 말해요',
      stages: [
        function () { var p = pick(PREP); return m({ prompt: '고양이는 어디에 있을까?', visual: prepPic(p[0]), options: [p[0]].concat(PREP.filter(function (x) { return x !== p; }).map(function (x) { return x[0]; })), explain: p[0] + ' = ' + p[1], key: 'in/on/under' }); },
        function () { var p = pick(PREP); return m({ prompt: '그림에 맞는 문장은?', visual: prepPic(p[0]), speak: p[2], autoSpeak: false, hint: p[2], options: [p[2]].concat(PREP.filter(function (x) { return x !== p; }).map(function (x) { return x[2]; })), explain: p[2], key: 'in/on/under' }); },
        function () { var p = pick(PREP); return order({ prompt: '그림을 보고 문장을 만들어 봐.', visual: prepPic(p[0]), words: p[2].split(' '), explain: p[2], key: 'in/on/under' }); },
        function () { return m({ monster: M, claim: '"under"는 위에라는 뜻이야!', prompt: '몬스터 말이 맞을까?', options: ['아니야. under는 아래에, on이 위에야', '맞아, under는 위에야', 'under는 안에야'], explain: 'in = 안에, on = 위에, under = 아래에', key: 'in/on/under' }); }
      ],
      review: function () { var p = pick(PREP); return m({ prompt: '고양이는 어디에?', visual: prepPic(p[0]), options: [p[0]].concat(PREP.filter(function (x) { return x !== p; }).map(function (x) { return x[0]; })), key: 'in/on/under' }); }
    }
  ];

  C.addRegions('eng', [
    { id: 'ealpha', name: '알파벳 마을', requires: null, monster: 'rock', x: 15, y: 80, steps: alpha },
    { id: 'ephon', name: '파닉스 숲', requires: 'ealpha', monster: 'leaf', x: 36, y: 58, steps: phon },
    { id: 'eword', name: '단어 정원', requires: 'ealpha', monster: 'flame', x: 16, y: 32, steps: words },
    { id: 'eexpr', name: '표현 광장', requires: 'eword', monster: 'eye', x: 46, y: 20, steps: expr },
    { id: 'esent', name: '문장 다리', requires: 'eexpr', monster: 'wave', x: 66, y: 46, steps: sent },
    { id: 'egram', name: '문법 성', requires: 'esent', monster: 'guide', x: 84, y: 24, steps: gram }
  ], ['듣고 보기', '골라보기', '직접 해보기', '왜 그럴까?']);
})();
