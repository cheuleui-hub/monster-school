/* 국어 동: 초등 3학년 수준 낱말, 국어사전, 맞춤법, 띄어쓰기, 문장
   각 계단은 4단계: 살펴보기 → 골라보기 → 직접 해보기 → 왜 그럴까? */
(function () {
  'use strict';
  var mcq = C.mcq, pick = C.pick, shuffle = C.shuffle;
  function others(pool, not, n) { return shuffle(pool.filter(function (x, i) { return not.indexOf(x) < 0 && pool.indexOf(x) === i; })).slice(0, n); }
  function card(w) { return '<div class="center"><span class="wordcard">' + w + '</span></div>'; }
  function txt(o) { o.kind = 'text'; o.lang = 'ko'; return o; }
  function blank(sentence, w) { return sentence.replace('_', '<b style="color:#2FA37A">' + (w || '○○') + '</b>'); }

  /* ---------- 낱말 숲 ---------- */
  var MIMIC = [['멍멍', '소리'], ['야옹', '소리'], ['꼬끼오', '소리'], ['쨍그랑', '소리'], ['똑똑', '소리'], ['졸졸', '소리'], ['쿵쿵', '소리'], ['개굴개굴', '소리'], ['깡충깡충', '모양'], ['엉금엉금', '모양'], ['반짝반짝', '모양'], ['살금살금', '모양'], ['뒤뚱뒤뚱', '모양'], ['데굴데굴', '모양'], ['꿈틀꿈틀', '모양'], ['방긋', '모양'], ['펄럭펄럭', '모양']];
  var MIMIC_S = [['토끼가 _ 뛰어요.', '깡충깡충'], ['거북이가 _ 기어가요.', '엉금엉금'], ['밤하늘에 별이 _ 빛나요.', '반짝반짝'], ['오리가 _ 걸어가요.', '뒤뚱뒤뚱'], ['공이 _ 굴러가요.', '데굴데굴'], ['시냇물이 _ 흘러요.', '졸졸'], ['강아지가 _ 짖어요.', '멍멍'], ['고양이가 _ 다가와요.', '살금살금'], ['아기가 _ 웃어요.', '방긋'], ['깃발이 바람에 _ 날려요.', '펄럭펄럭'], ['누군가 문을 _ 두드려요.', '똑똑'], ['접시가 _ 깨졌어요.', '쨍그랑'], ['지렁이가 _ 움직여요.', '꿈틀꿈틀'], ['개구리가 _ 울어요.', '개굴개굴']];
  var MIMIC_W = MIMIC.map(function (m) { return m[0]; });
  var ANT = [['크다', '작다'], ['길다', '짧다'], ['높다', '낮다'], ['무겁다', '가볍다'], ['덥다', '춥다'], ['빠르다', '느리다'], ['많다', '적다'], ['넓다', '좁다'], ['밝다', '어둡다'], ['깊다', '얕다'], ['기쁘다', '슬프다'], ['쉽다', '어렵다'], ['열다', '닫다'], ['입다', '벗다'], ['사다', '팔다'], ['낮', '밤'], ['위', '아래'], ['앞', '뒤'], ['시작', '끝'], ['오른쪽', '왼쪽']];
  var ANT_W = []; ANT.forEach(function (p) { ANT_W.push(p[0], p[1]); });
  var SYN = [['기쁘다', '즐겁다'], ['예쁘다', '아름답다'], ['무섭다', '두렵다'], ['길', '도로'], ['이', '치아'], ['걱정', '근심'], ['고맙다', '감사하다'], ['모두', '전부'], ['아주', '매우'], ['조금', '약간'], ['친구', '벗'], ['화나다', '성나다'], ['빠르다', '재빠르다']];
  var SYN_W = []; SYN.forEach(function (p) { SYN_W.push(p[0], p[1]); });
  var HON = [['밥', '진지'], ['집', '댁'], ['나이', '연세'], ['이름', '성함'], ['말', '말씀'], ['생일', '생신'], ['자다', '주무시다'], ['먹다', '드시다'], ['있다', '계시다'], ['아프다', '편찮으시다'], ['주다', '드리다'], ['묻다', '여쭈다']];
  var HON_S = [['할머니께서 _를 드세요.', '진지', '밥'], ['할아버지, _가 어떻게 되세요?', '연세', '나이'], ['선생님 _에 가 보았어요.', '댁', '집'], ['할머니께서 방에서 _.', '주무세요', '자요'], ['할아버지께서 거실에 _.', '계세요', '있어요'], ['오늘은 할머니 _이에요.', '생신', '생일'], ['선생님께 꽃을 _.', '드렸어요', '줬어요'], ['할아버지께서 감기로 _.', '편찮으세요', '아파요'], ['어머니께 길을 _.', '여쭈었어요', '물었어요'], ['선생님 _을 잘 들어요.', '말씀', '말']];
  var COMP = [['눈사람', '눈', '사람'], ['책가방', '책', '가방'], ['밤송이', '밤', '송이'], ['손목', '손', '목'], ['꽃밭', '꽃', '밭'], ['물고기', '물', '고기'], ['돌다리', '돌', '다리'], ['솜사탕', '솜', '사탕'], ['고무줄', '고무', '줄'], ['김밥', '김', '밥'], ['비옷', '비', '옷'], ['눈물', '눈', '물'], ['봄비', '봄', '비'], ['산불', '산', '불'], ['콧물', '코', '물']];

  var kword = [
    {
      id: 'k1', title: '흉내 내는 말', goal: '소리나 모양을 흉내 내면 글이 생생해져요',
      stages: [
        function () { var m = pick(MIMIC); return mcq({ prompt: '이 말은 무엇을 흉내 낸 말일까?', visual: card(m[0]), options: [m[1] === '소리' ? '소리를 흉내 냈어요' : '모양이나 움직임을 흉내 냈어요', m[1] === '소리' ? '모양이나 움직임을 흉내 냈어요' : '소리를 흉내 냈어요'], explain: m[0] + '은(는) ' + (m[1] === '소리' ? '귀로 듣는 소리' : '눈으로 보는 모양이나 움직임') + '를 흉내 낸 말이에요.', key: '흉내 내는 말' }); },
        function () { var s = pick(MIMIC_S); return mcq({ prompt: '빈칸에 가장 어울리는 말은?', visual: card(blank(s[0])), options: [s[1]].concat(others(MIMIC_W, [s[1]], 2)), explain: blank(s[0], s[1]), key: '흉내 내는 말' }); },
        function () { var s = pick(MIMIC_S); return mcq({ prompt: '빈칸에 가장 어울리는 말을 골라 봐.', visual: card(blank(s[0])), options: [s[1]].concat(others(MIMIC_W, [s[1]], 3)), explain: blank(s[0], s[1]), key: '흉내 내는 말' }); },
        function () {
          return mcq({ monster: 'leaf', claim: '"토끼가 뛰어요"랑 "토끼가 깡충깡충 뛰어요"는 똑같아!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. 깡충깡충이 있으면 뛰는 모습이 눈에 그려져', '맞아, 똑같아', '깡충깡충은 소리를 흉내 낸 말이야'],
            explain: '흉내 내는 말을 넣으면 모습이나 소리가 더 생생하게 느껴져요.', key: '흉내 내는 말' });
        }
      ],
      review: function () { var s = pick(MIMIC_S); return mcq({ prompt: '빈칸에 어울리는 말은?', visual: card(blank(s[0])), options: [s[1]].concat(others(MIMIC_W, [s[1]], 2)), key: '흉내 내는 말' }); }
    },
    {
      id: 'k2', title: '뜻이 반대인 낱말', goal: '크다 ↔ 작다처럼 뜻이 서로 반대인 말',
      stages: [
        function () { var p = pick(ANT); return mcq({ prompt: '"' + p[0] + '"와(과) 뜻이 반대인 말은?', visual: card(p[0] + ' ↔ ?'), options: [p[1]].concat(others(ANT_W, p, 2)), explain: p[0] + ' ↔ ' + p[1], key: '반대말' }); },
        function () { var p = pick(ANT), r = Math.random() < 0.5; var a = r ? p[1] : p[0], b = r ? p[0] : p[1]; return mcq({ prompt: '"' + a + '"의 반대말은?', options: [b].concat(others(ANT_W, p, 3)), explain: a + ' ↔ ' + b, key: '반대말' }); },
        function () { var p = pick(ANT); return txt({ prompt: '"' + p[0] + '"의 반대말을 써 봐.', visual: card(p[0] + ' ↔ ?'), answer: p[1], explain: p[0] + '의 반대말은 ' + p[1] + '이에요.', key: '반대말' }); },
        function () {
          return mcq({ monster: 'leaf', claim: '"덥다"의 반대말은 "시원하다"야!', prompt: '더 알맞은 반대말은?',
            options: ['"춥다"가 더 알맞아. 덥다 ↔ 춥다', '맞아, 시원하다가 딱 반대야', '"뜨겁다"가 반대말이야'],
            explain: '시원하다는 기분 좋게 서늘한 거예요. 덥다와 딱 반대는 춥다예요.', key: '반대말' });
        }
      ],
      review: function () { var p = pick(ANT); return mcq({ prompt: '"' + p[0] + '"의 반대말은?', options: [p[1]].concat(others(ANT_W, p, 2)), key: '반대말' }); }
    },
    {
      id: 'k3', title: '뜻이 비슷한 낱말', goal: '기쁘다 ≈ 즐겁다처럼 뜻이 비슷한 말',
      stages: [
        function () { var p = pick(SYN); return mcq({ prompt: '"' + p[0] + '"와(과) 뜻이 비슷한 말은?', visual: card(p[0] + ' ≈ ?'), options: [p[1]].concat(others(SYN_W, p, 2)), explain: p[0] + ' ≈ ' + p[1], key: '비슷한 말' }); },
        function () { var p = pick(SYN); return mcq({ prompt: '"' + p[1] + '"와(과) 뜻이 비슷한 말은?', options: [p[0]].concat(others(SYN_W, p, 3)), explain: p[1] + ' ≈ ' + p[0], key: '비슷한 말' }); },
        function () {
          var ss = [['선물을 받아서 정말 _.', '기뻤어요', '즐거웠어요', '슬펐어요'], ['꽃이 참 _.', '예뻐요', '아름다워요', '어두워요'], ['이 문제는 _ 쉬워요.', '아주', '매우', '전혀'], ['물을 _ 마셨어요.', '조금', '약간', '모두 안'], ['도와줘서 _.', '고마워요', '감사해요', '미안해요'], ['밤길이 _.', '무서워요', '두려워요', '즐거워요']];
          var s = pick(ss);
          return mcq({ prompt: '밑줄 친 말 대신 써도 뜻이 거의 같은 말은?', visual: card(blank(s[0], '<u>' + s[1] + '</u>')), options: [s[2], s[3]].concat(others(['짧아요', '높아요', '닫아요'], [], 1)), explain: s[1] + ' 대신 ' + s[2] + '을(를) 써도 뜻이 비슷해요.', key: '비슷한 말' });
        },
        function () {
          return mcq({ monster: 'leaf', claim: '"기쁘다"와 "슬프다"는 뜻이 비슷한 말이야!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. 기쁘다와 슬프다는 뜻이 반대인 말이야', '맞아, 둘 다 마음을 나타내니까 비슷해', '둘 다 모양을 흉내 낸 말이야'],
            explain: '같은 종류(마음)를 나타내도 뜻이 반대면 반대말이에요. 기쁘다와 비슷한 말은 즐겁다예요.', key: '비슷한 말' });
        }
      ],
      review: function () { var p = pick(SYN); return mcq({ prompt: '"' + p[0] + '"와(과) 뜻이 비슷한 말은?', options: [p[1]].concat(others(SYN_W, p, 2)), key: '비슷한 말' }); }
    },
    {
      id: 'k4', title: '높임말', goal: '웃어른께는 높임말을 써요',
      stages: [
        function () { var p = pick(HON); return mcq({ prompt: '"' + p[0] + '"의 높임말은?', visual: card(p[0] + ' → ?'), options: [p[1]].concat(others(HON.map(function (x) { return x[1]; }), [p[1]], 2)), explain: p[0] + '의 높임말은 ' + p[1] + '이에요.', key: '높임말' }); },
        function () { var s = pick(HON_S); return mcq({ prompt: '빈칸에 알맞은 말은?', visual: card(blank(s[0])), options: [s[1], s[2]], explain: '웃어른께는 ' + s[2] + ' 대신 ' + s[1] + '을(를) 써요.', key: '높임말' }); },
        function () { var s = pick(HON_S); return mcq({ prompt: '웃어른께 알맞은 말을 골라 봐.', visual: card(blank(s[0])), options: [s[1], s[2]].concat(others(HON_S.map(function (x) { return x[1]; }), [s[1]], 1)), explain: blank(s[0], s[1]), key: '높임말' }); },
        function () {
          return mcq({ monster: 'leaf', claim: '"할아버지가 밥을 먹어요."라고 말하면 돼!', prompt: '더 바르게 고치면?',
            options: ['할아버지께서 진지를 드세요.', '할아버지가 진지를 먹어요.', '할아버지께서 밥을 먹어.'],
            explain: '웃어른께는 "가" 대신 "께서", "밥" 대신 "진지", "먹다" 대신 "드시다"를 써요.', key: '높임말' });
        }
      ],
      review: function () { var p = pick(HON); return mcq({ prompt: '"' + p[0] + '"의 높임말은?', options: [p[1]].concat(others(HON.map(function (x) { return x[1]; }), [p[1]], 2)), key: '높임말' }); }
    },
    {
      id: 'k5', title: '두 낱말이 만나 새 낱말', goal: '눈 + 사람 = 눈사람',
      stages: [
        function () { var c = pick(COMP); return mcq({ prompt: c[1] + ' + ' + c[2] + ' = ?', visual: card(c[1] + ' + ' + c[2]), options: [c[0]].concat(others(COMP.map(function (x) { return x[0]; }), [c[0]], 2)), explain: c[1] + '과(와) ' + c[2] + '이(가) 만나 ' + c[0] + '이(가) 돼요.', key: '합친 낱말' }); },
        function () { var c = pick(COMP), wrong = others(COMP.map(function (x) { return x[2]; }), [c[2]], 2); return mcq({ prompt: '"' + c[0] + '"은(는) 어떤 두 낱말이 만났을까?', visual: card(c[0]), options: [c[1] + ' + ' + c[2]].concat(wrong.map(function (w) { return c[1] + ' + ' + w; })), explain: c[0] + ' = ' + c[1] + ' + ' + c[2], key: '합친 낱말' }); },
        function () { var c = pick(COMP); return txt({ prompt: '두 낱말을 합쳐 새 낱말을 써 봐.', visual: card(c[1] + ' + ' + c[2] + ' = ?'), answer: c[0], explain: c[1] + ' + ' + c[2] + ' = ' + c[0], key: '합친 낱말' }); },
        function () {
          return mcq({ monster: 'leaf', claim: '"코 + 물"은 "코물"이라고 써야 해!', prompt: '바르게 쓴 것은?',
            options: ['콧물', '코물', '콘물'], explain: '코와 물이 만나면 [콘물]로 소리 나서 사이시옷을 넣어 "콧물"이라고 써요. 빗물, 냇물도 같아요.', key: '합친 낱말' });
        }
      ],
      review: function () { var c = pick(COMP); return mcq({ prompt: c[1] + ' + ' + c[2] + ' = ?', options: [c[0]].concat(others(COMP.map(function (x) { return x[0]; }), [c[0]], 2)), key: '합친 낱말' }); }
    }
  ];

  /* ---------- 국어사전 도서관 ---------- */
  var CONS = 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'.split('');
  var VOW = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'.split('');
  var DICT1 = ['가방', '나비', '다리', '라면', '마음', '바다', '사과', '아기', '자두', '차례', '코끼리', '토끼', '파도', '하늘'];
  var DICT2 = [['가방', '개미', '거미', '게', '고래', '구름', '그네', '기차'], ['나비', '내일', '너구리', '노래', '누나', '느낌', '니은'], ['마당', '매미', '머리', '모자', '무지개', '미소'], ['사슴', '새우', '서랍', '소리', '수박', '시계']];
  var BASE = [['먹었다', '먹다'], ['예쁜', '예쁘다'], ['뛰어서', '뛰다'], ['잡으니', '잡다'], ['웃고', '웃다'], ['읽는', '읽다'], ['작아서', '작다'], ['높은', '높다'], ['갔다', '가다'], ['놀았다', '놀다'], ['슬퍼서', '슬프다'], ['그렸다', '그리다'], ['춥고', '춥다'], ['맑은', '맑다'], ['먹으면', '먹다'], ['달렸다', '달리다']];
  var BASE_W = BASE.map(function (b) { return b[1]; });
  function cmpKo(a, b) { return a < b ? -1 : a > b ? 1 : 0; } // 유니코드 순서 = 국어사전 순서(현대 한글)
  var MULTI = [
    ['눈', ['눈이 펑펑 내려요.', '눈사람을 만들어요.'], ['눈이 반짝반짝 빛나요.', '눈을 감고 잠들어요.']],
    ['배', ['배가 고파요.', '밥을 먹어서 배가 불러요.'], ['배를 타고 섬에 가요.', '달콤한 배를 깎아요.']],
    ['다리', ['다리가 아파서 쉬었어요.', '책상 다리가 흔들려요.'], ['강 위에 다리를 놓았어요.']],
    ['밤', ['밤하늘에 별이 떠요.', '밤에는 일찍 자요.'], ['가을에 밤을 주웠어요.', '군밤이 맛있어요.']],
    ['말', ['말이 들판을 달려요.', '말을 타 보았어요.'], ['친구에게 고운 말을 써요.', '선생님 말을 들어요.']],
    ['쓰다', ['연필로 편지를 써요.', '일기를 써요.'], ['모자를 써요.', '약이 너무 써요.']]
  ];
  function multiPick() {
    var m = pick(MULTI), groups = [m[1], m[2]].filter(function (g) { return g.length >= 2; });
    var G = pick(groups), other = G === m[1] ? m[2] : m[1], two = shuffle(G).slice(0, 2);
    return { w: m[0], s: two[0], right: two[1], wrong: other.slice(0, 2) };
  }
  var kdict = [
    {
      id: 'd1', title: '자음 차례 (ㄱ ㄴ ㄷ ...)', goal: '국어사전은 첫 자음 차례대로 실려 있어요',
      stages: [
        function () { var i = C.rnd(0, CONS.length - 2); return mcq({ prompt: '"' + CONS[i] + '" 다음에 오는 자음은?', visual: card(CONS.slice(Math.max(0, i - 2), i + 1).join(' ') + ' ?'), options: [CONS[i + 1]].concat(others(CONS, [CONS[i], CONS[i + 1]], 2)), explain: CONS.join(' '), key: '자음 차례' }); },
        function () { var w = shuffle(DICT1).slice(0, 3); var first = w.slice().sort(cmpKo)[0]; return mcq({ prompt: '국어사전에서 가장 먼저 나오는 낱말은?', options: [first].concat(w.filter(function (x) { return x !== first; })), explain: '첫 자음 차례: ' + CONS.join(' '), key: '자음 차례' }); },
        function () { var w = shuffle(DICT1).slice(0, 4); return { kind: 'order', prompt: '국어사전에 나오는 차례대로 놓아 봐.', words: w.slice().sort(cmpKo), join: ' ', explain: '자음 차례: ' + CONS.join(' '), key: '자음 차례' }; },
        function () {
          return mcq({ monster: 'leaf', claim: '"하늘"이 "가방"보다 국어사전 앞쪽에 있어!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. ㄱ이 ㅎ보다 앞이라 "가방"이 먼저야', '맞아, 하늘은 높으니까 먼저야', '둘은 같은 쪽에 있어'],
            explain: 'ㄱ은 자음 차례의 맨 앞, ㅎ은 맨 뒤예요.', key: '자음 차례' });
        }
      ],
      review: function () { var i = C.rnd(0, CONS.length - 2); return mcq({ prompt: '"' + CONS[i] + '" 다음 자음은?', options: [CONS[i + 1]].concat(others(CONS, [CONS[i], CONS[i + 1]], 2)), key: '자음 차례' }); }
    },
    {
      id: 'd2', title: '모음 차례 (ㅏ ㅐ ㅑ ...)', goal: '첫 자음이 같으면 모음 차례를 봐요',
      stages: [
        function () { var i = C.rnd(0, 6) * 2; var a = ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ']; var k = C.rnd(0, 4); return mcq({ prompt: '모음 차례에서 "' + a[k] + '" 다음에 나오는 것은? (ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ 중에서)', visual: card('ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ'), options: [a[k + 1]].concat(others(a, [a[k], a[k + 1]], 2)), explain: '기본 모음 차례: ㅏ ㅓ ㅗ ㅜ ㅡ ㅣ', key: '모음 차례' }); },
        function () { var g = pick(DICT2), w = shuffle(g).slice(0, 3), first = w.slice().sort(cmpKo)[0]; return mcq({ prompt: '국어사전에서 가장 먼저 나오는 낱말은?', options: [first].concat(w.filter(function (x) { return x !== first; })), explain: '첫 자음이 같으면 모음 차례(ㅏ ㅐ ㅑ ㅒ ㅓ ㅔ ㅕ ㅖ ㅗ ... ㅣ)를 봐요.', key: '모음 차례' }); },
        function () { var g = pick(DICT2), w = shuffle(g).slice(0, 4); return { kind: 'order', prompt: '국어사전에 나오는 차례대로 놓아 봐.', words: w.slice().sort(cmpKo), join: ' ', explain: '모음 차례: ' + VOW.join(' '), key: '모음 차례' }; },
        function () {
          return mcq({ monster: 'leaf', claim: '"기차"는 "가방"보다 앞에 있어. 기차가 더 빠르니까!', prompt: '왜 틀렸을까?',
            options: ['첫 자음이 같으면 모음을 봐야 해. ㅏ가 ㅣ보다 앞이라 가방이 먼저야', '맞는 말이야', '받침이 많은 낱말이 먼저야'],
            explain: '사전 차례는 뜻이 아니라 글자 차례로 정해요.', key: '모음 차례' });
        }
      ],
      review: function () { var g = pick(DICT2), w = shuffle(g).slice(0, 3), first = w.slice().sort(cmpKo)[0]; return mcq({ prompt: '국어사전에서 먼저 나오는 낱말은?', options: [first].concat(w.filter(function (x) { return x !== first; })), key: '모음 차례' }); }
    },
    {
      id: 'd3', title: '낱말의 기본 모양 찾기', goal: '먹었다, 먹고는 사전에서 "먹다"로 찾아요',
      stages: [
        function () { var b = pick(BASE); return mcq({ prompt: '"' + b[0] + '"을(를) 국어사전에서 찾으려면?', visual: card(b[0]), options: [b[1]].concat(others(BASE_W, [b[1]], 2)), explain: '모양이 바뀌는 낱말은 "-다"를 붙인 기본 모양으로 찾아요: ' + b[1], key: '기본형' }); },
        function () { var b = pick(BASE); return mcq({ prompt: '"' + b[0] + '"의 기본 모양은?', options: [b[1], b[0].slice(0, -1) + '다'].filter(function (x, i, a) { return a.indexOf(x) === i; }).concat(others(BASE_W, [b[1]], 2)).slice(0, 3), explain: b[0] + ' → ' + b[1], key: '기본형' }); },
        function () { var b = pick(BASE); return txt({ prompt: '국어사전에서 찾을 기본 모양을 써 봐.', visual: card(b[0] + ' → ?'), answer: b[1], explain: b[0] + '의 기본 모양은 ' + b[1] + '이에요.', key: '기본형' }); },
        function () {
          return mcq({ monster: 'leaf', claim: '"놀았다"는 국어사전에서 "놀았다"로 찾으면 돼!', prompt: '어떻게 찾아야 할까?',
            options: ['"놀다"로 찾아야 해. 바뀌지 않는 부분 "놀"에 "-다"를 붙여', '"놀았다"로 찾으면 돼', '"놀이"로 찾아야 해'],
            explain: '국어사전에는 기본 모양 "놀다"만 실려 있어요.', key: '기본형' });
        }
      ],
      review: function () { var b = pick(BASE); return mcq({ prompt: '"' + b[0] + '"의 기본 모양은?', options: [b[1]].concat(others(BASE_W, [b[1]], 2)), key: '기본형' }); }
    },
    {
      id: 'd4', title: '뜻이 여러 가지인 낱말', goal: '같은 글자라도 문장에 따라 뜻이 달라요',
      stages: [
        function () { var m = pick(MULTI); var s = pick(m[1]); return mcq({ prompt: '두 문장의 "' + m[0] + '"은(는) 뜻이 같을까?', visual: card(s + '<br>' + pick(m[2])), options: ['뜻이 달라요', '뜻이 같아요'], explain: '글자는 같아도 문장에 따라 뜻이 달라요.', key: '여러 뜻 낱말' }); },
        function () { var g = multiPick(); return mcq({ prompt: '"' + g.s + '"의 "' + g.w + '"과(와) 같은 뜻으로 쓰인 문장은?', options: [g.right].concat(g.wrong), explain: '앞뒤 말을 보면 어떤 뜻인지 알 수 있어요.', key: '여러 뜻 낱말' }); },
        function () { var g = multiPick(); return mcq({ prompt: '밑줄 친 낱말과 뜻이 같은 것을 골라 봐.', visual: card(g.s.replace(g.w, '<u>' + g.w + '</u>')), options: [g.right].concat(g.wrong), explain: '문장 속에서 뜻을 짐작해 봐요.', key: '여러 뜻 낱말' }); },
        function () {
          return mcq({ monster: 'leaf', claim: '"배를 타요"와 "배가 아파요"의 배는 같은 뜻이야!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. 타는 배는 물 위의 배, 아픈 배는 몸의 배야', '맞아, 글자가 같으니까 뜻도 같아', '둘 다 먹는 과일 배야'],
            explain: '글자가 같아도 함께 쓰인 말(타요, 아파요)을 보면 뜻을 알 수 있어요.', key: '여러 뜻 낱말' });
        }
      ],
      review: function () { var m = pick(MULTI); return mcq({ prompt: '"' + m[1][0] + '"의 "' + m[0] + '"과(와) 같은 뜻은?', options: [m[1][1] || m[1][0]].concat(m[2].slice(0, 2)), key: '여러 뜻 낱말' }); }
    }
  ];

  /* ---------- 맞춤법 마을 ---------- */
  var LINK = [['웃음', '우슴'], ['음악', '으막'], ['놀이', '노리'], ['먹어요', '머거요'], ['목욕', '모굑'], ['국어', '구거'], ['발음', '바름'], ['얼음', '어름'], ['책을', '채글'], ['손을', '소늘'], ['꽃이', '꼬치'], ['옷이', '오시'], ['밥을', '바블'], ['길이', '기리'], ['일요일', '이료일'], ['걸음', '거름']];
  var BAT = [['꽃', ['꼳', '꼿']], ['옷', ['옫', '옺']], ['숲', ['숩', '숫']], ['부엌', ['부억', '부엇']], ['밖', ['박', '밬']], ['낚시', ['낙시', '낛시']], ['닭', ['닥', '달']], ['앉아요', ['안자요', '앚아요']], ['젖소', ['젓소', '접소']], ['끝', ['끋', '끗']], ['낮', ['낟', '낫']], ['햇빛', ['햇빗', '햇빋']], ['무릎', ['무릅', '무릇']], ['깎다', ['깍다', '깟다']]];
  var BAT_S = [['_에 나비가 앉았어요.', '꽃'], ['새 _을 입었어요.', '옷'], ['_ 속에 다람쥐가 살아요.', '숲'], ['엄마가 _에서 요리해요.', '부엌'], ['_에 나가서 놀아요.', '밖'], ['아빠와 _를 했어요.', '낚시'], ['_이 꼬끼오 울어요.', '닭'], ['의자에 _.', '앉아요'], ['_가 우유를 줘요.', '젖소'], ['이야기의 _이 궁금해요.', '끝'], ['_에는 해가 떠 있어요.', '낮'], ['_이 눈부셔요.', '햇빛'], ['넘어져서 _이 까졌어요.', '무릎']];
  var CONF = [
    ['선생님이 수학을 _.', '가르쳐요', '가리켜요', '가르치다는 알려 주는 것, 가리키다는 손가락으로 집어 보이는 거예요.'],
    ['손가락으로 별을 _.', '가리켜요', '가르쳐요', '손가락으로 집어 보일 때는 가리키다예요.'],
    ['책을 _ 학교에 왔어요.', '잃어버리고', '잊어버리고', '물건이 없어지면 잃어버리다, 기억이 안 나면 잊어버리다예요.'],
    ['친구 이름을 _.', '잊어버렸어요', '잃어버렸어요', '기억이 안 날 때는 잊어버리다예요.'],
    ['퀴즈의 답을 _.', '맞혔어요', '맞췄어요', '정답을 고를 때는 맞히다, 조각을 맞게 붙일 때는 맞추다예요.'],
    ['퍼즐 조각을 _.', '맞췄어요', '맞혔어요', '조각을 제자리에 붙일 때는 맞추다예요.'],
    ['나와 동생은 좋아하는 색이 _.', '달라요', '틀려요', '같지 않으면 다르다, 답이 맞지 않으면 틀리다예요.'],
    ['수학 문제를 하나 _.', '틀렸어요', '달랐어요', '답이 맞지 않을 때는 틀리다예요.'],
    ['봉투에 우표를 _.', '붙였어요', '부쳤어요', '딱 달라붙게 하는 건 붙이다, 편지를 보내는 건 부치다예요.'],
    ['강아지가 멍멍 _.', '짖어요', '짓어요', '개가 소리 내는 건 짖다, 집이나 밥을 만드는 건 짓다예요.'],
    ['산 _ 마을에 가요.', '너머', '넘어', '저쪽 공간은 너머, 무엇을 넘어가는 건 넘어예요.'],
    ['감기가 다 _.', '나았어요', '낳았어요', '병이 좋아지면 낫다, 아기를 낳는 건 낳다예요.']
  ];
  var DOE = [
    ['커서 의사가 _ 싶어요.', '되고', '돼고', '"되어"로 바꿔 말이 되면 돼, 안 되면 되예요. "되어고"는 이상하니까 되고!'],
    ['이제 들어가도 _?', '돼요', '되요', '"되어요"로 바꿔도 말이 되니까 돼요예요.'],
    ['숙제를 다 하면 놀아도 _.', '돼', '되', '"되어"로 바꿔 말이 되니까 돼예요.'],
    ['나는 밥을 _ 먹었어요.', '안', '않', '"안"은 "아니"의 준말이에요. 낱말 앞에 와요.'],
    ['오늘은 춥지 _.', '않아요', '안아요', '"-지 않다" 처럼 뒤에 올 때는 않아요.'],
    ['오늘이 _이에요?', '며칠', '몇일', '"몇일"이 아니라 항상 "며칠"이라고 써요.'],
    ['비가 _ 그쳤어요.', '금세', '금새', '"금시에"가 줄어서 "금세"예요.'],
    ['이 일을 _ 하지?', '어떻게', '어떡해', '"어떻게"는 방법을 물을 때, "어떡해"는 "어떻게 해"를 줄인 말이에요.'],
    ['길을 잃었어. 이제 _!', '어떡해', '어떻게', '"어떻게 해"를 줄이면 "어떡해"예요.']
  ];
  var DICT = [['꽃이 피었어요', '꼬치 피어써요'], ['책을 읽어요', '채글 일거요'], ['친구와 놀았어요', '친구와 노라써요'], ['깨끗한 손', '깨끄탄 손'], ['앉아서 기다려요', '안자서 기다려요'], ['숲속의 동물', '숩쏘게 동물'], ['밖에 나가요', '바께 나가요'], ['닭이 울어요', '달기 우러요'], ['옷을 입어요', '오슬 이버요'], ['햇빛이 밝아요', '핻삐치 발가요'], ['부엌에서 요리해요', '부어케서 요리해요'], ['같이 가자', '가치 가자'], ['맑은 하늘', '말근 하늘'], ['웃음소리', '우슴쏘리'], ['얼음이 녹아요', '어르미 노가요'], ['무릎을 다쳤어요', '무르플 다처써요']];
  var kspell = [
    {
      id: 's1', title: '소리와 글자가 다른 낱말', goal: '[우슴]이라고 소리 나도 "웃음"이라고 써요',
      stages: [
        function () { var w = pick(LINK); return mcq({ prompt: '[' + w[1] + ']라고 소리 나는 말은 어떻게 쓸까?', visual: card('[' + w[1] + ']'), options: [w[0], w[1]], explain: '받침이 다음 글자 첫소리로 넘어가서 소리 나요. 쓸 때는 ' + w[0] + '!', key: '소리와 글자' }); },
        function () { var w = pick(LINK); return mcq({ prompt: '바르게 쓴 것은?', speak: w[0], hint: '[' + w[1] + ']', options: [w[0], w[1]], explain: '[' + w[1] + ']라고 소리 나지만 ' + w[0] + '이라고 써요.', key: '소리와 글자' }); },
        function () { var w = pick(LINK); return txt({ prompt: '듣고 바르게 써 봐.', speak: w[0], slow: true, hint: '[' + w[1] + ']', answer: w[0], explain: '[' + w[1] + '] → ' + w[0], key: '소리와 글자' }); },
        function () {
          return mcq({ monster: 'leaf', claim: '[으막]이라고 들리니까 "으막"이라고 쓰면 돼!', prompt: '왜 틀렸을까?',
            options: ['"음악"이야. ㅁ 받침이 뒤로 넘어가서 [으막]으로 소리 날 뿐이야', '맞는 말이야, 소리대로 쓰면 돼', '"음막"이라고 써야 해'],
            explain: '받침 뒤에 ㅇ으로 시작하는 글자가 오면 받침이 넘어가서 소리 나요.', key: '소리와 글자' });
        }
      ],
      review: function () { var w = pick(LINK); return mcq({ prompt: '[' + w[1] + ']의 바른 글자는?', options: [w[0], w[1]], key: '소리와 글자' }); }
    },
    {
      id: 's2', title: '헷갈리는 받침', goal: '꽃, 숲, 부엌처럼 받침을 바르게 써요',
      stages: [
        function () { var b = pick(BAT); return mcq({ prompt: '바르게 쓴 것은?', options: [b[0]].concat(b[1]), explain: '바른 글자는 ' + b[0] + '이에요.', key: '받침' }); },
        function () { var s = pick(BAT_S), b = BAT.filter(function (x) { return x[0] === s[1]; })[0]; return mcq({ prompt: '빈칸에 바르게 쓴 말은?', visual: card(blank(s[0])), options: [b[0]].concat(b[1]), explain: blank(s[0], b[0]), key: '받침' }); },
        function () { var s = pick(BAT_S); return txt({ prompt: '문장을 듣고 빈칸에 들어갈 말을 써 봐.', speak: s[0].replace('_', s[1]), visual: card(blank(s[0])), answer: s[1], explain: blank(s[0], s[1]), key: '받침' }); },
        function () {
          return mcq({ monster: 'leaf', claim: '"꽃"도 [꼳]으로 소리 나니까 "꼳"이라고 써도 돼!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. "꽃이"라고 하면 [꼬치]로 소리 나니까 받침이 ㅊ인 걸 알 수 있어', '맞아, 소리대로 써도 돼', '"꼿"이 맞아'],
            explain: '뒤에 "이"를 붙여 말해 보면 진짜 받침 소리를 들을 수 있어요.', key: '받침' });
        }
      ],
      review: function () { var b = pick(BAT); return mcq({ prompt: '바르게 쓴 것은?', options: [b[0]].concat(b[1]), key: '받침' }); }
    },
    {
      id: 's3', title: '헷갈리는 낱말', goal: '가르치다/가리키다, 다르다/틀리다',
      stages: [
        function () { var c = pick(CONF); return mcq({ prompt: '빈칸에 알맞은 말은?', visual: card(blank(c[0])), options: [c[1], c[2]], explain: c[3], key: '헷갈리는 낱말' }); },
        function () { var c = pick(CONF); return mcq({ prompt: '빈칸에 알맞은 말은?', visual: card(blank(c[0])), options: [c[1], c[2]], explain: c[3], key: '헷갈리는 낱말' }); },
        function () { var c = pick(CONF); return mcq({ prompt: '바르게 쓴 문장을 골라 봐.', options: [c[0].replace('_', c[1]), c[0].replace('_', c[2])], explain: c[3], key: '헷갈리는 낱말' }); },
        function () {
          return mcq({ monster: 'leaf', claim: '"나랑 너는 생각이 틀려."가 맞는 말이야!', prompt: '어떻게 고쳐야 할까?',
            options: ['"생각이 달라."가 맞아. 같지 않은 건 다르다야', '맞는 말이야', '"생각이 틀렸어."가 맞아'],
            explain: '틀리다는 답이 맞지 않을 때만 써요.', key: '헷갈리는 낱말' });
        }
      ],
      review: function () { var c = pick(CONF); return mcq({ prompt: '빈칸에 알맞은 말은?', visual: card(blank(c[0])), options: [c[1], c[2]], key: '헷갈리는 낱말' }); }
    },
    {
      id: 's4', title: '되/돼, 안/않, 며칠', goal: '자주 틀리는 말을 바르게 써요',
      stages: [
        function () { var c = pick(DOE.slice(0, 3)); return mcq({ prompt: '"되어"로 바꿔 보면 알 수 있어. 빈칸에 알맞은 말은?', visual: card(blank(c[0])), options: [c[1], c[2]], explain: c[3], key: '되/돼' }); },
        function () { var c = pick(DOE); return mcq({ prompt: '빈칸에 알맞은 말은?', visual: card(blank(c[0])), options: [c[1], c[2]], explain: c[3], key: '되/돼' }); },
        function () { var c = pick(DOE); return mcq({ prompt: '바르게 쓴 문장은?', options: [c[0].replace('_', c[1]), c[0].replace('_', c[2])], explain: c[3], key: '되/돼' }); },
        function () {
          return mcq({ monster: 'leaf', claim: '"이거 먹어도 되요?"가 맞아!', prompt: '왜 틀렸을까?',
            options: ['"되어요"로 바꿔도 말이 되니까 "돼요"라고 써야 해', '맞는 말이야', '"됬어요"가 맞아'],
            explain: '돼 = 되어. "되어요"가 자연스러우면 "돼요"예요.', key: '되/돼' });
        }
      ],
      review: function () { var c = pick(DOE); return mcq({ prompt: '빈칸에 알맞은 말은?', visual: card(blank(c[0])), options: [c[1], c[2]], key: '되/돼' }); }
    },
    {
      id: 's5', title: '받아쓰기', goal: '듣고 맞춤법과 띄어쓰기를 지켜 써요',
      stages: [
        function () { var d = pick(DICT); var wrong = d[1]; return mcq({ prompt: '듣고 바르게 쓴 것을 골라 봐.', speak: d[0], hint: '[' + d[1] + ']', options: [d[0], wrong], explain: '바르게 쓰면 ' + d[0], key: '받아쓰기' }); },
        function () { var d = pick(DICT); return mcq({ prompt: '듣고 바르게 쓴 것을 골라 봐.', speak: d[0], hint: '[' + d[1] + ']', options: [d[0], d[0].replace(/ /g, ''), d[1]].filter(function (x, i, a) { return a.indexOf(x) === i; }), explain: '맞춤법과 띄어쓰기 모두 지켜요: ' + d[0], key: '받아쓰기' }); },
        function () { var d = pick(DICT); return txt({ prompt: '잘 듣고 받아써 봐. 띄어쓰기도 지켜요!', speak: d[0], slow: true, hint: '[' + d[1] + ']', answer: d[0], explain: '바르게 쓰면 ' + d[0], key: '받아쓰기' }); },
        function () {
          return mcq({ monster: 'leaf', claim: '받아쓰기는 들리는 소리 그대로 쓰는 거야!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. 소리는 [가치]여도 "같이"처럼 바른 글자로 써야 해', '맞아, 들리는 대로 쓰면 돼', '띄어쓰기는 안 해도 돼'],
            explain: '받아쓰기는 소리를 듣고 맞춤법에 맞는 글자로 바꾸는 연습이에요.', key: '받아쓰기' });
        }
      ],
      review: function () { var d = pick(DICT); return mcq({ prompt: '듣고 바르게 쓴 것은?', speak: d[0], hint: '[' + d[1] + ']', options: [d[0], d[1]], key: '받아쓰기' }); }
    }
  ];

  /* ---------- 띄어쓰기 다리 ---------- */
  var SP1 = ['나는 학교에 가요.', '하늘이 정말 파래요.', '강아지가 공을 물어요.', '우리 집은 아주 커요.', '친구와 함께 놀아요.', '엄마가 노래를 불러요.', '새가 높이 날아요.', '동생이 그림을 그려요.', '오늘은 비가 와요.', '나무에 사과가 열렸어요.', '아빠는 책을 읽어요.', '고양이가 잠을 자요.'];
  var SP2 = [['나는 사과를 좋아해요.', '나 는 사과 를 좋아해요.'], ['동생이 우유를 마셔요.', '동생 이 우유 를 마셔요.'], ['친구와 공원에서 놀아요.', '친구 와 공원 에서 놀아요.'], ['책상 위에 연필이 있어요.', '책상 위 에 연필 이 있어요.'], ['나도 축구를 할래요.', '나 도 축구 를 할래요.'], ['형의 가방은 파란색이에요.', '형 의 가방 은 파란색 이에요.']];
  var SP3 = [['사과 한 개', '사과 한개'], ['연필 두 자루', '연필 두자루'], ['강아지 세 마리', '강아지 세마리'], ['책 네 권', '책 네권'], ['양말 한 켤레', '양말 한켤레'], ['우유 두 잔', '우유 두잔'], ['꽃 다섯 송이', '꽃 다섯송이'], ['신발 한 짝', '신발 한짝']];
  var PUN = [['오늘 날씨가 맑아요', '.', '설명하는 문장 끝에는 마침표(.)'], ['너는 몇 살이니', '?', '묻는 문장 끝에는 물음표(?)'], ['우아, 정말 멋지다', '!', '느낌을 나타내는 문장 끝에는 느낌표(!)'], ['우리 같이 갈까', '?', '묻는 문장이에요'], ['나는 밥을 먹었어요', '.', '설명하는 문장이에요'], ['와, 눈이 온다', '!', '놀라움을 나타내요'], ['이건 누구의 공이야', '?', '누구인지 묻고 있어요'], ['조심해', '!', '강하게 말할 때 느낌표를 써요']];
  var kspace = [
    {
      id: 'b1', title: '낱말과 낱말 사이 띄어 쓰기', goal: '낱말과 낱말 사이는 띄어 써요',
      stages: [
        function () { var s = pick(SP1); return mcq({ prompt: '바르게 띄어 쓴 문장은?', options: [s, s.replace(/ /g, ''), s.replace(/ /, '').replace(/(.)(.)/, '$1 $2')], explain: '낱말과 낱말 사이를 띄어요: ' + s, key: '띄어쓰기' }); },
        function () { var s = pick(SP1); return { kind: 'spacing', prompt: '띄어 쓸 곳을 눌러 봐. (' + (s.split(' ').length - 1) + '군데)', text: s, key: '띄어쓰기' }; },
        function () { var s = pick(SP1); return { kind: 'spacing', prompt: '바르게 띄어 써 봐.', text: s, key: '띄어쓰기' }; },
        function () {
          return mcq({ monster: 'leaf', claim: '"아버지가방에들어가신다"라고 써도 뜻은 똑같이 알 수 있어!', prompt: '왜 띄어쓰기가 필요할까?',
            options: ['"아버지가 방에"인지 "아버지 가방에"인지 헷갈리니까', '띄어쓰기는 안 해도 괜찮아', '글자가 예뻐 보이라고'],
            explain: '띄어쓰기를 하면 뜻을 정확하게 전할 수 있어요.', key: '띄어쓰기' });
        }
      ],
      review: function () { var s = pick(SP1); return { kind: 'spacing', prompt: '바르게 띄어 써 봐.', text: s, key: '띄어쓰기' }; }
    },
    {
      id: 'b2', title: '은/는, 이/가, 을/를은 붙여 써요', goal: '낱말 뒤에 붙는 말은 띄우지 않아요',
      stages: [
        function () { var p = pick(SP2); return mcq({ prompt: '바르게 띄어 쓴 것은?', options: [p[0], p[1]], explain: '는, 가, 를, 와, 에서, 도, 의 같은 말은 앞 낱말에 붙여 써요.', key: '조사 붙여 쓰기' }); },
        function () { var p = pick(SP2); return { kind: 'spacing', prompt: '띄어 쓸 곳을 눌러 봐. 붙는 말에 조심!', text: p[0], key: '조사 붙여 쓰기' }; },
        function () { var s = pick(SP2.map(function (x) { return x[0]; }).concat(SP1)); return { kind: 'spacing', prompt: '바르게 띄어 써 봐.', text: s, key: '조사 붙여 쓰기' }; },
        function () {
          return mcq({ monster: 'leaf', claim: '"나 는 학교 에 가요"처럼 다 띄어 써야 해!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. "는"과 "에"는 혼자 쓸 수 없어서 앞말에 붙여 써: 나는 학교에 가요', '맞아, 글자마다 띄어야 해', '"나는학교에가요"가 맞아'],
            explain: '혼자서는 뜻이 없는 말(은, 는, 에, 를...)은 앞말에 붙여요.', key: '조사 붙여 쓰기' });
        }
      ],
      review: function () { var p = pick(SP2); return mcq({ prompt: '바르게 띄어 쓴 것은?', options: [p[0], p[1]], key: '조사 붙여 쓰기' }); }
    },
    {
      id: 'b3', title: '수를 세는 말 띄어 쓰기', goal: '사과 한 개, 연필 두 자루',
      stages: [
        function () { var p = pick(SP3); return mcq({ prompt: '바르게 띄어 쓴 것은?', options: [p[0], p[1]], explain: '수(한, 두, 세)와 세는 말(개, 자루, 마리)은 띄어 써요.', key: '단위 띄어쓰기' }); },
        function () { var p = pick(SP3); return { kind: 'spacing', prompt: '띄어 쓸 곳을 눌러 봐.', text: p[0], key: '단위 띄어쓰기' }; },
        function () { var p = pick(SP3), n = ['나는 ', '동생이 ', '엄마가 '][C.rnd(0, 2)]; var verb = ['샀어요.', '받았어요.', '가져왔어요.'][C.rnd(0, 2)]; return { kind: 'spacing', prompt: '바르게 띄어 써 봐.', text: n + p[0].replace(/^(\S+)/, '$1를').replace(/([가-힣])를/, function (m, c) { return c + ((c.charCodeAt(0) - 0xAC00) % 28 ? '을' : '를'); }) + ' ' + verb, key: '단위 띄어쓰기' }; },
        function () {
          return mcq({ monster: 'leaf', claim: '"강아지 세마리"처럼 붙여 쓰는 게 맞아!', prompt: '어떻게 써야 할까?',
            options: ['"강아지 세 마리"처럼 수와 세는 말을 띄어 써', '맞는 말이야', '"강아지세마리"가 맞아'],
            explain: '세는 말(마리, 개, 권)도 하나의 낱말이라서 띄어 써요.', key: '단위 띄어쓰기' });
        }
      ],
      review: function () { var p = pick(SP3); return mcq({ prompt: '바르게 띄어 쓴 것은?', options: [p[0], p[1]], key: '단위 띄어쓰기' }); }
    },
    {
      id: 'b4', title: '문장 부호 . ? !', goal: '문장의 끝에 알맞은 부호를 써요',
      stages: [
        function () { var p = pick(PUN); return mcq({ prompt: '문장 끝에 알맞은 부호는?', visual: card(p[0] + ' ○'), options: [p[1]].concat(['.', '?', '!'].filter(function (x) { return x !== p[1]; })), explain: p[2], key: '문장 부호' }); },
        function () { var p = pick(PUN); return mcq({ prompt: '문장 부호를 바르게 쓴 것은?', options: [p[0] + p[1]].concat(['.', '?', '!'].filter(function (x) { return x !== p[1]; }).map(function (x) { return p[0] + x; })), explain: p[2], key: '문장 부호' }); },
        function () {
          var items = [['엄마', '아빠', '동생과 놀았어요.'], ['사과', '배', '포도를 샀어요.'], ['빨강', '노랑', '파랑을 칠했어요.']];
          if (Math.random() < 0.5) { var p = pick(PUN); return mcq({ prompt: '문장 끝에 알맞은 부호는?', visual: card(p[0] + ' ○'), options: [p[1]].concat(['.', '?', '!'].filter(function (x) { return x !== p[1]; })), explain: p[2], key: '문장 부호' }); }
          var it = pick(items); return mcq({ prompt: '쉼표(,)를 바르게 쓴 것은?', options: [it[0] + ', ' + it[1] + ', ' + it[2], it[0] + ' ' + it[1] + ' ' + it[2], it[0] + '. ' + it[1] + '. ' + it[2]], explain: '여러 가지를 늘어놓을 때 쉼표를 써요.', key: '문장 부호' });
        },
        function () {
          return mcq({ monster: 'leaf', claim: '"너는 어디에 가니."라고 써도 돼!', prompt: '몬스터 말이 맞을까?',
            options: ['아니야. 묻는 문장이니까 물음표를 써서 "너는 어디에 가니?"', '맞아, 마침표는 어디에나 써', '느낌표를 써야 해'],
            explain: '묻는 문장의 끝에는 물음표를 써요.', key: '문장 부호' });
        }
      ],
      review: function () { var p = pick(PUN); return mcq({ prompt: '알맞은 부호는?', visual: card(p[0] + ' ○'), options: [p[1]].concat(['.', '?', '!'].filter(function (x) { return x !== p[1]; })), key: '문장 부호' }); }
    }
  ];

  /* ---------- 문장 성 ---------- */
  var WHO = [['강아지가', '뛰어요', '누가'], ['꽃이', '예뻐요', '무엇이'], ['동생이', '웃어요', '누가'], ['하늘이', '파래요', '무엇이'], ['새가', '노래해요', '누가'], ['바다가', '넓어요', '무엇이'], ['아기가', '자요', '누가'], ['사탕이', '달아요', '무엇이']];
  var SENT = [['나는', '친구와', '공원에서', '놀았어요.'], ['강아지가', '꼬리를', '흔들어요.'], ['엄마가', '맛있는', '김밥을', '만들었어요.'], ['우리는', '도서관에서', '책을', '읽어요.'], ['동생이', '빨간', '풍선을', '샀어요.'], ['아빠와', '함께', '자전거를', '탔어요.'], ['고양이가', '창가에서', '낮잠을', '자요.'], ['나는', '내일', '할머니 댁에', '갈 거예요.']];
  var MOD = [['_ 사과를 먹었어요.', '빨간', ['빨리', '크게']], ['토끼가 _ 달려요.', '빨리', ['빨간', '예쁜']], ['_ 꽃이 피었어요.', '예쁜', ['천천히', '높이']], ['거북이가 _ 걸어요.', '천천히', ['둥근', '노란']], ['_ 달이 떴어요.', '둥근', ['조용히', '빨리']], ['도서관에서는 _ 말해요.', '조용히', ['커다란', '빨간']], ['_ 코끼리를 보았어요.', '커다란', ['살금살금', '빨리']]];
  var CONJ = [['비가 왔어요. _ 우산을 썼어요.', '그래서', ['그러나', '그리고'], '앞 일이 뒤 일의 까닭이면 "그래서"'], ['열심히 달렸어요. _ 지고 말았어요.', '그러나', ['그래서', '그리고'], '앞과 뒤가 반대되면 "그러나", "하지만"'], ['나는 사과를 좋아해요. _ 배도 좋아해요.', '그리고', ['그러나', '그래서'], '비슷한 내용을 이어 줄 때는 "그리고"'], ['배가 고팠어요. _ 밥을 많이 먹었어요.', '그래서', ['하지만', '그리고'], '배가 고픈 것이 까닭이에요'], ['날씨가 추웠어요. _ 밖에서 신나게 놀았어요.', '하지만', ['그래서', '그리고'], '추운데도 놀았으니 반대되는 내용이에요'], ['숙제를 했어요. _ 일기도 썼어요.', '그리고', ['하지만', '그래서'], '할 일을 이어서 말해요']];
  var TENSE = [['어제', '공원에 갔어요.', ['공원에 갈 거예요.', '공원에 가고 있어요.']], ['내일', '소풍을 갈 거예요.', ['소풍을 갔어요.', '소풍을 가고 있었어요.']], ['지금', '밥을 먹고 있어요.', ['밥을 먹었어요.', '밥을 먹을 거예요.']], ['지난주에', '할머니를 만났어요.', ['할머니를 만날 거예요.', '할머니를 만나요.']], ['다음 주에', '수영을 배울 거예요.', ['수영을 배웠어요.', '수영을 배웠었어요.']], ['아까', '비가 왔어요.', ['비가 올 거예요.', '비가 오고 있어요.']]];
  var ksent = [
    {
      id: 't1', title: '누가 + 어찌하다/어떠하다', goal: '문장에는 "누가(무엇이)"와 "어찌하다(어떠하다)"가 있어요',
      stages: [
        function () { var w = pick(WHO); return mcq({ prompt: '"' + w[0] + ' ' + w[1] + '"에서 "' + w[2] + '"에 해당하는 말은?', visual: card(w[0] + ' ' + w[1]), options: [w[0], w[1]], explain: w[0] + ' (' + w[2] + ') + ' + w[1], key: '문장 짜임' }); },
        function () { var w = pick(WHO); return mcq({ prompt: '빈칸에 어울리는 말을 넣어 문장을 완성해 봐.', visual: card(w[0] + ' ○○'), options: [w[1]].concat(others(['먹어요', '책상', '파란', '하늘에'], [w[1]], 2)), explain: '누가(무엇이) 다음에는 어찌하다(어떠하다)가 와요.', key: '문장 짜임' }); },
        function () { var w = pick(WHO); var extra = pick(['정말', '아주', '신나게']); return { kind: 'order', prompt: '낱말 카드를 차례대로 놓아 문장을 만들어 봐.', words: [w[0], extra, w[1]], explain: '누가 → 어떻게 → 어찌하다', key: '문장 짜임' }; },
        function () {
          return mcq({ monster: 'leaf', claim: '"강아지가 공원에서." 이것도 완성된 문장이야!', prompt: '무엇이 빠졌을까?',
            options: ['"어찌하다"가 빠졌어. "강아지가 공원에서 뛰어요."처럼 써야 해', '빠진 게 없어', '"누가"가 빠졌어'],
            explain: '강아지가 공원에서 무엇을 했는지 말해야 문장이 끝나요.', key: '문장 짜임' });
        }
      ],
      review: function () { var w = pick(WHO); return mcq({ prompt: '"' + w[0] + ' ' + w[1] + '"에서 "' + w[2] + '"는?', options: [w[0], w[1]], key: '문장 짜임' }); }
    },
    {
      id: 't2', title: '꾸며 주는 말', goal: '빨간 사과, 빨리 달려요처럼 자세하게 꾸며요',
      stages: [
        function () { var m = pick(MOD); return mcq({ prompt: '빈칸에 가장 알맞은 꾸며 주는 말은?', visual: card(blank(m[0])), options: [m[1]].concat(m[2]), explain: blank(m[0], m[1]), key: '꾸며 주는 말' }); },
        function () { var m = pick(MOD); return mcq({ prompt: '꾸며 주는 말을 바르게 넣은 문장은?', options: [m[0].replace('_', m[1])].concat(m[2].map(function (x) { return m[0].replace('_', x); })), explain: blank(m[0], m[1]), key: '꾸며 주는 말' }); },
        function () { var m = pick(MOD), ws = m[0].replace('_', m[1]).split(' '); return { kind: 'order', prompt: '낱말 카드로 문장을 만들어 봐.', words: ws, explain: m[0].replace('_', m[1]), key: '꾸며 주는 말' }; },
        function () {
          return mcq({ monster: 'leaf', claim: '"토끼가 빨간 달려요."라고 해도 돼!', prompt: '어떻게 고쳐야 할까?',
            options: ['"토끼가 빨리 달려요." 움직임은 "빨리"처럼 꾸며야 해', '맞는 말이야', '"빨간 토끼가 빨간 달려요."'],
            explain: '"빨간"은 사물(사과, 풍선)을, "빨리"는 움직임(달려요)을 꾸며요.', key: '꾸며 주는 말' });
        }
      ],
      review: function () { var m = pick(MOD); return mcq({ prompt: '빈칸에 알맞은 말은?', visual: card(blank(m[0])), options: [m[1]].concat(m[2]), key: '꾸며 주는 말' }); }
    },
    {
      id: 't3', title: '이어 주는 말', goal: '그리고, 그래서, 그러나로 문장을 이어요',
      stages: [
        function () { var c = pick(CONJ); return mcq({ prompt: '빈칸에 알맞은 이어 주는 말은?', visual: card(blank(c[0])), options: [c[1]].concat(c[2]), explain: c[3], key: '이어 주는 말' }); },
        function () { var c = pick(CONJ); return mcq({ prompt: '빈칸에 알맞은 말은?', visual: card(blank(c[0])), options: [c[1]].concat(c[2]), explain: c[3], key: '이어 주는 말' }); },
        function () { var c = pick(CONJ), parts = c[0].split(' _ '); return { kind: 'order', prompt: '두 문장을 알맞게 이어 봐.', words: [parts[0], c[1], parts[1]], join: ' ', explain: c[3], key: '이어 주는 말', alt: [] }; },
        function () {
          return mcq({ monster: 'leaf', claim: '"비가 왔어요. 그리고 우산을 썼어요."가 제일 좋아!', prompt: '더 알맞은 이어 주는 말은?',
            options: ['"그래서"가 더 알맞아. 비가 온 것이 우산을 쓴 까닭이니까', '"그러나"가 알맞아', '이어 주는 말은 필요 없어'],
            explain: '까닭과 결과를 이을 때는 "그래서"를 써요.', key: '이어 주는 말' });
        }
      ],
      review: function () { var c = pick(CONJ); return mcq({ prompt: '빈칸에 알맞은 말은?', visual: card(blank(c[0])), options: [c[1]].concat(c[2]), key: '이어 주는 말' }); }
    },
    {
      id: 't4', title: '어제, 오늘, 내일에 맞는 말', goal: '언제 일어난 일인지에 따라 끝말이 달라요',
      stages: [
        function () { var t = pick(TENSE); return mcq({ prompt: '"' + t[0] + '"에 어울리는 말은?', visual: card(t[0] + ' ○○○'), options: [t[1]].concat(t[2]), explain: t[0] + ' ' + t[1], key: '시간 표현' }); },
        function () { var t = pick(TENSE); return mcq({ prompt: '시간에 맞게 바르게 쓴 문장은?', options: [t[0] + ' ' + t[1]].concat(t[2].map(function (x) { return t[0] + ' ' + x; })), explain: '지난 일은 "-었어요", 지금은 "-고 있어요", 앞으로는 "-ㄹ 거예요"', key: '시간 표현' }); },
        function () { var t = pick(TENSE); return { kind: 'order', prompt: '낱말 카드로 문장을 만들어 봐.', words: [t[0]].concat(t[1].split(' ')), explain: t[0] + ' ' + t[1], key: '시간 표현' }; },
        function () {
          return mcq({ monster: 'leaf', claim: '"어제 놀이공원에 갈 거예요."는 맞는 문장이야!', prompt: '어떻게 고쳐야 할까?',
            options: ['"어제 놀이공원에 갔어요." 지난 일은 "-었어요"로 써', '맞는 문장이야', '"어제 놀이공원에 가고 있어요."'],
            explain: '어제는 지난 일이라서 "갔어요"를 써요. "갈 거예요"는 앞으로 할 일이에요.', key: '시간 표현' });
        }
      ],
      review: function () { var t = pick(TENSE); return mcq({ prompt: '"' + t[0] + '"에 어울리는 말은?', options: [t[1]].concat(t[2]), key: '시간 표현' }); }
    },
    {
      id: 't5', title: '문장 만들기', goal: '낱말을 알맞은 차례로 놓아 문장을 써요',
      stages: [
        function () { var s = pick(SENT); return mcq({ prompt: '자연스러운 문장은?', options: [s.join(' '), shuffle(s.slice(0, -1)).concat(s.slice(-1)).reverse().join(' ')].filter(function (x, i, a) { return a.indexOf(x) === i; }).concat([s.slice().reverse().join(' ')]).filter(function (x, i, a) { return a.indexOf(x) === i; }), explain: s.join(' '), key: '문장 만들기' }); },
        function () { var s = pick(SENT); return { kind: 'order', prompt: '낱말 카드로 문장을 만들어 봐.', words: s.slice(), explain: s.join(' '), key: '문장 만들기' }; },
        function () { var s = pick(SENT); if (Math.random() < 0.5) return { kind: 'order', prompt: '낱말 카드로 문장을 만들어 봐.', words: s.slice(), explain: s.join(' '), key: '문장 만들기' }; return txt({ prompt: '듣고 문장을 써 봐. 띄어쓰기도 지켜요!', speak: s.join(' '), slow: true, hint: s.join(' '), answer: s.join(' '), explain: s.join(' '), key: '문장 만들기' }); },
        function () {
          return mcq({ monster: 'leaf', claim: '"공원에서 놀았어요 나는 친구와."도 좋은 문장이야!', prompt: '더 자연스럽게 고치면?',
            options: ['나는 친구와 공원에서 놀았어요.', '놀았어요 나는 공원에서 친구와.', '친구와 놀았어요 공원에서 나는.'],
            explain: '우리말은 보통 "누가 → (누구와, 어디에서) → 어찌하다" 차례로 써요.', key: '문장 만들기' });
        }
      ],
      review: function () { var s = pick(SENT); return { kind: 'order', prompt: '문장을 만들어 봐.', words: s.slice(), key: '문장 만들기' }; }
    }
  ];

  C.addRegions('kor', [
    { id: 'kword', name: '낱말 숲', requires: null, monster: 'leaf', x: 18, y: 78, steps: kword },
    { id: 'kdict', name: '국어사전 도서관', requires: 'kword', monster: 'eye', x: 44, y: 60, steps: kdict },
    { id: 'kspell', name: '맞춤법 마을', requires: 'kword', monster: 'rock', x: 22, y: 34, steps: kspell },
    { id: 'kspace', name: '띄어쓰기 다리', requires: 'kspell', monster: 'wave', x: 58, y: 24, steps: kspace },
    { id: 'ksent', name: '문장 성', requires: 'kspace', monster: 'flame', x: 80, y: 48, steps: ksent }
  ], ['살펴보기', '골라보기', '직접 해보기', '왜 그럴까?']);
})();
