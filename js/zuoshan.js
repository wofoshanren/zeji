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
 *   入宅页：「新建以房子坐向和家主年命为核心」「不要冲坐山、不犯山家三煞」「日课助旺坐山」。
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


  /* 时柱（四柱法）：opts.hourZhi 0-11 传入则成四柱判定，未传维持三柱。
     协纪卷33-34补龙扶山相主通篇四柱八字（「补龙全在四柱地支」），
     本站日评分默认三柱，选定时辰后可传 hourZhi 按四柱成局。 */
  function pillarsOf(info, opts) {
    var ps = [
      { l: '年', gz: info.gz.year },
      { l: '月', gz: info.gz.month },
      { l: '日', gz: info.gz.day }
    ];
    if (opts && opts.hourZhi != null && opts.hourZhi >= 0 && opts.hourZhi <= 11) {
      ps.push({ l: '时', gz: C.hourGanZhi(info.gz.day.gan, opts.hourZhi) });
    }
    return ps;
  }

  /* 扶山判定：info 为 dayInfo 结果，shan 为二十四山之一，ss 为当日神煞
     opts.jian 为兼山（所兼之邻山），opts.deg 为兼度（仅记录） */
  function analyze(info, shan, ss, opts) {
    if (!shan || !WX_OF[shan]) return null;
    opts = opts || {};
    var gong = GONG_OF[shan], wx = WX_OF[shan];
    var hits = [], veto = [], notes = [], adj = 0;

    var ps = pillarsOf(info, opts);
    notes.push(ps.length === 4 ? '扶山按四柱（年月日时）判定（协纪四柱法）。' : '扶山按三柱（年月日）判定，选定时辰后可按四柱。');
    var chong = (gong + 6) % 12;
    /* 「四墓之山，不冲则不开」专指辰戌丑未四山；
       乾坤艮巽虽同宫于墓库，书归入「其余各山最忌支冲」，不作开山之例。 */
    var mu = isMu(shan);

    /* ---- 一、冲山 ---- */
    var chongList = ps.filter(function (p) { return p.gz.zhi === chong; });
    if (chongList.length) {
      if (mu) {
        var hasYearChong = chongList.some(function (p) { return p.l === '年'; });
        if (chongList.length >= 2) {
          // 先判重冲（含年冲在内）：冲支愈多罚愈重，两冲扣 18、三冲扣 24 并否决
          var cw = 18 + (chongList.length - 2) * 6;
          adj -= cw;
          veto.push('四墓重冲');
          hits.push({
            t: 'bad', k: '四墓重冲', w: cw,
            d: '辰戌丑未之山「不冲则不开」，然「冲多则破」，今见 ' + chongList.length + ' 支相冲'
              + (hasYearChong ? '（含太岁岁冲）' : '') + '。'
          });
        } else if (hasYearChong) {
          adj -= 12;
          hits.push({
            t: 'bad', k: '四墓岁冲', w: 12,
            d: '辰戌丑未山遇年支（太岁）相冲，书云「如果是岁冲（破）也凶」。'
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
          var w = p.l === '日' ? 20 : p.l === '月' ? 12 : p.l === '时' ? 6 : 8;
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
        var w = p.l === '日' ? 20 : p.l === '月' ? 10 : p.l === '时' ? 6 : 8;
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
        if (ps.some(function (p) { return p.gz.zhi === z; })) n++; // 按不同支计数，同支重复不叠计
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

    /* ---- 四之二、扶山旺相休囚（原书 p125-126 扶山旺相；协纪卷34「山值休囚月亦不吉」
       「扶龙山相主命必择龙山主命旺相之月」）：以月令论坐山五行旺衰。 ---- */
    if (C.wxState && info.monthZhi != null) {
      var st = C.wxState(info.monthZhi, wx);
      var stW = { '旺': 6, '相': 4, '休': 0, '囚': -4, '死': -6 }[st];
      if (stW) {
        adj += stW;
        hits.push({
          t: stW > 0 ? 'good' : 'bad', k: '扶山' + st + '气', w: Math.abs(stW),
          d: '月令' + C.ZHI[info.monthZhi] + '，坐山' + shan + '（' + wx + '）当月为「' + st + '」气。'
            + (stW > 0 ? '协纪卷34云扶山必择旺相之月，山得令气。' : '协纪卷34云「山值休囚月亦不吉」，山气衰弱。')
        });
      }
    }

    /* ---- 五、化解：三奇、二德、贵人禄马到山（只可化解，不可硬克） ---- */
    var hua = 0, why = [];
    var qiSet = {};
    ps.forEach(function (p) { if ([1, 2, 3].indexOf(p.gz.gan) >= 0) qiSet[p.gz.gan] = 1; });
    var qi = Object.keys(qiSet).length; // 按不同干计数：乙丙丁三干俱全方称三奇全，同干重复不叠计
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

    /* 贵人禄马到山：协纪卷33「用禄马贵人则乾与亥同，坤与申同，艮与寅同，巽与巳同」，
       四维山以同宫支判到山（冲山仍以原宫论）。起例以岁干与主命年干双查（岁禄马贵人/
       本命禄马贵人），不用日干；opts.mainGan/mainZhi 由调用方传主命年干支，未传则只查岁干。 */
    var DAO = { '乾': 11, '坤': 8, '艮': 2, '巽': 5 };
    var daoZhi = DAO[shan] != null ? DAO[shan] : gong;
    var ganList = [info.gz.year.gan];
    if (opts.mainGan != null && ganList.indexOf(opts.mainGan) < 0) ganList.push(opts.mainGan);
    if (ganList.some(function (g) { return (GUIREN[g] || []).indexOf(daoZhi) >= 0; })) { hua += 6; why.push('天乙贵人到山'); }
    if (ganList.some(function (g) { return LU[g] === daoZhi; })) { hua += 5; why.push('禄到山'); }
    var maList = [yimaOf(info.gz.year.zhi)];
    if (opts.mainZhi != null) maList.push(yimaOf(opts.mainZhi));
    if (maList.indexOf(daoZhi) >= 0) { hua += 3; why.push('驿马到山'); }

    if (hua) {
      adj += hua;
      hits.push({
        t: 'good', k: '山头化解', w: hua,
        d: '书云「山头有煞怎奈何，贵人禄马喜相过；三奇诸德能降煞」，今得' + why.join('、')
          + '；坐山「只可用化解而不可用制」。'
      });
    }

    /* ---- 六、年、月三煞与年家方位煞：同位去重 ----
       年三煞坐山、向犯太岁、岁破/灾煞/岁煞/丧门/吊客到山、伏兵/大祸到山、月三煞，
       皆为「坐山宫位当煞方」一事之异名（协纪卷34「坐三煞向太岁」本是一事），
       同位只计最高一项、保留否决，与 v10 神煞同位去重原则一致，不叠扣撞下限。 */
    var fangCands = [];
    var yS = sanShaOf(info.gz.year.zhi);
    var mS = sanShaOf(info.monthZhi);
    if (yS.indexOf(gong) >= 0) {
      // 协纪卷34：「坐三煞向太岁，此不能制者也，不可犯也」「三煞可向不可坐，不易之论」
      fangCands.push({
        k: '年三煞坐山', w: 20, veto: '坐山犯年三煞',
        d: '本年三煞在' + yS.map(function (z) { return C.ZHI[z]; }).join('') + '方，坐山犯之。协纪卷34云「坐三煞……不能制者也，不可犯也」，化解不抵。',
        note: '本年坐山犯三煞，协纪谓不能制，宜另择年份或坐向。'
      });
    }
    /* 龙家三煞（原书 p142-143「三字全忌、单字不忌」）：以坐山宫三合定三煞方，
       日课年月日三支全犯方忌，单字不忌。与年家坐煞非一事，分开判。 */
    var longSha = sanShaOf(gong);
    var psZhi = ps.map(function (pp) { return pp.gz.zhi; });
    if (longSha.every(function (z) { return psZhi.indexOf(z) >= 0; })) {
      adj -= 12;
      veto.push('龙家三煞三字全犯');
      hits.push({
        t: 'bad', k: '龙家三煞', w: 12,
        d: '坐山' + shan + '之三煞方' + longSha.map(function (z) { return C.ZHI[z]; }).join('')
          + '三字全见于日课' + (ps.length === 4 ? '四柱' : '年月日三柱') + '，原书云「三字全忌、单字不忌」。'
      });
    }
    /* 向犯太岁：协纪卷34「太岁可坐不可向，三煞可向不可坐」 */
    var xiangGong = (gong + 6) % 12;
    if (xiangGong === info.gz.year.zhi) {
      fangCands.push({
        k: '向犯太岁', w: 8,
        d: '朝向' + xiangOf(shan) + '正当太岁' + C.ZHI[info.gz.year.zhi] + '方，协纪卷34云「太岁可坐不可向」。',
        note: '本年向犯太岁，宜另择年份。'
      });
    }
    if (mS.indexOf(gong) >= 0) {
      fangCands.push({
        k: '月三煞', w: 12,
        d: '本月三煞在' + mS.map(function (z) { return C.ZHI[z]; }).join('') + '方，坐山犯之。协纪卷34三煞条末云「月三煞仿此」，制化之法与年三煞同；惟岁君月建之力有别（卷34「岁君与月建之力极大」、月建较轻），故重扣而不否决，整月犯煞宜避月或制化。'
      });
    }

    /* ---- 七、年家方位煞（所理之方）：岁破、灾煞、岁煞、丧门、吊客、伏兵、大祸 ----
       书于此类皆曰「所理之方不可立向、营造」，故只论坐山，不作日辰。 */
    var yz = info.gz.year.zhi;
    if (C.YEAR_FANG) {
      Object.keys(C.YEAR_FANG).forEach(function (name) {
        if (C.YEAR_FANG[name][yz] !== gong) return;
        var w = name === '岁破' ? 20 : name === '灾煞' ? 8 : name === '岁煞' ? 6 : 5;
        fangCands.push({
          k: '年' + name + '到山', w: w,
          veto: name === '岁破' ? '坐山犯岁破' : null,
          note: name === '岁破' ? '坐山正当岁破之方（向太岁），书云「太岁可坐不可向」，宜另择坐向或年份。' : null,
          d: '本年' + name + '在' + C.ZHI[gong] + '方（' + (C.YEAR_FANG_NOTE[name] || '') + '）。'
            + '书云「所理之方不可立向、营造」。'
        });
      });
    }
    if (C.YEAR_FANG_GAN) {
      Object.keys(C.YEAR_FANG_GAN).forEach(function (name) {
        if (C.YEAR_FANG_GAN[name][yz] !== shan) return;
        var w = name === '伏兵' ? 8 : 6;
        fangCands.push({
          k: '年' + name + '到山', w: w,
          d: '本年' + name + '在' + shan + '方（' + (C.YEAR_FANG_NOTE[name] || '') + '）。书云「伏兵大祸主兵革刑杀，所理之方忌修造」。'
        });
      });
    }
    if (fangCands.length) {
      var fangBest = fangCands.reduce(function (a, b) { return b.w > a.w ? b : a; });
      adj -= fangBest.w;
      fangCands.forEach(function (c) {
        if (c.veto && veto.indexOf(c.veto) < 0) veto.push(c.veto);
        if (c.note && notes.indexOf(c.note) < 0) notes.push(c.note);
      });
      hits.push({
        t: 'bad',
        k: fangCands.length > 1 ? fangBest.k + '（同位去重）' : fangBest.k,
        w: fangBest.w,
        d: fangCands.map(function (c) { return c.k + '：' + c.d; }).join(' ')
          + (fangCands.length > 1
            ? ' 以上同属坐山' + C.ZHI[gong] + '方一事之异名，同位只计最高一项（' + fangBest.w + '），否决保留，不叠扣。'
            : '')
      });
    }

    adj = Math.max(-40, Math.min(24, Math.round(adj)));
    return {
      shan: shan, xiang: xiangOf(shan), gong: gong, gongName: C.ZHI[gong],
      wx: wx, mu: mu, bu: buBest, pillars: ps.length,
      hits: hits, veto: veto, notes: notes, adj: adj
    };
  }

  /* ---- 补龙判定（书第4章 p121–125《二十四龙补龙吉凶表》） ---- */
  function analyzeLong(info, longShan, opts) {
    if (!longShan || !WX_OF[longShan]) return null;
    var gong = GONG_OF[longShan], wx = WX_OF[longShan];
    var chong = (gong + 6) % 12;
    var ps = pillarsOf(info, opts || {});
    var hits = [], veto = [], adj = 0;
    var notes = [ps.length === 4 ? '补龙按四柱（年月日时）成局判定（协纪卷33四柱法）。' : '补龙按三柱（年月日）判定，选定时辰后可按四柱成局。'];

    // 1. 冲龙
    var chongList = ps.filter(function (p) { return p.gz.zhi === chong; });
    chongList.forEach(function (p) {
      var w = p.l === '日' ? 18 : p.l === '月' ? 10 : p.l === '时' ? 6 : 7;
      adj -= w;
      hits.push({
        t: 'bad', k: p.l + '支冲龙', w: w,
        d: p.l + '支' + C.ZHI[chong] + '冲来龙' + longShan + '（' + C.ZHI[gong] + '宫）。书云「冲龙冲山冲命，是受众力之搏击也」。'
      });
      if (p.l === '日') veto.push('日支冲来龙');
    });

    /* 2. 补龙定局：按协纪卷33五类龙逐类定局，不用通用生克推。
       水龙旺水局、相金局、财火局、泄木局、煞土局；木/火/金类推（金龙印局为辰戌丑未土局）；
       土龙（艮坤辰戌丑未）与水同生旺墓：申子辰为旺局上吉、寅午戌印局亦吉、金局泄、木局克皆凶。 */
    var JU = SANHE.concat([{ name: '土', zhi: [4, 10, 1, 7] }]);   // 辰戌丑未土局
    var ROLE = {
      '水': { '水': '旺局', '金': '相局', '火': '财局', '木': '泄局', '土': '煞局' },
      '木': { '木': '旺局', '水': '相局', '土': '财局', '火': '泄局', '金': '煞局' },
      '火': { '火': '旺局', '木': '相局', '金': '财局', '土': '泄局', '水': '煞局' },
      '金': { '金': '旺局', '土': '相局', '木': '财局', '水': '泄局', '火': '煞局' },
      '土': { '水': '旺局', '火': '相局', '金': '泄局', '木': '煞局' }
    };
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
    JU.forEach(function (g) {
      var n = 0;
      g.zhi.forEach(function (z) {
        if (ps.some(function (p) { return p.gz.zhi === z; })) n++; // 按不同支计数，同支重复不成局
      });
      if (n < 2) return; // 至少半合（2支）成局，协纪「三合字不必全，二字亦可」
      var role = (ROLE[wx] || {})[g.name] || '';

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
          d: '日课呈' + g.name + '局（' + n + '支），为' + longShan + '龙（' + wx + '）之' + role + '，协纪云泄、克之局皆凶。'
        });
        if (role === '煞局' && n >= 3) veto.push('龙犯克煞局');
      }
    });
    if (bestGood) {
      adj += bestGood.w;
      hits.push({
        t: 'good', k: '补龙·' + bestGood.role, w: bestGood.w,
        d: longShan + '龙（' + wx + '）得' + bestGood.ju + '局' + bestGood.role + '（' + bestGood.n + '支），协纪卷33补龙以旺局上吉、相（印）局亦吉、财局次之。'
      });
    }

    /* 3. 补龙余格（协纪卷33：四长生、四临官、临官帝旺、一气、月令旺衰；简单可判版）
       长生/临官支按龙五行阳干取：水申/亥、木亥/寅、火寅/巳、金巳/申、土申/巳（水土同宫）。
       注：协纪四柱八字法；传 opts.hourZhi 时时柱入成局，未传判三柱。 */
    var CS = { '水': 8, '木': 11, '火': 2, '金': 5, '土': 8 };
    var LG = { '水': 11, '木': 2, '火': 5, '金': 8, '土': 5 };
    var csN = ps.filter(function (p) { return p.gz.zhi === CS[wx]; }).length;
    var lgN = ps.filter(function (p) { return p.gz.zhi === LG[wx]; }).length;
    if (csN >= 2) { adj += 6; hits.push({ t: 'good', k: '四长生补龙', w: 6, d: '日课地支' + C.ZHI[CS[wx]] + '（' + wx + '龙长生）' + csN + '见，协纪四长生格补龙。' }); }
    else if (csN === 1) { adj += 3; hits.push({ t: 'good', k: '长生补龙', w: 3, d: '日课地支见' + wx + '龙长生' + C.ZHI[CS[wx]] + '，助龙气。' }); }
    if (lgN >= 2) { adj += 6; hits.push({ t: 'good', k: '四临官补龙', w: 6, d: '日课地支' + C.ZHI[LG[wx]] + '（' + wx + '龙临官）' + lgN + '见，协纪四临官格补龙。' }); }
    else if (lgN === 1) { adj += 3; hits.push({ t: 'good', k: '临官补龙', w: 3, d: '日课地支见' + wx + '龙临官' + C.ZHI[LG[wx]] + '，助龙气。' }); }
    /* 官旺（帝旺）局、临官带禄、纳音补龙、秀气（协纪卷33补龙诸格）：
       帝旺支按龙五行阳干取：水子、木卯、火午、金酉、土午（戊帝旺午）。
       官旺局＝帝旺与临官并见或帝旺重见；临官带禄＝临官支见且天干禄到临官支；
       纳音补龙＝日课纳音生扶龙五行者多见；秀气＝天干见龙所生之行（泄秀）且支见长生/临官。 */
    var DW = { '水': 0, '木': 3, '火': 6, '金': 9, '土': 6 };
    var dwN = ps.filter(function (p) { return p.gz.zhi === DW[wx]; }).length;
    if (dwN >= 1 && (lgN >= 1 || dwN >= 2)) {
      adj += 8; hits.push({ t: 'good', k: '官旺局补龙', w: 8, d: '日课见' + wx + '龙帝旺' + C.ZHI[DW[wx]] + (lgN >= 1 ? '与临官' + C.ZHI[LG[wx]] + '并见' : '重见') + '，协纪临官帝旺（官旺）局，龙气极旺。' });
    } else if (dwN === 1) {
      adj += 4; hits.push({ t: 'good', k: '帝旺补龙', w: 4, d: '日课地支见' + wx + '龙帝旺' + C.ZHI[DW[wx]] + '，助龙气。' });
    }
    if (lgN >= 1 && ps.some(function (p) { return LU[p.gz.gan] === LG[wx] && C.GAN_WUXING[p.gz.gan] === wx; })) {
      adj += 5; hits.push({ t: 'good', k: '临官带禄', w: 5, d: '日课临官支' + C.ZHI[LG[wx]] + '见，且天干禄到临官，协纪临官带禄格，补龙有力。' });
    }
    var nayinSheng = 0, nayinBi = 0, nayinKe = 0;
    ps.forEach(function (p) {
      var idx60 = ((6 * p.gz.gan - 5 * p.gz.zhi) % 60 + 60) % 60;
      var nwx = FJ_NAYIN[Math.floor(idx60 / 2)].charAt(2);
      if (SHENG[nwx] === wx) nayinSheng++; else if (nwx === wx) nayinBi++;
      if (KE[nwx] === wx) nayinKe++;
    });
    if (nayinSheng >= 2 || nayinSheng + nayinBi >= 3) { adj += 6; hits.push({ t: 'good', k: '纳音补龙', w: 6, d: '日课纳音生龙' + nayinSheng + '柱、比和' + nayinBi + '柱，生扶' + wx + '龙，协纪纳音补龙格。' }); }
    else if (nayinKe >= 2) { adj -= 6; hits.push({ t: 'bad', k: '纳音克龙', w: 6, d: '日课纳音' + nayinKe + '柱克' + wx + '龙，纳音伤龙。' }); }
    if ((csN >= 1 || lgN >= 1) && ps.some(function (p) { return SHENG[wx] === C.GAN_WUXING[p.gz.gan]; })) {
      adj += 5; hits.push({ t: 'good', k: '秀气补龙', w: 5, d: '日课天干见' + wx + '龙所生之' + SHENG[wx] + '（泄秀），且地支见长生/临官，协纪秀气格，龙气发秀。' });
    }
    var zhiSet = {}, ganSet = {};
    ps.forEach(function (p) { zhiSet[p.gz.zhi] = 1; ganSet[p.gz.gan] = 1; });
    if (Object.keys(zhiSet).length === 1) { adj += 8; hits.push({ t: 'good', k: '地支一气', w: 8, d: '日课' + (ps.length === 4 ? '四柱' : '年月日三支') + '同为' + C.ZHI[ps[0].gz.zhi] + '，协纪地支一气格。' }); }
    else if (Object.keys(ganSet).length === 1) { adj += 6; hits.push({ t: 'good', k: '天干一气', w: 6, d: '日课' + (ps.length === 4 ? '四柱' : '年月日三干') + '同为' + C.GAN[ps[0].gz.gan] + '，协纪天干一气格。' }); }
    /* 月令旺衰：协纪「龙气衰旺全看月令，必于三合月或临官月墓月」 */
    var mz = info.gz.month.zhi;
    var wangJu = JU.filter(function (g) { return (ROLE[wx] || {})[g.name] === '旺局'; })[0];
    if (wangJu && wangJu.zhi.indexOf(mz) >= 0 || mz === LG[wx]) {
      adj += 4; hits.push({ t: 'good', k: '月令旺龙', w: 4, d: '月支' + C.ZHI[mz] + '为' + wx + '龙旺局/临官之月，协纪云「龙气衰旺全看月令」。' });
    } else if (KE[C.ZHI_WUXING ? C.ZHI_WUXING[mz] : ''] === wx) {
      adj -= 4; hits.push({ t: 'bad', k: '月令克龙', w: 4, d: '月支' + C.ZHI[mz] + '五行克' + wx + '龙，月令衰龙。' });
    }

    adj = Math.max(-28, Math.min(24, Math.round(adj)));
    return { longShan: longShan, gong: gong, gongName: C.ZHI[gong], wx: wx, hits: hits, veto: veto, notes: notes, pillars: ps.length, adj: adj };
  }


  /* ---- 120分金（通行旺相分金表） ----
     二十四山每山15°均分五格，每格3°，共120分金。
     起例：地支山阳支（子寅辰午申戌）五分金干甲丙戊庚壬，阴支（丑卯巳未酉亥）乙丁己辛癸，
     自山界顺时针排；八干四维山同其前一位地支山（如癸同子、艮同丑），即以山宫地支配干。
     吉凶：丙庚为旺、丁辛为相，可用；甲壬孤、乙癸虚、戊己空亡，不可用
     （八卦纳干：乾纳甲壬孤阳、坤纳乙癸独阴、坎离纳戊己阴阳不化）。
     流派差异：另有240分金、纳音分金等，线度与取舍不同，本站从通行120旺相分金。
     分金纳音与仙命纳音生克：分金生仙命吉、仙命克分金吉、比和吉、分金克仙命凶。 */
  var FJ_NAYIN = ['海中金','炉中火','大林木','路旁土','剑锋金','山头火','涧下水','城头土','白蜡金','杨柳木',
    '泉中水','屋上土','霹雳火','松柏木','长流水','沙中金','山下火','平地木','壁上土','金箔金',
    '覆灯火','天河水','大驿土','钗钏金','桑柘木','大溪水','沙中土','天上火','石榴木','大海水'];
  function fenjinOf(deg) {
    if (deg == null || !isFinite(deg)) return null;
    var d = ((deg % 360) + 360) % 360;               // 0°=子山正中，顺时针
    var mi = Math.floor(((d + 7.5) % 360) / 15);     // 0=子山
    var shan = SHAN24[(mi + 1) % 24];
    var gong = GONG_OF[shan];
    var slot = Math.floor((((d - (mi * 15 - 7.5)) % 360) + 360) % 360 / 3); // 山内第几格0-4
    var stems = (gong % 2 === 0) ? [0, 2, 4, 6, 8] : [1, 3, 5, 7, 9];
    var gan = stems[slot];
    var idx60 = ((6 * gan - 5 * gong) % 60 + 60) % 60;
    var nayin = FJ_NAYIN[Math.floor(idx60 / 2)];
    var wx = nayin.charAt(nayin.length - 1);
    var ji = (gan === 2 || gan === 6) ? '旺' : (gan === 3 || gan === 7) ? '相'
      : (gan === 0 || gan === 8) ? '孤' : (gan === 1 || gan === 9) ? '虚' : '空亡';
    var usable = (ji === '旺' || ji === '相');
    return {
      deg: d, 山: shan, shan: shan, xiang: xiangOf(shan), slot: slot,
      分金干支: C.GAN[gan] + C.ZHI[gong], ganzhi: C.GAN[gan] + C.ZHI[gong],
      gan: gan, zhi: gong, 纳音: nayin, nayin: nayin, 五行: wx, wx: wx,
      shanWx: WX_OF[shan], 气: ji, usable: usable,
      吉凶提示: ji + '分金' + (usable ? '，可用（立向压丙丁庚辛）' : '，不可用（孤虚空亡）')
    };
  }
  /* 分金与坐山/主命（仙命）纳音生克判定。mainNayinWx 可选，如 '金' */
  function fenjinJudge(deg, mainNayinWx) {
    var fj = fenjinOf(deg);
    if (!fj) return null;
    var hits = [], adj = 0;
    if (fj.usable) { adj += 6; hits.push({ t: 'good', k: '旺相分金', w: 6, d: fj.分金干支 + '为' + fj.气 + '分金，立向可用。' }); }
    else { adj -= 8; hits.push({ t: 'bad', k: '孤虚空亡分金', w: 8, d: fj.分金干支 + '为' + fj.气 + '分金，不可用，宜移线至丙丁庚辛。' }); }
    // 与坐山五行
    if (SHENG[fj.wx] === fj.shanWx) { adj += 4; hits.push({ t: 'good', k: '分金生山', w: 4, d: '分金纳音' + fj.nayin + '（' + fj.wx + '）生坐山' + fj.shan + '（' + fj.shanWx + '）。' }); }
    else if (fj.wx === fj.shanWx) { adj += 3; hits.push({ t: 'good', k: '分金比山', w: 3, d: '分金纳音五行与坐山比和。' }); }
    else if (KE[fj.wx] === fj.shanWx) { adj -= 5; hits.push({ t: 'bad', k: '分金克山', w: 5, d: '分金纳音' + fj.nayin + '（' + fj.wx + '）克坐山' + fj.shan + '（' + fj.shanWx + '）。' }); }
    // 与主命/仙命纳音
    if (mainNayinWx) {
      if (SHENG[fj.wx] === mainNayinWx) { adj += 5; hits.push({ t: 'good', k: '分金生主命', w: 5, d: '分金纳音生主命纳音（' + mainNayinWx + '），吉。' }); }
      else if (KE[mainNayinWx] === fj.wx) { adj += 4; hits.push({ t: 'good', k: '主命克分金', w: 4, d: '主命纳音克分金纳音，吉（通例）。' }); }
      else if (fj.wx === mainNayinWx) { adj += 4; hits.push({ t: 'good', k: '分金比主命', w: 4, d: '分金纳音与主命纳音比和，吉。' }); }
      else if (KE[fj.wx] === mainNayinWx) { adj -= 6; hits.push({ t: 'bad', k: '分金克主命', w: 6, d: '分金纳音克主命纳音（' + mainNayinWx + '），凶不可用。' }); }
      else { hits.push({ t: 'note', k: '分金泄主命', w: 0, d: '主命纳音生分金纳音，泄气，次吉。' }); }
    }
    return { fenjin: fj, adj: adj, hits: hits,
      verdict: adj >= 6 ? '吉' : adj >= 0 ? '可用' : '不宜' };
  }

  global.ZeZuoshan = {
    SHAN24: SHAN24, WX_OF: WX_OF, GONG_OF: GONG_OF, MU: MU,
    SANHE: SANHE, HAI: HAI, SHENG: SHENG, KE: KE,
    analyze: analyze, analyzeLong: analyzeLong, fenjinOf: fenjinOf, fenjinJudge: fenjinJudge, xiangOf: xiangOf, isMu: isMu,
    sanHeOf: sanHeOf, sanShaOf: sanShaOf, yimaOf: yimaOf, isXing: isXing,
    chongZhi: function (gong) { return (gong + 6) % 12; },
    GUIREN: GUIREN, LU: LU
  };
})(typeof window !== 'undefined' ? window : globalThis);
