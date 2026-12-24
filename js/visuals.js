/* 그림 도우미: 사탕 배열, 피자, 막대, 수직선, 수 모형, 몬스터 */
var V = (function () {
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function reading(n, d) { return d + '분의 ' + n; }
  function frac(n, d, withReading) {
    return '<span class="frac"><span class="fn">' + n + '</span><span class="bar"></span><span class="fd">' + d + '</span></span>' +
      (withReading ? '<span class="reading">' + reading(n, d) + '</span>' : '');
  }
  // rows x cols 사탕 배열. opts.split: 앞쪽 몇 열을 주황, 나머지 보라. opts.fadeFrom: 이 열부터 흐리게
  function dots(rows, cols, opts) {
    opts = opts || {};
    var h = '<div class="dots" style="grid-template-columns:repeat(' + cols + ',24px)" role="img" aria-label="' + cols + '개씩 ' + rows + '줄">';
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var cls = 'dot';
      if (opts.fadeFrom != null && c >= opts.fadeFrom) cls += ' fade';
      else if (opts.split != null && c >= opts.split) cls += ' b';
      h += '<div class="' + cls + '"></div>';
    }
    return h + '</div>';
  }
  function groups(n, k) {
    var h = '<div class="plates">';
    for (var g = 0; g < k; g++) {
      h += '<div class="plate">';
      for (var i = 0; i < n; i++) h += '<div class="dot"></div>';
      h += '</div>';
    }
    return h + '</div>';
  }
  function pizza(d, shaded, clickable, size) {
    size = size || 220;
    var r = 100, cx = 110, cy = 110, h = '';
    var set = Array.isArray(shaded) ? shaded : null;
    for (var i = 0; i < d; i++) {
      var on = set ? set.indexOf(i) >= 0 : i < shaded;
      var fill = on ? '#FF8A3D' : '#FFE7B8';
      if (d === 1) {
        h += '<circle data-i="0" cx="110" cy="110" r="100" fill="' + fill + '" stroke="#C98A2E" stroke-width="4"/>';
        continue;
      }
      var a0 = -Math.PI / 2 + (i * 2 * Math.PI) / d, a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / d;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      h += '<path data-i="' + i + '" d="M' + cx + ' ' + cy + ' L' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + 'Z" fill="' + fill + '" stroke="#C98A2E" stroke-width="4"/>';
    }
    return '<svg class="' + (clickable ? 'click' : '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 220 220" role="img" aria-label="피자 ' + d + '조각">' + h + '</svg>';
  }
  function bar(d, shaded, clickable, width) {
    width = width || 520;
    var w = 500 / d, h = '';
    var set = Array.isArray(shaded) ? shaded : null;
    for (var i = 0; i < d; i++) {
      var on = set ? set.indexOf(i) >= 0 : i < shaded;
      h += '<rect class="cell" data-i="' + i + '" x="' + (10 + i * w).toFixed(2) + '" y="10" width="' + w.toFixed(2) + '" height="60" fill="' + (on ? '#8E73FF' : '#F1EEFF') + '" stroke="#5B3FD9" stroke-width="3"/>';
    }
    return '<svg class="' + (clickable ? 'click' : '') + '" width="' + width + '" viewBox="0 0 520 80" role="img" aria-label="막대 ' + d + '칸" style="max-width:100%">' + h + '</svg>';
  }
  // 수직선: 0~1을 d칸. opts: marker(눈금 번호), labels(true면 모든 눈금에 분수), readings, color, id
  function numberLine(d, opts) {
    opts = opts || {};
    var color = opts.color || '#1F2A44', x0 = 40, x1 = 680, h = '';
    h += '<line x1="' + x0 + '" y1="60" x2="' + x1 + '" y2="60" stroke="' + color + '" stroke-width="5" stroke-linecap="round"/>';
    for (var i = 0; i <= d; i++) {
      var x = x0 + ((x1 - x0) * i) / d;
      h += '<line x1="' + x + '" y1="44" x2="' + x + '" y2="76" stroke="' + color + '" stroke-width="4" stroke-linecap="round"/>';
      var lab = i === 0 ? '0' : i === d ? '1' : (opts.labels ? i + '/' + d : '');
      if (lab) h += '<text x="' + x + '" y="102" text-anchor="middle" font-size="18" font-weight="700" fill="#1F2A44">' + lab + '</text>';
      if (opts.readings && i > 0 && i < d) h += '<text x="' + x + '" y="122" text-anchor="middle" font-size="12" fill="#4A5872">' + reading(i, d) + '</text>';
      if (opts.clickable) h += '<rect class="cell" data-i="' + i + '" x="' + (x - (x1 - x0) / d / 2) + '" y="0" width="' + ((x1 - x0) / d) + '" height="130" fill="transparent"/>';
    }
    if (opts.marker != null) {
      var mx = x0 + ((x1 - x0) * opts.marker) / d;
      h += '<g transform="translate(' + (mx - 18) + ',0)"><path d="M0 20 Q0 2 18 2 Q36 2 36 20 L36 34 L18 44 L0 34Z" fill="#FF8A3D" stroke="#fff" stroke-width="3"/><circle cx="12" cy="18" r="4" fill="#fff"/><circle cx="24" cy="18" r="4" fill="#fff"/><circle cx="12" cy="19" r="2" fill="#1F2A44"/><circle cx="24" cy="19" r="2" fill="#1F2A44"/></g>';
    }
    var top = 0, pre = '';
    if (opts.barN != null) {
      top = 80;
      for (var j = 0; j < d; j++) {
        var bx = x0 + ((x1 - x0) * j) / d;
        pre += '<rect x="' + bx + '" y="6" width="' + ((x1 - x0) / d) + '" height="56" fill="' + (j < opts.barN ? '#8E73FF' : '#F1EEFF') + '" stroke="#5B3FD9" stroke-width="3"/>';
      }
      pre += '<line x1="' + (x0 + ((x1 - x0) * opts.barN) / d) + '" y1="62" x2="' + (x0 + ((x1 - x0) * opts.barN) / d) + '" y2="120" stroke="#5B3FD9" stroke-width="2" stroke-dasharray="4 4"/>';
    }
    return '<svg class="linewrap' + (opts.clickable ? ' click' : '') + '" viewBox="0 0 720 ' + (132 + top) + '" role="img" aria-label="0부터 1까지 수직선">' + pre + '<g transform="translate(0,' + top + ')">' + h + '</g></svg>';
  }
  function blocks(num) {
    var hu = Math.floor(num / 100), te = Math.floor((num % 100) / 10), on = num % 10, h = '<div class="blocks" role="img" aria-label="수 모형 ' + num + '">';
    var g = '';
    for (var i = 0; i < hu; i++) g += '<div class="bk-h"></div>';
    if (g) h += '<div class="bk-group">' + g + '</div>';
    g = '';
    for (i = 0; i < te; i++) g += '<div class="bk-t"></div>';
    if (g) h += '<div class="bk-group">' + g + '</div>';
    g = '';
    for (i = 0; i < on; i++) g += '<div class="bk-o"></div>';
    if (g) h += '<div class="bk-group" style="max-width:60px">' + g + '</div>';
    return h + '</div>';
  }
  // 몬스터 (모두 이 게임을 위해 새로 그린 캐릭터)
  function monster(kind, size, label) {
    size = size || 80;
    var body;
    var eyes2 = '<circle cx="30" cy="38" r="8" fill="#fff"/><circle cx="50" cy="38" r="8" fill="#fff"/><circle cx="31" cy="39" r="3.5" fill="#1F2A44"/><circle cx="51" cy="39" r="3.5" fill="#1F2A44"/>';
    switch (kind) {
      case 'flame':
        body = '<path d="M40 2 C47 13 43 17 49 21 C53 15 56 12 57 8 C67 21 71 33 69 47 Q68 69 40 72 Q12 69 11 47 C9 33 15 23 23 15 C24 20 27 23 31 23 C28 13 33 8 40 2Z" fill="#FF5D5D"/><path d="M40 27 C44 35 53 37 53 49 Q53 63 40 64 Q27 63 27 49 C27 39 36 36 40 27Z" fill="#FFC93D"/><circle cx="31" cy="42" r="6" fill="#fff"/><circle cx="49" cy="42" r="6" fill="#fff"/><circle cx="32" cy="43" r="2.6" fill="#1F2A44"/><circle cx="48" cy="43" r="2.6" fill="#1F2A44"/><path d="M32 55 L36 52 L40 55 L44 52 L48 55" stroke="#1F2A44" stroke-width="2.5" fill="none" stroke-linejoin="round"/>';
        break;
      case 'eye':
        body = '<path d="M12 62 Q8 18 40 14 Q72 18 68 62 Q60 72 52 63 Q46 72 40 63 Q34 72 28 63 Q20 72 12 62Z" fill="#2FA37A"/><circle cx="40" cy="36" r="12" fill="#fff"/><circle cx="42" cy="37" r="5" fill="#1F2A44"/><path d="M30 54 Q40 50 50 54" stroke="#1F2A44" stroke-width="3" fill="none" stroke-linecap="round"/>';
        break;
      case 'wave':
        body = '<path d="M8 60 Q6 24 40 16 Q74 24 72 60 Q64 52 56 60 Q48 52 40 60 Q32 52 24 60 Q16 52 8 60Z" fill="#3A8FD9"/><path d="M26 16 Q30 4 40 8 Q50 4 54 16" stroke="#3A8FD9" stroke-width="6" fill="none" stroke-linecap="round"/>' + eyes2 + '<path d="M34 50 Q40 46 46 50" stroke="#1F2A44" stroke-width="3" fill="none" stroke-linecap="round"/>';
        break;
      case 'leaf':
        body = '<path d="M40 8 Q70 20 66 50 Q62 72 40 72 Q18 72 14 50 Q10 20 40 8Z" fill="#7BC74D"/><path d="M40 8 Q44 0 52 2 Q48 10 40 8Z" fill="#2F6B57"/>' + eyes2 + '<path d="M32 54 Q40 60 48 54" stroke="#1F2A44" stroke-width="3" fill="none" stroke-linecap="round"/>';
        break;
      case 'rock':
        body = '<path d="M10 64 L14 30 L30 14 L54 12 L70 30 L72 64Z" fill="#9AA6B8"/><path d="M22 30 L30 26 M52 24 L60 30" stroke="#55657A" stroke-width="3" stroke-linecap="round"/>' + eyes2 + '<path d="M32 54 H48" stroke="#1F2A44" stroke-width="3" stroke-linecap="round"/>';
        break;
      default: // 뿔뿔이 (안내 몬스터)
        body = '<path d="M22 22 L16 6 L32 16Z M58 22 L64 6 L48 16Z" fill="#FF8A3D"/><path d="M12 62 Q8 18 40 14 Q72 18 68 62 Q60 72 52 63 Q46 72 40 63 Q34 72 28 63 Q20 72 12 62Z" fill="#8E73FF"/>' + eyes2 + '<path d="M32 52 Q40 58 48 52" stroke="#1F2A44" stroke-width="3" fill="none" stroke-linecap="round"/>';
    }
    var a = label ? 'role="img" aria-label="' + esc(label) + '"' : 'aria-hidden="true"';
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 80 80" ' + a + ' style="flex:none">' + body + '</svg>';
  }
  var ICON = {
    check: '<svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12 l5 5 L19 7" stroke="#2FA37A" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11 V8 a4 4 0 0 1 8 0 V11" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    star: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 l3 6.5 7 .8 -5.2 4.8 1.4 7 L12 17.6 5.8 21.1 7.2 14.1 2 9.3 9 8.5Z" fill="#FFC93D"/></svg>',
    fire: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 C8 7 6 10 6 14 a6 6 0 0 0 12 0 C18 10 16 7 12 2Z" fill="#FF8A3D"/></svg>',
    sound: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    cal: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    ticket: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7 h18 v3 a2 2 0 0 0 0 4 v3 H3 v-3 a2 2 0 0 0 0-4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>'
  };
  return { esc: esc, reading: reading, frac: frac, dots: dots, groups: groups, pizza: pizza, bar: bar, numberLine: numberLine, blocks: blocks, monster: monster, ICON: ICON };
})();
