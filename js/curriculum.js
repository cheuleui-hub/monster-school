/* 학습 내용: 지역 → 계단 → 4단계(만져보기, 그림, 식, 왜 그럴까?) */
var C = (function () {
  function rnd(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function rndNot(a, b, not) { var v, t = 0; do { v = rnd(a, b); t++; } while (not.indexOf(v) >= 0 && t < 50); if (not.indexOf(v) >= 0) for (v = a; v <= b && not.indexOf(v) >= 0; v++); return v; }
  // 선택지 문제 만들기: options[0]이 정답
  function mcq(o) {
    var order = shuffle(o.options.map(function (_, i) { return i; }));
    var q = {};
    for (var k in o) q[k] = o[k]; // 듣기(speak), 힌트 같은 추가 정보도 그대로 전달
    q.kind = 'mcq'; q.visual = o.visual || '';
    q.options = order.map(function (i) { return o.options[i]; }); q.answer = order.indexOf(0);
    return q;
  }
  function inp(o) { o.kind = 'input'; return o; }
  var F = function (n, d, r) { return V.frac(n, d, r); };

  /* ---------- 곱셈 원리 동굴 ---------- */
  function repeatAdd(n, k) { var a = []; for (var i = 0; i < k; i++) a.push(n); return a.join(' + '); }

  var mul = [
    {
      id: 'm1', title: '같은 수를 여러 번 더하면 곱셈', goal: '묶음으로 세면 곱셈이 돼요',
      stages: [
        function () { return { kind: 'groups', n: rnd(2, 5), k: rnd(2, 5) }; },
        function () {
          var n = rnd(2, 5), k = rnd(2, 5);
          return inp({ prompt: n + '개씩 ' + k + '접시! 덧셈과 곱셈으로 써 봐.', visual: V.groups(n, k),
            lines: [[repeatAdd(n, k) + ' = ', { a: n * k }], [n + ' × ', { a: k, sm: 1 }, ' = ', { a: n * k }]], key: n + '×' + k,
            explain: n + '를 ' + k + '번 더하면 ' + n * k + '이고, 이걸 ' + n + ' × ' + k + ' 라고 써요.' });
        },
        function () {
          var n = rnd(2, 9), k = rnd(2, 6);
          return inp({ prompt: '빈칸을 채워 봐.', lines: [[repeatAdd(n, k) + ' = ' + n + ' × ', { a: k, sm: 1 }]], key: n + '×' + k,
            explain: n + '를 ' + k + '번 더했으니까 ' + n + ' × ' + k + ' 예요.' });
        },
        function () {
          var n = rnd(2, 5), k = rndNot(3, 6, [n]);
          return mcq({ monster: 'eye', claim: '"' + n + ' × ' + k + ' 는 ' + n + ' + ' + k + ' 랑 같아!"', prompt: '어디가 틀렸을까?',
            options: [n + '를 ' + k + '번 더한 거라서 ' + repeatAdd(n, k) + ' 야', '맞는 말이야', n + '에서 ' + k + '를 빼야 해'],
            explain: n + ' × ' + k + ' 는 ' + n + '개씩 ' + k + '묶음이라 ' + n * k + '개예요.', key: '곱셈의 뜻' });
        }
      ],
      review: function () { var n = rnd(2, 9), k = rnd(2, 5); return inp({ prompt: '덧셈을 곱셈으로!', lines: [[repeatAdd(n, k) + ' = ' + n + ' × ', { a: k, sm: 1 }]], key: '곱셈의 뜻' }); }
    },
    {
      id: 'm2', title: '줄 맞춰 놓으면 곱셈 (배열)', goal: '한 줄에 몇 개, 몇 줄인지 보면 돼요',
      stages: [
        function () { var c = rnd(3, 7), r = rnd(2, 5); return inp({ prompt: '사탕이 줄 맞춰 있어. 한 줄에 몇 개, 몇 줄일까?', visual: V.dots(r, c), lines: [['한 줄에 ', { a: c, sm: 1 }, '개씩 ', { a: r, sm: 1 }, '줄']], key: '배열 읽기' }); },
        function () { var c = rnd(3, 8), r = rnd(2, 6); return inp({ prompt: '그림을 보고 곱셈식으로 사탕 수를 구해 봐.', visual: V.dots(r, c), lines: [[c + ' × ' + r + ' = ', { a: c * r }]], key: c + '×' + r, explain: c + '개씩 ' + r + '줄이니까 ' + c + ' × ' + r + ' = ' + c * r + ' 이에요.' }); },
        function () { var c = rnd(2, 9), r = rnd(2, 6); return inp({ prompt: c + '개씩 ' + r + '줄이면 모두 몇 개?', lines: [[c + ' × ' + r + ' = ', { a: c * r }]], key: c + '×' + r }); },
        function () {
          var c = rnd(4, 6), r = rnd(2, 3);
          return mcq({ monster: 'eye', claim: '"' + c + '개씩 ' + r + '줄이면 ' + c + ' + ' + r + ' = ' + (c + r) + '개야!"', prompt: '뭐가 맞을까?', visual: V.dots(r, c),
            options: [c + '개씩 ' + r + '줄은 ' + c + ' × ' + r + ' = ' + c * r + '개야', '맞아, ' + (c + r) + '개야', c + ' − ' + r + ' = ' + (c - r) + '개야'],
            explain: '한 줄 개수를 줄 수만큼 더해야 해요. 그래서 곱셈이에요.', key: '배열 읽기' });
        }
      ],
      review: function () { var c = rnd(2, 9), r = rnd(2, 6); return inp({ prompt: '그림을 보고 답해 봐.', visual: V.dots(r, c), lines: [[c + ' × ' + r + ' = ', { a: c * r }]], key: c + '×' + r }); }
    },
    {
      id: 'm3', title: '순서를 바꿔도 같아요', goal: '배열을 돌려 보면 알 수 있어요',
      stages: [
        function () { var a = rnd(2, 4), b = rnd(5, 7); return inp({ prompt: '같은 사탕을 옆으로 돌려 놓았어. 각각 몇 개일까?', visual: V.dots(a, b) + V.dots(b, a), lines: [[b + ' × ' + a + ' = ', { a: a * b }], [a + ' × ' + b + ' = ', { a: a * b }]], key: '순서 바꾸기' }); },
        function () { var a = rnd(2, 5), b = rnd(6, 9); return inp({ prompt: '두 배열은 같은 사탕이야. 빈칸을 채워 봐.', visual: V.dots(a, b), lines: [[b + ' × ' + a + ' = ' + a + ' × ', { a: b, sm: 1 }, ' = ', { a: a * b }]], key: '순서 바꾸기' }); },
        function () { var a = rnd(2, 9), b = rnd(2, 9); return inp({ prompt: '빈칸을 채워 봐.', lines: [[a + ' × ' + b + ' = ' + b + ' × ', { a: a, sm: 1 }]], key: '순서 바꾸기' }); },
        function () {
          var a = rnd(3, 4), b = rnd(7, 8);
          return mcq({ monster: 'eye', claim: '"' + a + ' × ' + b + ' 랑 ' + b + ' × ' + a + ' 는 답이 달라!"', prompt: '어떻게 생각해?', visual: V.dots(a, b),
            options: ['배열을 돌려 보면 같은 사탕이라 둘 다 ' + a * b + '이야', '맞아, 앞의 수가 크면 답도 커', b + ' × ' + a + ' 가 항상 더 커'],
            explain: '곱하는 순서를 바꿔도 답은 같아요. 그래서 ' + b + '단이 어려우면 ' + a + '단으로 생각해도 돼요!', key: '순서 바꾸기' });
        }
      ],
      review: function () { var a = rnd(2, 9), b = rnd(2, 9); return inp({ prompt: '빈칸을 채워 봐.', lines: [[a + ' × ' + b + ' = ' + b + ' × ', { a: a, sm: 1 }]], key: '순서 바꾸기' }); }
    },
    {
      id: 'm4', title: '1과 0의 곱셈', goal: '1개씩, 0개씩 담으면 어떻게 될까요?',
      stages: [
        function () { return { kind: 'groups', n: 1, k: rnd(3, 7) }; },
        function () {
          var k = rnd(3, 6), zero = Math.random() < 0.5;
          return inp({ prompt: zero ? '빈 접시가 ' + k + '개 있어. 사탕은 모두 몇 개?' : '사탕을 1개씩 ' + k + '접시에 담았어.', visual: V.groups(zero ? 0 : 1, k),
            lines: [[(zero ? '0' : '1') + ' × ' + k + ' = ', { a: zero ? 0 : k }]], key: zero ? '0의 곱셈' : '1의 곱셈' });
        },
        function () {
          var n = rnd(2, 9), t = rnd(0, 3);
          var q = [[n + ' × 1 = ', n], ['1 × ' + n + ' = ', n], [n + ' × 0 = ', 0], ['0 × ' + n + ' = ', 0]][t];
          return inp({ prompt: '답을 써 봐.', lines: [[q[0], { a: q[1] }]], key: t >= 2 ? '0의 곱셈' : '1의 곱셈', explain: t >= 2 ? '0개씩 담거나 0번 담으면 아무것도 없어요. 답은 0!' : '1개씩 담으면 접시 수만큼, 그대로예요.' });
        },
        function () {
          var n = rnd(5, 9);
          return mcq({ monster: 'eye', claim: '"0 × ' + n + ' 는 ' + n + '이야!"', prompt: '어디가 틀렸을까?', visual: V.groups(0, 3),
            options: ['0을 ' + n + '번 더해도 0이라서 답은 0이야', '맞아, ' + n + '이야', '답은 1이야'],
            explain: '빈 접시를 아무리 많이 모아도 사탕은 0개예요.', key: '0의 곱셈' });
        }
      ],
      review: function () { var n = rnd(2, 9), z = Math.random() < 0.5; return inp({ prompt: '답을 써 봐.', lines: [[(z ? n + ' × 0 = ' : n + ' × 1 = '), { a: z ? 0 : n }]], key: z ? '0의 곱셈' : '1의 곱셈' }); }
    }
  ];

  /* ---------- 구구단 화산 ---------- */
  // 전략: base(뛰어 세기), split(a + b로 쪼개기), ten(10단에서 빼기)
  var STRAT = {
    2: { type: 'base', tip: '2씩 뛰어 세기' },
    5: { type: 'base', tip: '5씩 뛰어 세기, 끝자리는 0 아니면 5' },
    4: { type: 'split', a: 2, tip: '2단을 두 번 (두 배)' },
    3: { type: 'split', a: 2, tip: '2단에 한 줄 더' },
    6: { type: 'split', a: 5, tip: '5단에 한 줄 더' },
    9: { type: 'ten', tip: '10단에서 한 줄 빼기' },
    7: { type: 'split', a: 5, tip: '5단과 2단 합치기' },
    8: { type: 'split', a: 4, tip: '4단을 두 번 (두 배)' }
  };
  function mulPlain(n, k) {
    return inp({ prompt: '답을 써 봐.', lines: [[n + ' × ' + k + ' = ', { a: n * k }]], key: n + '×' + k, explain: strategyExplain(n, k) });
  }
  function strategyExplain(n, k) {
    var s = STRAT[n];
    if (!s) return n + ' × ' + k + ' = ' + n * k;
    if (s.type === 'base') return n + '씩 ' + k + '번 뛰어 세면 ' + n * k + ' 이에요.';
    if (s.type === 'ten') return '10 × ' + k + ' = ' + 10 * k + ' 에서 ' + k + '를 빼면 ' + 9 * k + ' 이에요.';
    var a = s.a, b = n - a;
    return a + ' × ' + k + ' = ' + a * k + ', ' + b + ' × ' + k + ' = ' + b * k + ', 합치면 ' + n * k + ' 이에요.';
  }
  function whyTable(n) {
    var k = rndNot(3, 9, [n, 1]);
    var list = [
      function () {
        return mcq({ monster: 'flame', claim: '"' + n + ' × ' + k + ' = ' + n + ' × ' + (k - 1) + ' + ' + k + ' 야!"', prompt: '어디가 틀렸을까?',
          options: [n + ' × ' + (k - 1) + ' 에 ' + n + '을(를) 한 번 더 더해야 해', '맞는 말이야', n + ' × ' + (k - 1) + ' 에 1을 더해야 해'],
          explain: n + '개씩 ' + (k - 1) + '묶음에 한 묶음(' + n + '개)을 더해야 ' + n + '개씩 ' + k + '묶음이 돼요.', key: n + '단 원리' });
      },
      function () {
        return mcq({ monster: 'flame', claim: '"' + n + ' × ' + k + ' 랑 ' + k + ' × ' + n + ' 는 답이 달라!"', prompt: '어떻게 생각해?',
          options: ['배열을 돌리면 같아서 둘 다 ' + n * k + '이야', '맞아, 달라', k + ' × ' + n + ' 가 1 더 커'],
          explain: '곱하는 순서를 바꿔도 답은 같아요.', key: '순서 바꾸기' });
      }
    ];
    var s = STRAT[n];
    if (s && s.type === 'split') list.push(function () {
      var a = s.a, b = n - a;
      return mcq({ monster: 'flame', claim: '"' + n + ' × ' + k + ' = ' + a + ' × ' + k + ' + ' + b + ' 야!"', prompt: '어디가 틀렸을까?', visual: V.dots(k, n, { split: a }),
        options: [a + ' × ' + k + ' 에 ' + b + ' × ' + k + ' 를 더해야 해', '맞는 말이야', a + ' × ' + k + ' 에 ' + n + '을(를) 더해야 해'],
        explain: '주황 사탕 ' + a + '개씩 ' + k + '줄과 보라 사탕 ' + b + '개씩 ' + k + '줄을 합쳐야 해요: ' + a * k + ' + ' + b * k + ' = ' + n * k, key: n + '단 원리' });
    });
    if (s && s.type === 'ten') list.push(function () {
      return mcq({ monster: 'flame', claim: '"9 × ' + k + ' = 10 × ' + k + ' − 1 이야!"', prompt: '어디가 틀렸을까?', visual: V.dots(k, 10, { fadeFrom: 9 }),
        options: ['한 줄에 1개씩 ' + k + '줄이니까 ' + k + '를 빼야 해', '맞는 말이야', '10을 빼야 해'],
        explain: '10개씩 ' + k + '줄에서 줄마다 1개씩, 모두 ' + k + '개를 빼요: ' + 10 * k + ' − ' + k + ' = ' + 9 * k, key: '9단 원리' });
    });
    if (n === 5) list.push(function () {
      return mcq({ monster: 'flame', claim: '"5단 답은 끝자리가 늘 0 아니면 5야. 왜일까?"', prompt: '알맞은 이유를 골라 봐.',
        options: ['5를 두 번 더하면 10이라서 5, 10, 15, 20... 이 반복돼', '5가 홀수라서 그래', '그냥 우연이야'], explain: '5 + 5 = 10 이라서 두 번마다 끝자리가 0이 돼요.', key: '5단 원리' });
    });
    if (n === 2) list.push(function () {
      return mcq({ monster: 'flame', claim: '"2 × ' + k + ' 는 2 + ' + k + ' 야!"', prompt: '어디가 틀렸을까?',
        options: [k + '를 두 번 더한 거라서 ' + k + ' + ' + k + ' 야', '맞는 말이야', '2를 ' + k + '에서 빼야 해'], explain: '2 × ' + k + ' = ' + k + ' + ' + k + ' = ' + 2 * k, key: '2단 원리' });
    });
    return pick(list)();
  }
  function tableStep(n, idx) {
    var s = STRAT[n];
    var explore, picture, symbol;
    if (s.type === 'base') {
      explore = function () { return { kind: 'groups', n: n, k: rnd(3, 9) }; };
      picture = function () { var k = rnd(3, 9); return inp({ prompt: '사탕은 모두 몇 개일까? ' + n + '씩 뛰어 세어 봐.', visual: V.dots(k, n), lines: [[n + ' × ' + k + ' = ', { a: n * k }]], key: n + '×' + k, explain: strategyExplain(n, k) }); };
      symbol = function (ctx) { return mulPlain(n, rnd(2, 9)); };
    } else if (s.type === 'ten') {
      explore = function () {
        var k = rnd(3, 8);
        return inp({ prompt: '10개씩 ' + k + '줄에서 줄마다 1개씩 빼면 9개씩 ' + k + '줄이 돼!', visual: V.dots(k, 10, { fadeFrom: 9 }),
          lines: [['10 × ' + k + ' = ', { a: 10 * k }], ['빼야 할 사탕: ', { a: k, sm: 1 }, '개'], ['9 × ' + k + ' = ', { a: 9 * k }]], key: '9×' + k, explain: strategyExplain(9, k) });
      };
      picture = function () { var k = rnd(3, 9); return inp({ prompt: '흐린 사탕을 빼고 세어 봐.', visual: V.dots(k, 10, { fadeFrom: 9 }), lines: [['10 × ' + k + ' − ' + k + ' = ', { a: 9 * k }]], key: '9×' + k, explain: strategyExplain(9, k) }); };
      symbol = function (ctx) {
        var k = rnd(2, 9);
        if (ctx && ctx.prog < ctx.need / 2) return inp({ prompt: '10단을 이용해 풀어 봐.', lines: [['9 × ' + k + ' = 10 × ' + k + ' − ' + k + ' = ', { a: 9 * k }]], key: '9×' + k, explain: strategyExplain(9, k) });
        return mulPlain(9, k);
      };
    } else {
      var a = s.a, b = n - a;
      explore = function () { return { kind: 'split', n: n, k: rnd(3, 7), a: a }; };
      picture = function () {
        var k = rnd(3, 8);
        return inp({ prompt: '주황 덩어리와 보라 덩어리를 따로 세고 합쳐 봐.', visual: V.dots(k, n, { split: a }),
          lines: [[a + ' × ' + k + ' = ', { a: a * k }], [b + ' × ' + k + ' = ', { a: b * k }], [n + ' × ' + k + ' = ', { a: n * k }]], key: n + '×' + k, explain: strategyExplain(n, k) });
      };
      symbol = function (ctx) {
        var k = rnd(2, 9);
        if (ctx && ctx.prog < ctx.need / 2) return inp({ prompt: '쪼개서 풀어 봐.', lines: [[n + ' × ' + k + ' = ' + a + ' × ' + k + ' + ' + b + ' × ' + k], ['= ', { a: a * k }, ' + ', { a: b * k }, ' = ', { a: n * k }]], key: n + '×' + k, explain: strategyExplain(n, k) });
        return mulPlain(n, k);
      };
    }
    return {
      id: 'g' + n, title: n + '단: ' + s.tip, goal: '외우기 전에 원리부터! ' + s.tip, table: n,
      stages: [explore, picture, symbol, function () { return whyTable(n); }],
      review: function () { return mulPlain(n, rnd(2, 9)); }
    };
  }
  var gugu = [2, 5, 4, 3, 6, 9, 7, 8].map(tableStep);
  gugu.push({
    id: 'gmix', title: '구구단 섞어서 도전', goal: '2단부터 9단까지 섞어서 풀어요',
    stages: [
      function () { var n = pick([3, 4, 6, 7, 8]); return { kind: 'split', n: n, k: rnd(3, 7), a: STRAT[n].a }; },
      function () { var n = rnd(3, 9), k = rnd(3, 8); return inp({ prompt: '그림을 보고 답해 봐.', visual: V.dots(k, n), lines: [[n + ' × ' + k + ' = ', { a: n * k }]], key: n + '×' + k, explain: strategyExplain(n, k) }); },
      function () { return mulPlain(rnd(2, 9), rnd(2, 9)); },
      function () { return whyTable(rnd(3, 9)); }
    ],
    review: function () { return mulPlain(rnd(2, 9), rnd(2, 9)); }
  });

  /* ---------- 분수 바다 ---------- */
  function readMcq(d) {
    var n = rnd(1, d - 1);
    return mcq({ prompt: F(n, d) + ' 은(는) 어떻게 읽을까?', options: [d + '분의 ' + n, n + '분의 ' + d, n + '과 ' + d], explain: '분수는 아래 숫자(분모)부터 읽어요. ' + F(n, d) + ' 은 "' + V.reading(n, d) + '"', key: '분수 읽기' });
  }
  function writeFrac(d) {
    var n = rnd(1, d - 1);
    return inp({ prompt: '"' + V.reading(n, d) + '"을(를) 분수로 써 봐.', lines: [[{ fr: [n, d] }]], key: '분수 쓰기', explain: '"' + d + '분의"는 ' + d + '조각으로 나눴다는 뜻이라 아래에, ' + n + '은 위에 써요: ' + F(n, d) });
  }
  function identify(dmin, dmax, shape, ctx) {
    var d = rnd(dmin, dmax), n = rnd(1, d - 1);
    return inp({ prompt: '색칠한 부분을 분수로 나타내 봐.', visual: shape === 'pizza' ? V.pizza(d, n) : V.bar(d, n), lines: [[{ fr: [n, d] }]], key: '분수 알아보기',
      after: '정답! ' + F(n, d, true), explain: '모두 ' + d + '조각 중 ' + n + '조각이니까 ' + F(n, d, true) });
  }
  function whyFracBasic() {
    var d = rnd(3, 6), n = rnd(1, d - 1);
    return pick([
      function () { return mcq({ monster: 'wave', claim: '"' + F(n, d) + ' 은 ' + n + '분의 ' + d + '라고 읽어!"', prompt: '뭐가 맞을까?', options: ['아래 숫자(분모)부터 읽어서 "' + V.reading(n, d) + '"야', '맞게 읽었어', '"' + n + ' 나누기 ' + d + '"라고만 읽어야 해'], explain: '분모(아래)를 먼저, 분자(위)를 나중에 읽어요.', key: '분수 읽기' }); },
      function () { return mcq({ monster: 'wave', claim: '"피자를 크기가 다르게 3조각 냈어. 그 중 한 조각은 1/3이야!"', prompt: '어떻게 생각해?', options: ['아니야, 똑같이 나눠야 분수로 말할 수 있어', '맞아, 3조각 중 1조각이니까', '가장 큰 조각만 1/3이야'], explain: '분수는 "똑같이" 나눈 것 중 몇 개인지 말하는 거예요.', key: '똑같이 나누기' }); },
      function () { return mcq({ monster: 'wave', claim: '"' + F(d, d) + ' 은 피자 한 판보다 작아!"', prompt: '어디가 틀렸을까?', visual: V.pizza(d, d, false, 160), options: [d + '조각 중 ' + d + '조각이면 한 판 전체, 즉 1이야', '맞아, 더 작아', '한 판보다 커'], explain: F(d, d, true) + ' = 1 (전체)', key: '분수와 전체' }); }
    ])();
  }
  function lineQ(d, n, opts) {
    return { kind: 'line', d: d, n: n, bar: opts && opts.bar, ref: opts && opts.ref, prompt: opts && opts.prompt, reading: opts && opts.reading, key: opts && opts.key || '수직선 분수' };
  }
  function compareQ(a, b, same, visualKind, reading) {
    // a, b: [n, d]
    var va = a[0] / a[1], vb = b[0] / b[1];
    var vis = '';
    if (visualKind === 'bar') vis = '<div style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;align-items:center;gap:10px;font-size:22px"><b>㉮</b>' + V.bar(a[1], a[0], false, 360) + '</div><div style="display:flex;align-items:center;gap:10px;font-size:22px"><b>㉯</b>' + V.bar(b[1], b[0], false, 360) + '</div></div>';
    if (visualKind === 'pizza') vis = '<div class="center"><b>㉮</b><br>' + V.pizza(a[1], a[0], false, 160) + '</div><div class="center"><b>㉯</b><br>' + V.pizza(b[1], b[0], false, 160) + '</div>';
    var big = va > vb ? a : b;
    var why = same ? '분모가 같으면 같은 크기 조각이라, 조각 수(분자)가 많은 쪽이 커요.' : '똑같이 더 많이 나눌수록 한 조각은 작아져요.';
    if (visualKind) {
      return mcq({ prompt: '어느 쪽이 더 클까?', visual: vis, options: [(va > vb ? '㉮ ' : '㉯ ') + F(big[0], big[1], reading), (va > vb ? '㉯ ' : '㉮ ') + F((va > vb ? b : a)[0], (va > vb ? b : a)[1], reading)], explain: why, key: same ? '분모 같은 분수 비교' : '단위분수 비교', keep: true });
    }
    return mcq({ prompt: F(a[0], a[1], reading) + ' &nbsp;○&nbsp; ' + F(b[0], b[1], reading) + ' &nbsp; ○에 알맞은 것은?', options: [va > vb ? '&gt; (왼쪽이 더 커)' : '&lt; (오른쪽이 더 커)', va > vb ? '&lt; (오른쪽이 더 커)' : '&gt; (왼쪽이 더 커)', '= (같아)'], explain: why, key: same ? '분모 같은 분수 비교' : '단위분수 비교', keep: true });
  }
  function twoDiff(min, max) { var a = rnd(min, max), b = rndNot(min, max, [a]); return [a, b]; }

  var frac = [
    {
      id: 'f1', title: '똑같이 나누면 분수 (2~4조각)', goal: '분수 읽는 법: 아래 숫자부터! 3/4 = 4분의 3',
      stages: [
        function () { var d = rnd(2, 4), n = rnd(1, d - 1); return { kind: 'shade', d: d, n: n, shape: 'pizza' }; },
        function () { return identify(2, 4, 'pizza'); },
        function () { return Math.random() < 0.5 ? readMcq(rnd(2, 4)) : writeFrac(rnd(2, 4)); },
        whyFracBasic
      ],
      review: function () { return Math.random() < 0.5 ? readMcq(rnd(2, 8)) : identify(2, 6, 'pizza'); }
    },
    {
      id: 'f2', title: '분수 읽고 쓰기 (5~8조각)', goal: '조각이 많아져도 읽는 법은 같아요',
      stages: [
        function () { var d = rnd(5, 8), n = rnd(1, d - 1); return { kind: 'shade', d: d, n: n, shape: 'bar' }; },
        function () { return identify(5, 8, 'bar'); },
        function () { return Math.random() < 0.5 ? readMcq(rnd(5, 8)) : writeFrac(rnd(5, 8)); },
        whyFracBasic
      ],
      review: function () { return Math.random() < 0.5 ? writeFrac(rnd(3, 8)) : identify(3, 8, 'bar'); }
    },
    {
      id: 'f3', title: '분수는 수직선 위의 숫자', goal: '분수도 0과 1 사이 어딘가에 있는 수예요',
      stages: [
        function () { var d = rnd(2, 6), n = rnd(1, d - 1); return lineQ(d, n, { bar: true, reading: true, prompt: '막대에서 색칠한 만큼이 어디까지인지 보고, 수직선에 ' + F(n, d, true) + ' 을(를) 놓아 봐.' }); },
        function () { var d = rnd(3, 6), n = rnd(1, d - 1); return inp({ prompt: '몬스터 배가 있는 곳은 어떤 분수일까?', visual: V.numberLine(d, { marker: n }), lines: [[{ fr: [n, d] }]], after: '정답! ' + F(n, d, true), explain: '0과 1 사이를 ' + d + '칸으로 나눈 것 중 ' + n + '번째 칸이라 ' + F(n, d, true), key: '수직선 분수' }); },
        function (ctx) { var d = rnd(3, 8), n = rnd(1, d - 1); return lineQ(d, n, { reading: ctx && ctx.prog < ctx.need / 2, prompt: '수직선 위에 ' + F(n, d, ctx && ctx.prog < ctx.need / 2) + ' 을(를) 놓아 봐.' }); },
        function () {
          var d = rnd(3, 6);
          return pick([
            function () { return mcq({ monster: 'wave', claim: '"1/' + d + ' 은 수직선에서 ' + d + ' 근처에 있어!"', prompt: '어디가 틀렸을까?', options: ['1/' + d + ' 은 0과 1 사이, 0에 가까운 곳에 있어', '맞는 말이야', '1/' + d + ' 은 1보다 오른쪽에 있어'], explain: '분수 ' + F(1, d, true) + ' 은 1을 ' + d + '칸으로 나눈 것 중 1칸이에요.', key: '수직선 분수' }); },
            function () { return mcq({ prompt: '수직선에서 1과 같은 자리에 있는 분수는?', visual: V.numberLine(d, { labels: true }), options: [F(d, d, true), F(1, d, true), F(d - 1, d, true)], explain: d + '칸 중 ' + d + '칸을 다 가면 1이에요.', key: '분수와 전체' }); }
          ])();
        }
      ],
      review: function () { var d = rnd(3, 8), n = rnd(1, d - 1); return lineQ(d, n, { prompt: '수직선 위에 ' + F(n, d) + ' 을(를) 놓아 봐.' }); }
    },
    {
      id: 'f4', title: '1/2, 1/3, 1/4... 누가 더 클까?', goal: '많이 나눌수록 한 조각은 작아져요',
      stages: [
        function () { var p = twoDiff(2, 6); return compareQ([1, p[0]], [1, p[1]], false, 'bar', true); },
        function () { var p = twoDiff(2, 8); return compareQ([1, p[0]], [1, p[1]], false, 'pizza', true); },
        function (ctx) { var p = twoDiff(2, 9); return compareQ([1, p[0]], [1, p[1]], false, null, ctx && ctx.prog < ctx.need / 2); },
        function () { var p = [2, rnd(3, 6)]; return mcq({ monster: 'wave', claim: '"1/' + p[1] + ' 이 1/2보다 커! ' + p[1] + '이 2보다 크니까!"', prompt: '어디가 틀렸을까?', visual: V.bar(2, 1, false, 360) + V.bar(p[1], 1, false, 360), options: ['똑같이 더 많이 나눌수록 한 조각은 작아져서 1/2이 더 커', '맞는 말이야', '둘은 크기가 같아'], explain: '피자를 ' + p[1] + '명이 나눠 먹으면 2명이 나눌 때보다 한 조각이 작아요.', key: '단위분수 비교' }); }
      ],
      review: function () { var p = twoDiff(2, 9); return compareQ([1, p[0]], [1, p[1]], false, null, false); }
    },
    {
      id: 'f5', title: '분모가 같은 분수 비교', goal: '같은 크기 조각이면 많은 쪽이 커요',
      stages: [
        function () { var d = rnd(4, 8), p = twoDiff(1, d - 1); return compareQ([p[0], d], [p[1], d], true, 'bar', true); },
        function () { var d = rnd(4, 8), p = twoDiff(1, d - 1); return compareQ([p[0], d], [p[1], d], true, 'pizza', true); },
        function (ctx) { var d = rnd(4, 9), p = twoDiff(1, d - 1); return compareQ([p[0], d], [p[1], d], true, null, ctx && ctx.prog < ctx.need / 2); },
        function () { var d = rnd(5, 8); return mcq({ monster: 'wave', claim: '"2/' + d + ' 랑 4/' + d + ' 중에 뭐가 더 큰지는 알 수 없어!"', prompt: '어떻게 생각해?', visual: V.bar(d, 2, false, 360) + V.bar(d, 4, false, 360), options: ['분모가 같으면 같은 크기 조각이라 4/' + d + ' 가 더 커', '맞아, 알 수 없어', '2/' + d + ' 가 더 커'], explain: '둘 다 ' + d + '조각으로 나눈 것이라 조각 수가 많은 쪽이 커요.', key: '분모 같은 분수 비교' }); }
      ],
      review: function () { var d = rnd(4, 9), p = twoDiff(1, d - 1); return compareQ([p[0], d], [p[1], d], true, null, false); }
    },
    {
      id: 'f6', title: '크기가 같은 분수', goal: '1/2과 2/4는 같은 자리에 있어요',
      stages: [
        function () { var d = rnd(2, 4), n = rnd(1, d - 1); return lineQ(d * 2, n * 2, { ref: { d: d, n: n }, reading: true, prompt: '위 수직선의 ' + F(n, d, true) + ' 과(와) 같은 자리를 아래 수직선에서 찾아 봐.', key: '크기가 같은 분수' }); },
        function () { var d = rnd(2, 4), n = rnd(1, d - 1); return inp({ prompt: '두 막대에 색칠한 길이가 같아. 빈칸을 채워 봐.', visual: '<div>' + V.bar(d, n, false, 420) + '<br>' + V.bar(d * 2, n * 2, false, 420) + '</div>', lines: [[F(n, d), ' = ', { fr: [n * 2, d * 2], fixD: true }]], after: F(n, d, true) + ' = ' + F(n * 2, d * 2, true), explain: '조각을 반으로 자르면 조각 수가 2배가 돼요: ' + F(n * 2, d * 2), key: '크기가 같은 분수' }); },
        function () { var d = rnd(2, 4), n = rnd(1, d - 1), k = rnd(2, 3); return inp({ prompt: '빈칸을 채워 봐.', lines: [[F(n, d), ' = ', { fr: [n * k, d * k], fixD: true }]], explain: '분모가 ' + k + '배가 되면 분자도 ' + k + '배: ' + F(n * k, d * k), key: '크기가 같은 분수' }); },
        function () { return mcq({ monster: 'wave', claim: '"2/4는 조각이 2개니까 1/2보다 커!"', prompt: '어디가 틀렸을까?', visual: V.bar(2, 1, false, 360) + V.bar(4, 2, false, 360), options: ['조각이 2배 많아진 대신 한 조각이 절반 크기라서 둘은 같아', '맞는 말이야', '2/4가 더 작아'], explain: '수직선에서 1/2과 2/4는 같은 자리에 있어요.', key: '크기가 같은 분수' }); }
      ],
      review: function () { var d = rnd(2, 4), n = rnd(1, d - 1), k = rnd(2, 3); return inp({ prompt: '빈칸을 채워 봐.', lines: [[F(n, d), ' = ', { fr: [n * k, d * k], fixD: true }]], key: '크기가 같은 분수' }); }
    }
  ];

  /* ---------- 나눗셈 숲 ---------- */
  var div = [
    {
      id: 'd1', title: '똑같이 나누기', goal: '나눗셈은 똑같이 나눠 주는 거예요',
      stages: [
        function () { var g = rnd(2, 4), q = rnd(2, 5); return { kind: 'share', total: g * q, g: g }; },
        function () { var g = rnd(2, 4), q = rnd(2, 6); return inp({ prompt: (g * q) + '개를 ' + g + '접시에 똑같이 나눴어. 한 접시에 몇 개?', visual: V.groups(q, g), lines: [[(g * q) + ' ÷ ' + g + ' = ', { a: q }]], key: '나눗셈의 뜻', explain: g + '접시에 ' + q + '개씩이면 ' + g * q + '개예요.' }); },
        function (ctx) { var g = rnd(2, 5), q = rnd(2, 9); return inp({ prompt: '답을 써 봐.' + (ctx && ctx.prog < ctx.need / 2 ? ' (' + g * q + ' 나누기 ' + g + ')' : ''), lines: [[(g * q) + ' ÷ ' + g + ' = ', { a: q }]], key: (g * q) + '÷' + g, explain: g + ' × ' + q + ' = ' + g * q + ' 이니까 답은 ' + q }); },
        function () { var g = rnd(3, 4), q = rnd(3, 5); return mcq({ monster: 'leaf', claim: '"' + g * q + ' ÷ ' + g + ' = ' + q + ' 이 맞는지 어떻게 확인할 수 있을까?"', prompt: '좋은 방법을 골라 봐.', options: [g + ' × ' + q + ' = ' + g * q + ' 인지 곱해 봐', g * q + ' + ' + g + ' 를 해 봐', g * q + ' − ' + q + ' 를 해 봐'], explain: '나눗셈은 곱셈으로 확인할 수 있어요.', key: '나눗셈과 곱셈' }); }
      ],
      review: function () { var g = rnd(2, 5), q = rnd(2, 9); return inp({ prompt: '답을 써 봐.', lines: [[(g * q) + ' ÷ ' + g + ' = ', { a: q }]], key: (g * q) + '÷' + g }); }
    },
    {
      id: 'd2', title: '곱셈구구로 나눗셈 하기', goal: '□ × 4 = 20 이면 20 ÷ 4 = □',
      stages: [
        function () { var b = rnd(3, 6), q = rnd(2, 5); return inp({ prompt: '한 줄에 ' + b + '개씩, 모두 ' + b * q + '개야. 몇 줄일까?', visual: V.dots(q, b), lines: [[b + ' × ', { a: q, sm: 1 }, ' = ' + b * q]], key: '나눗셈과 곱셈' }); },
        function () { var b = rnd(3, 9), q = rnd(2, 6); return inp({ prompt: '곱셈을 이용해 나눗셈을 풀어 봐.', visual: V.dots(q, b), lines: [[b + ' × ', { a: q, sm: 1 }, ' = ' + b * q], [b * q + ' ÷ ' + b + ' = ', { a: q }]], key: (b * q) + '÷' + b }); },
        function (ctx) { var b = rnd(2, 9), q = rnd(2, 9); var l = [[b * q + ' ÷ ' + b + ' = ', { a: q }]]; if (ctx && ctx.prog < ctx.need / 2) l.unshift([b + ' × ', { a: q, sm: 1 }, ' = ' + b * q]); return inp({ prompt: '답을 써 봐.', lines: l, key: (b * q) + '÷' + b, explain: b + ' × ' + q + ' = ' + b * q + ' 이니까 ' + b * q + ' ÷ ' + b + ' = ' + q }); },
        function () { var b = rnd(4, 6), q = rnd(3, 5); return mcq({ monster: 'leaf', claim: '"' + b * q + ' ÷ ' + b + ' = ' + q + ' 이면 ' + b * q + ' ÷ ' + q + ' = ' + b + ' 도 맞아?"', prompt: '어떻게 생각해?', options: ['맞아, ' + b + ' × ' + q + ' = ' + b * q + ' 이라 둘 다 맞아', '아니야, 하나만 맞아', '나눗셈은 순서를 바꿀 수 있어서 맞아'], explain: '곱셈식 하나로 나눗셈식 두 개를 만들 수 있어요.', key: '나눗셈과 곱셈' }); }
      ],
      review: function () { var b = rnd(2, 9), q = rnd(2, 9); return inp({ prompt: '답을 써 봐.', lines: [[b * q + ' ÷ ' + b + ' = ', { a: q }]], key: (b * q) + '÷' + b }); }
    }
  ];

  /* ---------- 덧셈·뺄셈 마을 ---------- */
  function digits(x) { return [Math.floor(x / 100), Math.floor(x / 10) % 10, x % 10]; }
  function carryPair() {
    var a, b;
    var t = 0;
    do { a = rnd(110, 680); b = rnd(110, 299); t++; } while (((a % 10) + (b % 10) < 10 || a + b > 999) && t < 100);
    if (t >= 100) return [247, 186];
    return [a, b];
  }
  function borrowPair() {
    var a, b;
    var t = 0;
    do { a = rnd(300, 950); b = rnd(110, a - 50); t++; } while ((a % 10) >= (b % 10) && t < 100);
    if (t >= 100) return [523, 178];
    return [a, b];
  }
  var add = [
    {
      id: 'a1', title: '세 자리 수와 자릿값', goal: '백, 십, 일 모형으로 수를 만들어요',
      stages: [
        function () { return { kind: 'blocks', start: 0, target: rnd(120, 480), prompt: '수 모형으로 이 수를 만들어 봐.' }; },
        function () { var t = rnd(101, 999); return inp({ prompt: '수 모형이 나타내는 수는?', visual: V.blocks(t), lines: [['', { a: t }]], key: '자릿값' }); },
        function () { var t = rnd(101, 999), d = digits(t); return inp({ prompt: '빈칸을 채워 봐.', lines: [[t + ' = ' + d[0] * 100 + ' + ', { a: d[1] * 10 }, ' + ' + d[2]]], key: '자릿값', explain: t + '에서 ' + d[1] + '은 십의 자리라서 ' + d[1] * 10 + '을 나타내요.' }); },
        function () { var h = rnd(2, 9), o = rnd(1, 9); return mcq({ monster: 'rock', claim: '"' + h + '0' + o + '에서 0은 없어도 돼. ' + h + o + '랑 같아!"', prompt: '어디가 틀렸을까?', options: ['0은 십의 자리가 비어 있다는 뜻이라 꼭 있어야 해', '맞는 말이야', '0은 일의 자리를 뜻해'], explain: h + '0' + o + ' = ' + h + '00 + ' + o + ' 이고, ' + h + o + '는 훨씬 작은 수예요.', key: '자릿값' }); }
      ],
      review: function () { var t = rnd(101, 999), d = digits(t); return inp({ prompt: '빈칸을 채워 봐.', lines: [[t + ' = ' + d[0] * 100 + ' + ', { a: d[1] * 10 }, ' + ' + d[2]]], key: '자릿값' }); }
    },
    {
      id: 'a2', title: '세 자리 덧셈 (받아올림)', goal: '일의 자리가 10이 넘으면 십의 자리로 1 올려요',
      stages: [
        function () { var p = carryPair(), x = digits(p[0]), y = digits(p[1]); return inp({ prompt: p[0] + ' + ' + p[1] + ' : 같은 모형끼리 모아 봐.', visual: V.blocks(p[0]) + '<b style="font-size:30px">+</b>' + V.blocks(p[1]), lines: [['일 모형: ', { a: x[2] + y[2], sm: 1 }, '개'], ['십 모형: ', { a: x[1] + y[1], sm: 1 }, '개'], ['백 모형: ', { a: x[0] + y[0], sm: 1 }, '개']], key: '받아올림 덧셈', explain: '일 모형이 10개가 넘으면 십 모형 1개로 바꿀 수 있어요.' }); },
        function () { var p = carryPair(); return inp({ prompt: '두 수를 합치면? (일 모형 10개 = 십 모형 1개)', visual: V.blocks(p[0]) + '<b style="font-size:30px">+</b>' + V.blocks(p[1]), lines: [[p[0] + ' + ' + p[1] + ' = ', { a: p[0] + p[1] }]], key: '받아올림 덧셈' }); },
        function () { var p = carryPair(); return inp({ prompt: '답을 써 봐.', lines: [[p[0] + ' + ' + p[1] + ' = ', { a: p[0] + p[1] }]], key: '받아올림 덧셈', explain: '일의 자리: ' + (p[0] % 10) + ' + ' + (p[1] % 10) + ' = ' + ((p[0] % 10) + (p[1] % 10)) + ' → ' + (((p[0] % 10) + (p[1] % 10)) % 10) + '을 쓰고 1을 십의 자리로 올려요. 답은 ' + (p[0] + p[1]) }); },
        function () { var p = carryPair(), x = digits(p[0]), y = digits(p[1]); var wrong = ((x[0] + y[0]) % 10) * 100 + ((x[1] + y[1]) % 10) * 10 + ((x[2] + y[2]) % 10); return mcq({ monster: 'rock', claim: '"' + p[0] + ' + ' + p[1] + ' = ' + wrong + ' 이야!"', prompt: '어디가 틀렸을까?', options: ['일의 자리에서 10이 넘으면 십의 자리로 1을 올려야 해', '맞는 말이야', '백의 자리를 빼야 해'], explain: '바른 답은 ' + (p[0] + p[1]) + ' 이에요.', key: '받아올림 덧셈' }); }
      ],
      review: function () { var p = carryPair(); return inp({ prompt: '답을 써 봐.', lines: [[p[0] + ' + ' + p[1] + ' = ', { a: p[0] + p[1] }]], key: '받아올림 덧셈' }); }
    },
    {
      id: 'a3', title: '세 자리 뺄셈 (받아내림)', goal: '뺄 수 없으면 윗자리에서 10을 빌려 와요',
      stages: [
        function () { var a = rnd(250, 590), d = digits(a), b = rnd(1, d[0] - 1) * 100 + rnd(0, d[1]) * 10 + rnd(0, d[2]); return { kind: 'blocks', start: a, target: a - b, prompt: a + '에서 ' + b + '만큼 모형을 빼 봐.' }; },
        function () { var a = rnd(320, 790), d = digits(a), b = rnd(1, d[0] - 1) * 100 + rnd(0, d[1]) * 10 + rnd(0, d[2]); return inp({ prompt: '모형 ' + a + '에서 ' + b + '를 빼면?', visual: V.blocks(a), lines: [[a + ' − ' + b + ' = ', { a: a - b }]], key: '뺄셈' }); },
        function () { var p = borrowPair(); return inp({ prompt: '답을 써 봐.', lines: [[p[0] + ' − ' + p[1] + ' = ', { a: p[0] - p[1] }]], key: '받아내림 뺄셈', explain: '일의 자리 ' + (p[0] % 10) + '에서 ' + (p[1] % 10) + '를 뺄 수 없으니 십의 자리에서 10을 빌려 와요. 답은 ' + (p[0] - p[1]) }); },
        function () { var p = borrowPair(), x = digits(p[0]), y = digits(p[1]); var wrong = Math.abs(x[0] - y[0]) * 100 + Math.abs(x[1] - y[1]) * 10 + Math.abs(x[2] - y[2]); if (wrong === p[0] - p[1]) wrong += 10; return mcq({ monster: 'rock', claim: '"' + p[0] + ' − ' + p[1] + ' = ' + wrong + ' 이야! 큰 수에서 작은 수를 뺐지."', prompt: '어디가 틀렸을까?', options: ['일의 자리에서 뺄 수 없으면 십의 자리에서 10을 빌려 와야 해', '맞는 말이야', '덧셈으로 바꿔야 해'], explain: '바른 답은 ' + (p[0] - p[1]) + ' 이에요.', key: '받아내림 뺄셈' }); }
      ],
      review: function () { var p = borrowPair(); return inp({ prompt: '답을 써 봐.', lines: [[p[0] + ' − ' + p[1] + ' = ', { a: p[0] - p[1] }]], key: '받아내림 뺄셈' }); }
    }
  ];

  var REGIONS = [
    { id: 'add', name: '덧셈·뺄셈 마을', requires: null, monster: 'rock', x: 17, y: 82, steps: add },
    { id: 'mul', name: '곱셈 원리 동굴', requires: 'add', monster: 'eye', x: 38, y: 66, steps: mul },
    { id: 'gugu', name: '구구단 화산', requires: 'mul', monster: 'flame', x: 64, y: 50, steps: gugu },
    { id: 'frac', name: '분수 바다', requires: 'mul', monster: 'wave', x: 30, y: 30, steps: frac },
    { id: 'div', name: '나눗셈 숲', requires: 'gugu', monster: 'leaf', x: 76, y: 20, steps: div }
  ];
  REGIONS.forEach(function (r) { r.subject = 'math'; });
  // 학교 건물 (과목). regions가 빈 과목은 아직 공사 중
  var SUBJECTS = [
    { id: 'math', name: '수학 동', color: '#FF8A3D', soft: '#FFF4EA', monster: 'flame', regions: REGIONS },
    { id: 'kor', name: '국어 동', color: '#2FA37A', soft: '#EAF7F1', monster: 'leaf', regions: [] },
    { id: 'eng', name: '영어 동', color: '#3A8FD9', soft: '#E8F2FC', monster: 'wave', regions: [] },
    { id: 'type', name: '타자 연습실', color: '#8E73FF', soft: '#F1EEFF', monster: 'guide', regions: [], custom: true }
  ];
  var STAGE_NAMES = ['만져보기', '그림으로 보기', '식으로 풀기', '왜 그럴까?'];
  var STAGE_NEED = [2, 3, 6, 2];
  var ALL = [];
  SUBJECTS.forEach(function (sb) { sb.regions.forEach(function (r) { r.subject = sb.id; r.steps.forEach(function (s) { s.region = r.id; s.subject = sb.id; ALL.push(s); }); }); });
  function step(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i]; return null; }
  function region(id) { var all = []; SUBJECTS.forEach(function (sb) { all = all.concat(sb.regions); }); for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i]; return null; }
  function subject(id) { for (var i = 0; i < SUBJECTS.length; i++) if (SUBJECTS[i].id === id) return SUBJECTS[i]; return null; }
  // 다른 과목 파일(korean.js, english.js)이 지역을 더할 때 사용
  function addRegions(sid, regions, stageNames) {
    var sb = subject(sid); if (stageNames) sb.stageNames = stageNames;
    regions.forEach(function (r) { r.subject = sid; sb.regions.push(r); r.steps.forEach(function (st) { st.id = sid + '-' + st.id; st.region = r.id; st.subject = sid; ALL.push(st); }); });
  }
  function stageNames(st) { var sb = st && subject(st.subject); return (sb && sb.stageNames) || STAGE_NAMES; }
  return { SUBJECTS: SUBJECTS, subject: subject, addRegions: addRegions, stageNames: stageNames, mcq: mcq, inp: inp, rndNot: rndNot, REGIONS: REGIONS, ALL: ALL, STAGE_NAMES: STAGE_NAMES, STAGE_NEED: STAGE_NEED, step: step, region: region, rnd: rnd, pick: pick, shuffle: shuffle, STRAT: STRAT };
})();
