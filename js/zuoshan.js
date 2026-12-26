/* 坐山（扶山）模块 —— 依《择吉一本通》第一章《千金歌》与「入宅择日」
 *
 * 书云：
 *   「但看山头并命位，五行生旺好推寻」——山头＝来龙入首一节及坐山，命位兼本山命与主命。
 *   「二要坐向逢三合」——借坐向补龙，三合补山则补之有立。
 *   「山头有煞怎奈何，贵人禄马喜相过；三奇诸德能降煞」——坐山犯煞只可化解，不可硬克。
 *   「生旺得合喜相逢，须避克破与刑冲」——忌克山、冲山、刑山。
 *   书页 5：「坐山原不可克制，可克则克倒坐山矣」「山头有杀，只可用化解而不可用制」。
 *   书页 7：「其余各山最忌支冲，灾忌天干克山」「四墓之山，不冲则不开」（辰戌丑未一字冲无忌，冲多则破）。
 *   书页 5 例：「亥龙作亥山巳向，只用酉丑金局以生亥龙就行，加巳字则冲破亥山」。
 *   入宅页：「新建以房子坐向和家主年命为核心」「不要冲坐山、不要犯山家三煞」「日课助旺坐山」。
 */
(function (global) {
  var C = global.ZeCalendar;

  /* 二十四山（顺时针）：壬子癸 丑艮寅 甲卯乙 辰巽巳 丙午丁 未坤申 庚酉辛 戌乾亥 */
  var SHAN24 = ['壬', '子', '癸', '丑', '艮', '寅', '甲', '卯', '乙', '辰', '巽', '巳',
    '丙', '午', '丁', '未', '坤', '申', '庚', '酉', '辛', '戌', '乾', '亥'];

  /* 山宫：二十四山每两山共一地支宫（壬属亥宫、癸属子宫……），冲山以宫论 */
  var GONG_OF = {
    '壬': 11, '子': 0, '癸': 0, '丑': 1, '艮': 1, '寅': 2,
    '甲': 2, '卯': 3, '乙': 3, '辰': 4, '巽': 4, '巳': 5,
    '丙': 5, '午': 6, '丁': 6, '未': 7, '坤': 7, '申': 8,
    '庚': 8, '酉': 9, '辛': 9, '戌': 10, '乾': 10, '亥': 11
  };

  /* 二十四山正五行（书云「以正五行论」） */
  var WX_OF = {
    '壬': '水', '子': '水', '癸': '水',
    '丑': '土', '艮': '土', '寅': '木',
    '甲': '木', '卯': '木', '乙': '木',
    '辰': '土', '巽': '木', '巳': '火',
    '丙': '火', '午': '火', '丁': '火',
    '未': '土', '坤': '土', '申': '金',
    '庚': '金', '酉': '金', '辛': '金',
    '戌': '土', '乾': '金', '亥': '水'
  };

  var MU = [4, 10, 1, 7];                 // 辰、戌、丑、未 四墓之山
  var SANHE = [                           // 地支三合局
    { name: '水', zhi: [8, 0, 4] },       // 申子辰
    { name: '木', zhi: [11, 3, 7] },      // 亥卯未
    { name: '火', zhi: [2, 6, 10] },      // 寅午戌
    { name: '金', zhi: [5, 9, 1] }        // 巳酉丑
  ];
  var KE = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };
  var SHENG = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  var HAI = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
  var XING = [[0, 3], [2, 5], [2, 8], [5, 8], [1, 10], [1, 7], [10, 7]];  // 子卯、寅巳、寅申、巳申、丑戌、丑未、戌未
  /* 天乙贵人：甲戊庚牛羊、乙己鼠猴、丙丁猪鸡、壬癸兔蛇、辛马虎 */
  var GUIREN = {
    0: [1, 7], 4: [1, 7], 6: [1, 7],
    1: [0, 8], 5: [0, 8],
    2: [11, 9], 3: [11, 9],
    8: [3, 5], 9: [3, 5],
    7: [2, 6]
  };
  var LU = { 0: 2, 1: 3, 2: 5, 3: 6, 4: 5, 5: 6, 6: 8, 7: 9, 8: 11, 9: 0 };

  /* 四墓之山专指辰戌丑未四山（乾坤艮巽不作开山之例） */
  function isMu(shan) { return ['辰', '戌', '丑', '未'].indexOf(shan) >= 0; }

  function idxOf(shan) { return SHAN24.indexOf(shan); }
  function xiangOf(shan) {
    var i = idxOf(shan);
    return i < 0 ? '' : SHAN24[(i + 12) % 24];
  }
  function sanHeOf(gong) {
    for (var i = 0; i < SANHE.length; i++) {
      if (SANHE[i].zhi.indexOf(gong) >= 0) return SANHE[i];
    }
    return null;
  }
  /* 三煞：申子辰年煞南（巳午未）、寅午戌年煞北（亥子丑）、亥卯未年煞西（申酉戌）、巳酉丑年煞东（寅卯辰） */
  function sanShaOf(zhi) {
    if ([8, 0, 4].indexOf(zhi) >= 0) return [5, 6, 7];
    if ([2, 6, 10].indexOf(zhi) >= 0) return [11, 0, 1];
    if ([11, 3, 7].indexOf(zhi) >= 0) return [8, 9, 10];
    return [2, 3, 4];
  }
  function yimaOf(dayZhi) {
    if ([8, 0, 4].indexOf(dayZhi) >= 0) return 2;    // 申子辰马在寅
    if ([2, 6, 10].indexOf(dayZhi) >= 0) return 8;   // 寅午戌马在申
    if ([5, 9, 1].indexOf(dayZhi) >= 0) return 11;   // 巳酉丑马在亥
    return 5;                                        // 亥卯未马在巳
  }
  function isXing(a, b) {
    if (a === b) return false;    // 同支作比和论，不作自刑
    for (var i = 0; i < XING.length; i++) {
      var p = XING[i];
      if ((p[0] === a && p[1] === b) || (p[1] === a && p[0] === b)) return true;
    }
    return false;
  }

  /* 扶山判定：info 为 dayInfo 结果，shan 为二十四山之一，ss 为当日神煞
     opts.jian 为兼山（所兼之邻山），opts.deg 为兼度（仅记录） */
  function analyze(info, shan, ss, opts) {
    if (!shan || !WX_OF[shan]) return null;
    opts = opts || {};
    var gong = GONG_OF[shan], wx = WX_OF[shan];
    var hits = [], veto = [], notes = [], adj = 0;

    var ps = [
      { l: '年', gz: info.gz.year },
      { l: '月', gz: info.gz.month },
      { l: '日', gz: info.gz.day }
    ];
    var chong = (gong + 6) % 12;
    /* 「四墓之山，不冲则不开」专指辰戌丑未四山；
       乾坤艮巽虽同宫于墓库，书归入「其余各山最忌支冲」，不作开山之例。 */
    var mu = isMu(shan);

    /* ---- 一、冲山 ---- */
    var chongList = ps.filter(function (p) { return p.gz.zhi === chong; });
    if (chongList.length) {
      if (mu) {
        var hasYearChong = chongList.some(function (p) { return p.l === '年'; });
        if (hasYearChong) {
          adj -= 12;
          hits.push({
            t: 'bad', k: '四墓岁冲', w: 12,
            d: '辰戌丑未山遇年支（太岁）相冲，书云「如果是岁冲（破）也凶」。'
          });
        } else if (chongList.length >= 2) {
          adj -= 18;
          veto.push('四墓重冲');
          hits.push({
            t: 'bad', k: '四墓重冲', w: 18,
            d: '辰戌丑未之山「不冲则不开」，然「冲多则破」，今见 ' + chongList.length + ' 支相冲。'
          });
        } else {
          adj += 4;
          hits.push({
            t: 'good', k: '四墓一冲', w: 4,
            d: '书云「月、日、时中只有一支相冲不妨」，辰戌丑未山得月/日一字冲之无忌。'
          });
        }
      } else {
        chongList.forEach(function (p) {
          var w = p.l === '日' ? 20 : p.l === '月' ? 12 : 8;
          adj -= w;
          hits.push({
            t: 'bad', k: p.l + '支冲山', w: w,
            d: p.l + '支' + C.ZHI[chong] + '冲坐山' + C.ZHI[gong] + '。书云「冲龙冲山冲命，是受众力之搏击也，凶可知矣」。'
          });
          if (p.l === '日') veto.push('日冲坐山');
        });
      }
    }

    /* ---- 一之二、冲兼山（书云「不能犯冲坐山、冲兼山」） ---- */
    if (opts.jian && GONG_OF[opts.jian] != null) {
      var jg = GONG_OF[opts.jian];
      if (jg !== gong) {
        var jchong = (jg + 6) % 12;
        var jHit = ps.filter(function (p) { return p.gz.zhi === jchong; });
        if (jHit.length) {
          var jw = jHit.some(function (p) { return p.l === '日'; }) ? 12 : 6;
          adj -= jw;
          hits.push({
            t: 'bad', k: '冲兼山', w: jw,
            d: '坐' + shan + '兼' + opts.jian + '，' + C.ZHI[jchong] + '冲兼山' + opts.jian
              + '之宫（兼度 ' + (opts.deg || 0) + '°）。书云「不能犯冲坐山、冲兼山」。'
          });
        }
      }
    }

    /* ---- 二、克山（灾忌天干克山） ---- */
    ps.forEach(function (p) {
      var gw = C.GAN_WUXING[p.gz.gan];
      if (KE[gw] === wx) {
        var w = p.l === '日' ? 20 : p.l === '月' ? 10 : 8;
        adj -= w;
        hits.push({
          t: 'bad', k: p.l + '干克山', w: w,
          d: p.l + '干' + C.GAN[p.gz.gan] + '（' + gw + '）克坐山' + shan + '（' + wx + '）。'
            + (p.l === '日' ? '书云「坐山原不可克制，可克则克倒坐山矣」。' : '')
        });
        if (p.l === '日') veto.push('日干克山');
      }
    });

    /* ---- 三、刑山、害山 ---- */
    var dz = info.gz.day.zhi;
    if (isXing(dz, gong)) {
      adj -= 8;
      hits.push({
        t: 'bad', k: '日支刑山', w: 8,
        d: '日支' + C.ZHI[dz] + '刑坐山' + C.ZHI[gong] + '。书云忌「刑龙刑山刑命」。'
      });
    }
    if (HAI[dz] === gong) {
      adj -= 5;
      hits.push({
        t: 'bad', k: '日支害山', w: 5,
        d: '日支' + C.ZHI[dz] + '害坐山' + C.ZHI[gong] + '。'
      });
    }

    /* ---- 四、三合补山：同气局补、生山局补；冲山之字不作补 ---- */
    var buBest = null;
    SANHE.forEach(function (g) {
      var kind = g.name === wx ? '同气' : (SHENG[g.name] === wx ? '生山' : '');
      if (!kind) return;
      var n = 0;
      g.zhi.forEach(function (z) {
        if (z === chong) return;                 // 书云「加巳字则冲破亥山」，冲山之字不可用
        ps.forEach(function (p) { if (p.gz.zhi === z) n++; });
      });
      if (!n) return;
      var bu = n >= 2 ? 12 : 4;                  // 三合两字即成半合
      if (!buBest || bu > buBest.bu) buBest = { bu: bu, n: n, ju: g.name, kind: kind };
    });
    if (buBest) {
      adj += buBest.bu;
      hits.push({
        t: 'good', k: '三合补山', w: buBest.bu,
        d: '坐山' + shan + '（' + wx + '）得' + buBest.ju + '局' + buBest.kind + '（' + buBest.n
          + ' 字）。书云「二要坐向逢三合」，三合补山则补之有立。'
      });
    }

    /* ---- 五、化解：三奇、二德、贵人禄马到山（只可化解，不可硬克） ---- */
    var hua = 0, why = [];
    var qi = 0;
    ps.forEach(function (p) { if ([1, 2, 3].indexOf(p.gz.gan) >= 0) qi++; });
    if (qi >= 3) { hua += 8; why.push('三奇全（乙丙丁）'); }
    else if (qi === 2) { hua += 4; why.push('三奇得二'); }
    else if (qi === 1) { hua += 2; why.push('三奇得一'); }

    if (ss && ss.lucky) {
      var de = [];
      ss.lucky.forEach(function (o) {
        if (/^(天德|月德|岁德)/.test(o.name)) de.push(o.name);
      });
      if (de.length) { hua += 6; why.push(de.join('、')); }
    }

    var dg = info.gz.day.gan;
    if ((GUIREN[dg] || []).indexOf(gong) >= 0) { hua += 6; why.push('天乙贵人到山'); }
    if (LU[dg] === gong) { hua += 5; why.push('禄到山'); }
    if (yimaOf(dz) === gong) { hua += 5; why.push('驿马到山'); }

    if (hua) {
      adj += hua;
      hits.push({
        t: 'good', k: '山头化解', w: hua,
        d: '书云「山头有煞怎奈何，贵人禄马喜相过；三奇诸德能降煞」，今得' + why.join('、')
          + '；坐山「只可用化解而不可用制」。'
      });
    }

    /* ---- 六、年、月三煞 ---- */
    var yS = sanShaOf(info.gz.year.zhi);
    var mS = sanShaOf(info.monthZhi);
    if (yS.indexOf(gong) >= 0) {
      adj -= 10;
      hits.push({
        t: 'bad', k: '年三煞', w: 10,
        d: '本年三煞在' + yS.map(function (z) { return C.ZHI[z]; }).join('') + '方，坐山犯之。书云「不要犯山家三煞」，不可轻犯。'
      });
      notes.push('本年坐山犯三煞，宜另择年份，或以三奇、二德、贵人禄马化解。');
    }
    if (mS.indexOf(gong) >= 0) {
      adj -= 5;
      hits.push({
        t: 'bad', k: '月三煞', w: 5,
        d: '本月三煞在' + mS.map(function (z) { return C.ZHI[z]; }).join('') + '方，坐山犯之。'
      });
    }

    /* ---- 七、年家方位煞（所理之方）：岁破、灾煞、岁煞、丧门、吊客、伏兵、大祸 ----
       书于此类皆曰「所理之方不可立向、营造」，故只论坐山，不作日辰。 */
    var yz = info.gz.year.zhi;
    if (C.YEAR_FANG) {
      Object.keys(C.YEAR_FANG).forEach(function (name) {
        if (C.YEAR_FANG[name][yz] !== gong) return;
        var w = name === '岁破' ? 20 : name === '灾煞' ? 8 : name === '岁煞' ? 6 : 5;
        adj -= w;
        hits.push({
          t: 'bad', k: '年' + name + '到山', w: w,
          d: '本年' + name + '在' + C.ZHI[gong] + '方（' + (C.YEAR_FANG_NOTE[name] || '') + '）。'
            + '书云「所理之方不可立向、营造」。'
        });
        if (name === '岁破') {
          veto.push('坐山犯岁破');
          notes.push('坐山正当岁破之方（向太岁），书云「太岁可坐不可向」，宜另择坐向或年份。');
        }
      });
    }
    if (C.YEAR_FANG_GAN) {
      Object.keys(C.YEAR_FANG_GAN).forEach(function (name) {
        if (C.YEAR_FANG_GAN[name][yz] !== shan) return;
        var w = name === '伏兵' ? 8 : 6;
        adj -= w;
        hits.push({
          t: 'bad', k: '年' + name + '到山', w: w,
          d: '本年' + name + '在' + shan + '方（' + (C.YEAR_FANG_NOTE[name] || '') + '）。书云「伏兵大祸主兵革刑杀，所理之方忌修造」。'
        });
      });
    }

    adj = Math.max(-40, Math.min(24, Math.round(adj)));
    return {
      shan: shan, xiang: xiangOf(shan), gong: gong, gongName: C.ZHI[gong],
      wx: wx, mu: mu, bu: buBest,
      hits: hits, veto: veto, notes: notes, adj: adj
    };
  }

  /* ---- 补龙判定（书第4章 p121–125《二十四龙补龙吉凶表》） ---- */
  function analyzeLong(info, longShan) {
    if (!longShan || !WX_OF[longShan]) return null;
    var gong = GONG_OF[longShan], wx = WX_OF[longShan];
    var chong = (gong + 6) % 12;
    var ps = [
      { l: '年', gz: info.gz.year },
      { l: '月', gz: info.gz.month },
      { l: '日', gz: info.gz.day }
    ];
    var hits = [], veto = [], adj = 0;

    // 1. 冲龙
    var chongList = ps.filter(function (p) { return p.gz.zhi === chong; });
    chongList.forEach(function (p) {
      var w = p.l === '日' ? 18 : p.l === '月' ? 10 : 7;
      adj -= w;
      hits.push({
        t: 'bad', k: p.l + '支冲龙', w: w,
        d: p.l + '支' + C.ZHI[chong] + '冲来龙' + longShan + '（' + C.ZHI[gong] + '宫）。书云「冲龙冲山冲命，是受众力之搏击也」。'
      });
      if (p.l === '日') veto.push('日支冲来龙');
    });

    // 2. 五行局补龙（旺局、相局、财局为吉；泄局、煞局为凶；吉中反凶另判）
    // 书 p124-125「吉中反凶」禁用表：{ 龙山: [禁用局五行...] }
    var FAN_XIONG = {
      '子': ['火'], '癸': ['火'], '壬': ['火'], '丑': ['火'], '亥': ['金', '火'],
      '酉': ['木'], '辛': ['木'], '申': ['木'], '庚': ['木'], '戌': ['木'],
      '寅': ['水'], '巳': ['木'],
      '辰': ['金'], '未': ['水']
    };
    // 书 p124 仅标「(冲龙)」而非三煞/坐煞之局；依 p125 第6条，去冲支择二支半合可用
    var CHONG_ONLY_JU = {
      '亥': ['金'], '寅': ['水'], '巳': ['木']
    };
    var hasChong = ps.some(function (p) { return p.gz.zhi === chong; });
    var bestGood = null;
    SANHE.forEach(function (g) {
      var n = 0;
      ps.forEach(function (p) { if (g.zhi.indexOf(p.gz.zhi) >= 0) n++; });
      if (n < 2) return; // 至少半合（2支）成局
      var role = '';
      if (g.name === wx) role = '旺局';
      else if (SHENG[g.name] === wx) role = '相局';
      else if (KE[wx] === g.name) role = '财局';
      else if (SHENG[wx] === g.name) role = '泄局';
      else if (KE[g.name] === wx) role = '煞局';

      var isFanXiong = (FAN_XIONG[longShan] || []).indexOf(g.name) >= 0;
      var isChongOnly = (CHONG_ONLY_JU[longShan] || []).indexOf(g.name) >= 0;
      if (isFanXiong && (!isChongOnly || hasChong || n >= 3)) {
        var wfx = n >= 3 ? 16 : 10;
        adj -= wfx;
        hits.push({
          t: 'bad', k: '补龙反凶', w: wfx,
          d: longShan + '龙用' + g.name + '局虽名' + role + '，实犯冲龙或三煞（书 p124–125「吉中反凶，不可用」）。'
        });
        if (n >= 3) veto.push('补龙吉中反凶');
        return;
      }

      if (role === '旺局' || role === '相局' || role === '财局') {
        var bw = (n >= 3 ? 14 : 7) + (role === '旺局' ? 2 : role === '相局' ? 1 : 0);
        if (!bestGood || bw > bestGood.w) bestGood = { w: bw, n: n, ju: g.name, role: role };
      } else if (role === '泄局' || role === '煞局') {
        var sw = role === '煞局' ? (n >= 3 ? 16 : 9) : (n >= 3 ? 10 : 5);
        adj -= sw;
        hits.push({
          t: 'bad', k: '龙犯' + role, w: sw,
          d: '日课呈' + g.name + '局（' + n + '支），为' + longShan + '龙（' + wx + '）之' + role + '，书云「皆应当禁用」。'
        });
        if (role === '煞局' && n >= 3) veto.push('龙犯克煞局');
      }
    });
    if (bestGood) {
      adj += bestGood.w;
      hits.push({
        t: 'good', k: '补龙·' + bestGood.role, w: bestGood.w,
        d: longShan + '龙（' + wx + '）得' + bestGood.ju + '局' + bestGood.role + '（' + bestGood.n + '支），书云「补龙吉格有：旺局、相局和财局」。'
      });
    }

    adj = Math.max(-28, Math.min(18, Math.round(adj)));
    return { longShan: longShan, gong: gong, gongName: C.ZHI[gong], wx: wx, hits: hits, veto: veto, adj: adj };
  }

  global.ZeZuoshan = {
    SHAN24: SHAN24, WX_OF: WX_OF, GONG_OF: GONG_OF, MU: MU,
    SANHE: SANHE, HAI: HAI, SHENG: SHENG, KE: KE,
    analyze: analyze, analyzeLong: analyzeLong, xiangOf: xiangOf, isMu: isMu,
    sanHeOf: sanHeOf, sanShaOf: sanShaOf, yimaOf: yimaOf, isXing: isXing,
    chongZhi: function (gong) { return (gong + 6) % 12; },
    GUIREN: GUIREN, LU: LU
  };
})(typeof window !== 'undefined' ? window : globalThis);
