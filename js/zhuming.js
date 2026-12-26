/* ============================================================
   相主模块 —— 主命四柱与日课的合冲刑害判定
   依据《择吉一本通》第一章总则、第四章「补龙扶山相主」
   ------------------------------------------------------------
   书中要旨（原文摘录）：
   · 「一按命位，不专指本山命也，当兼主命而言。盖造以宅长本命，
      葬以亡人之命为主，四课俱要相扶，正扶龙相主之谓也。」
   · 「财官论主命，不论山。……四柱虽得生旺有气，又必要与龙山主命
      相合，补龙补山补主命……若克龙克山克命，刑龙刑山刑命，
      冲龙冲山冲命，是受众力之搏击也，凶可知矣。」
   · 「事主年命地支切忌日课四柱地支相冲。如果加上天干克命时则称之
      为天克地冲，最凶，更忌。四柱四冲中，太岁冲命最凶，月冲次之，
      日又次之，时冲为轻。」
   · 「相主的要求以其天干为主（或兼论地支）……合官或合财格、比肩格、
      印绶格、长生格、临官格、禄马贵人格。」
   · 「不用行年与姓音。行年就是几十几岁之类……世俗以此两者分吉凶，
      是错误的，所以不采用。」——故本模块以完整出生四柱为准。
   ============================================================ */
(function (global) {
  'use strict';

  var C = global.ZeCalendar;
  var GAN = C.GAN, ZHI = C.ZHI, mod = C.mod;

  /* ---------- 五行编码：木0 火1 土2 金3 水4 ---------- */
  var WXI = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];                 // 十干
  var WXN = ['木', '火', '土', '金', '水'];
  var SHENG4 = { 0: 1, 1: 2, 2: 3, 3: 4, 4: 0 };             // 生
  var KE4 = { 0: 2, 1: 3, 2: 4, 3: 0, 4: 1 };                // 克

  function wxOfGan(g) { return WXI[g]; }
  function ganKeGan(a, b) { return KE4[WXI[a]] === WXI[b]; }  // a 克 b
  function ganShengGan(a, b) { return SHENG4[WXI[a]] === WXI[b]; } // a 生 b

  /* ---------- 六十甲子纳音 ---------- */
  var NAYIN = [
    '海中金', '炉中火', '大林木', '路旁土', '剑锋金', '山头火', '涧下水', '城头土', '白蜡金', '杨柳木',
    '泉中水', '屋上土', '霹雳火', '松柏木', '长流水', '沙中金', '山下火', '平地木', '壁上土', '金箔金',
    '覆灯火', '天河水', '大驿土', '钗钏金', '桑柘木', '大溪水', '沙中土', '天上火', '石榴木', '大海水'
  ];
  function gzIndex(g, z) { return mod(6 * g - 5 * z, 60); }
  function nayinOf(g, z) { return NAYIN[Math.floor(gzIndex(g, z) / 2)]; }

  /* ---------- 十神（以 me 为日元看 other） ---------- */
  var SHISHEN = {
    bijian: '比肩', jiecai: '劫财', shishen: '食神', shangguan: '伤官',
    piancai: '偏财', zhengcai: '正财', qisha: '七杀', zhengguan: '正官',
    pianyin: '偏印', zhengyin: '正印'
  };
  function shiShen(me, other) {
    if (me == null || other == null) return '';
    var same = (me % 2) === (other % 2);
    var a = WXI[me], b = WXI[other];
    if (a === b) return same ? 'bijian' : 'jiecai';
    if (SHENG4[a] === b) return same ? 'shishen' : 'shangguan';   // 我生
    if (SHENG4[b] === a) return same ? 'pianyin' : 'zhengyin';    // 生我
    if (KE4[a] === b) return same ? 'piancai' : 'zhengcai';       // 我克
    if (KE4[b] === a) return same ? 'qisha' : 'zhengguan';        // 克我
    return '';
  }

  /* ---------- 长生 / 禄 / 羊刃 / 贵人 / 驿马 ---------- */
  var CHANGSHENG = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];  // 甲亥 乙午 丙寅 丁酉 戊寅 己酉 庚巳 辛子 壬申 癸卯
  var LU = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];          // 甲寅 乙卯 丙巳 丁午 戊巳 己午 庚申 辛酉 壬亥 癸子
  var YANGREN = [3, 2, 6, 5, 6, 5, 9, 8, 0, 11];     // 甲卯 乙寅 丙午 丁巳 戊午 己巳 庚酉 辛申 壬子 癸亥
  var GUIREN = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [3, 5]];
  var YIMA = { 8: 2, 0: 2, 4: 2, 2: 8, 6: 8, 10: 8, 5: 11, 9: 11, 1: 11, 11: 5, 3: 5, 7: 5 };

  var GANHE = { 0: 5, 5: 0, 1: 6, 6: 1, 2: 7, 7: 2, 3: 8, 8: 3, 4: 9, 9: 4 };
  var XING = { 0: 3, 1: 10, 2: 5, 3: 0, 4: 4, 5: 8, 6: 6, 7: 1, 8: 2, 9: 9, 10: 7, 11: 11 };
  var HAI = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };

  /* 天罡四煞（即岁煞）：寅午戌命忌丑，申子辰命忌未，巳酉丑命忌辰，亥卯未命忌戌 */
  var TIANGGANG = { 2: 1, 6: 1, 10: 1, 8: 7, 0: 7, 4: 7, 5: 4, 9: 4, 1: 4, 11: 10, 3: 10, 7: 10 };

  /* 男命妻星（书 p29）：嫁日忌正冲之 */
  var WIFE_STAR = {
    0: '己巳', 1: '戊寅', 2: '辛卯', 3: '庚戌', 4: '癸亥',
    5: '壬申', 6: '乙酉', 7: '甲午', 8: '丁未', 9: '丙辰'
  };
  /* 正冲妻星（书 p30，天克地冲） */
  var WIFE_CHONG = ['乙亥', '甲申', '丁酉', '丙辰', '己巳', '戊寅', '辛卯', '庚子', '癸丑', '壬戌'];

  /* 男命天官与正冲天官（书 p30 表、p51–52 求法）：天官以克年干异阴阳者为干，
     地支依五虎遁顺遁至该干所在之月（甲己丙作首、乙庚戊为头、丙辛庚寅起、丁壬壬位流、戊癸甲寅求）。
     书第30页个别字样为排版笔误，以第51–52页推法为准。 */
  var TIANGUAN = ['辛未', '庚辰', '癸巳', '壬寅', '乙卯', '甲戌', '丁亥', '丙申', '己酉', '戊午'];
  var TIANGUAN_CHONG = ['丁丑', '丙戌', '己亥', '戊申', '辛酉', '庚辰', '癸巳', '壬寅', '乙卯', '甲子'];

  /* 女命夫星与正冲夫星（书 p32–33）：夫星即女命之官 */
  var HUSBAND_STAR = ['辛未', '庚辰', '癸巳', '壬寅', '乙卯', '甲戌', '丁亥', '丙申', '己酉', '戊午'];
  var HUSBAND_CHONG = ['丁丑', '丙戌', '己亥', '戊申', '辛酉', '庚辰', '癸巳', '壬寅', '乙卯', '甲子'];

  /* 女命天嗣与正冲天嗣（书 p32–33）：天嗣即女命之食神。
     书云「嫁娶日冲天嗣，不论正冲偏冲均忌。惟寅申巳亥之偏冲可权用」。 */
  var TIANSI_STAR = ['丙寅', '丁亥', '戊戌', '己酉', '庚申', '辛未', '壬午', '癸巳', '甲辰', '乙卯'];
  var TIANSI_CHONG = ['壬申', '癸巳', '甲辰', '乙卯', '丙寅', '丁丑', '戊子', '己亥', '庚戌', '辛酉'];

  /* 嫁娶女命利月（书 p29 表）：农历月 */
  var LIMA = [
    { df: [4, 10], dv: [5, 11], dpr: [3, 9], dpg: [2, 8], sm: [1, 7], bl: [6, 12] }, // 子午
    { df: [1, 7], dv: [6, 12], dpr: [2, 8], dpg: [3, 9], sm: [4, 10], bl: [5, 11] }, // 丑未
    { df: [6, 12], dv: [1, 7], dpr: [5, 11], dpg: [4, 10], sm: [3, 9], bl: [2, 8] },  // 寅申
    { df: [3, 9], dv: [2, 8], dpr: [4, 10], dpg: [5, 11], sm: [6, 12], bl: [1, 7] },  // 卯酉
    { df: [2, 8], dv: [3, 9], dpr: [1, 7], dpg: [6, 12], sm: [5, 11], bl: [4, 10] },  // 辰戌
    { df: [5, 11], dv: [4, 10], dpr: [6, 12], dpg: [1, 7], sm: [2, 8], bl: [3, 9] }   // 巳亥
  ];
  var LIMA_KEY = ['大利月', '小利月', '妨翁姑', '妨父母', '妨夫', '妨妇'];

  /* ---------- 排主命四柱 ---------- */
  // person: {name, role, sex:'M'|'F', y, m, d, hour(-1 不详 0..11), full(bool)}
  function buildPillars(p) {
    if (!p || !p.y) return null;
    var res = {
      name: p.name || p.role || '主命', role: p.role || '', sex: p.sex || '',
      y: p.y, m: p.m, d: p.d, hour: p.hour
    };
    if (p.full && p.m && p.d) {
      var info = C.dayInfo(new Date(p.y, p.m - 1, p.d));
      res.gz = { y: info.gz.year, m: info.gz.month, d: info.gz.day, h: null };
      res.lunar = info.lunar;
      res.weekday = info.weekday;
      if (p.hour >= 0 && p.hour <= 11) res.gz.h = C.hourGanZhi(info.gz.day.gan, p.hour);
      res.full = true;
    } else {
      var gz = C.yearGanZhi(p.y, C.jdn(p.y, 6, 1));
      res.gz = { y: gz, m: null, d: null, h: null };
      res.full = false;
    }
    res.nayin = nayinOf(res.gz.y.gan, res.gz.y.zhi);
    res.animal = C.ZHI_ANIMAL[res.gz.y.zhi];
    res.wx = WXN[wxOfGan(res.gz.y.gan)];
    res.yearGan = res.gz.y.gan;
    res.yearZhi = res.gz.y.zhi;
    res.riGan = res.gz.d ? res.gz.d.gan : null;
    res.pillarText = [res.gz.y.name, res.gz.m ? res.gz.m.name : '—',
      res.gz.d ? res.gz.d.name : '—', res.gz.h ? res.gz.h.name : '—'].join('　');
    return res;
  }

  /* ---------- 女命利月判定 ---------- */
  function monthLuck(femaleZhi, lunarMonth) {
    if (femaleZhi == null || !lunarMonth) return null;
    var row = LIMA[femaleZhi % 6];
    var keys = ['bl', 'sm', 'dpg', 'dpr', 'df', 'dv'];
    for (var i = 0; i < keys.length; i++) {
      if (row[keys[i]].indexOf(lunarMonth) >= 0) return { kind: LIMA_KEY[i], month: lunarMonth };
    }
    return { kind: '平月', month: lunarMonth };
  }

  /* ---------- 相主判定 ----------
     年柱、月柱之冲命在本年、本月内恒定，若按日一票否决等于整年整月封杀，
     故只作降分并在结论中提示；真正逐日成立的是「日柱」「时柱」之冲与天克地冲，
     方入一票否决。此即书云「太岁冲命最凶，月冲次之，日又次之，时冲为轻」之分级。
  */
  var CHONG_W = { '年': 12, '月': 14, '日': 16, '时': 6 };
  var TG_ALLOW = { house: 1, grave: 1 };   // 天罡四煞：书云「修忌宅长，葬忌化命及祭主」

  function analyze(info, list, opts) {
    opts = opts || {};
    var out = { people: [], adj: 0, veto: [], yearNote: [], monthLuck: null };
    if (!list || !list.length) return out;

    var course = [
      { pos: '年', g: info.gz.year.gan, z: info.gz.year.zhi, name: info.gz.year.name, label: '太岁' },
      { pos: '月', g: info.gz.month.gan, z: info.gz.month.zhi, name: info.gz.month.name, label: '月建' },
      { pos: '日', g: info.gz.day.gan, z: info.gz.day.zhi, name: info.gz.day.name, label: '日辰' },
      { pos: '时', g: null, z: null, name: '', label: '时辰' }
    ];

    list.forEach(function (p) {
      if (!p) return;
      var r = { name: p.name, role: p.role, sex: p.sex, hits: [], adj: 0, pillars: p, month: null };
      var ZG = p.yearGan, ZZ = p.yearZhi;

      /* 1. 逐柱冲命 */
      course.forEach(function (c) {
        if (c.z == null) return;
        if (mod(c.z - ZZ, 12) !== 6) return;
        var tianKe = (c.g != null && ganKeGan(c.g, ZG) && GANHE[ZG] !== c.g);
        var w = CHONG_W[c.pos] + (tianKe ? 4 : 0);
        var d = c.label + '（' + c.name + '）地支' + ZHI[c.z] + '冲主命年支' + ZHI[ZZ];
        var isDay = (c.pos === '日');
        if (tianKe) {
          r.hits.push({
            t: 'bad', k: c.pos + '柱天克地冲', w: w,
            d: d + '，且' + c.label + '天干' + GAN[c.g] + '克命干' + GAN[ZG]
              + (isDay ? '；书云「天克地冲，最凶，更忌」' : '；书云「天克地冲，最凶」，此为本' + c.pos + '之冲，宜留意')
          });
          if (isDay) out.veto.push('日柱天克地冲（' + p.name + '）');
        } else {
          r.hits.push({ t: 'bad', k: c.pos + '冲主命', w: w, d: d });
          if (isDay) out.veto.push('日支冲命（' + p.name + '）');
        }
        r.adj -= w;
        if (c.pos === '年') out.yearNote.push(p.name + '：太岁' + ZHI[c.z] + '冲本命' + ZHI[ZZ]);
      });

      /* 2. 刑、害（刑主命只以异支相刑论：寅巳申、丑戌未、子卯；
         辰午酉亥为自刑，书只用于「日建时」，同支在年月日柱作比和，不作刑） */
      course.forEach(function (c) {
        if (c.z == null) return;
        if (c.z !== ZZ && (XING[ZZ] === c.z || XING[c.z] === ZZ)) {
          var wx = c.pos === '日' ? 6 : 4;
          r.hits.push({ t: 'bad', k: c.pos + '刑主命', w: wx, d: c.label + '地支' + ZHI[c.z] + '与主命年支' + ZHI[ZZ] + '相刑' });
          r.adj -= wx;
        }
        if (HAI[ZZ] === c.z) {
          r.hits.push({ t: 'bad', k: c.pos + '害主命', w: 4, d: c.label + '地支' + ZHI[c.z] + '与主命年支' + ZHI[ZZ] + '相害' });
          r.adj -= 4;
        }
      });

      /* 3. 天干克命（合则不克；已并入天克地冲者不重计） */
      course.forEach(function (c) {
        if (c.g == null) return;
        if (!ganKeGan(c.g, ZG)) return;
        if (GANHE[ZG] === c.g) return;
        if (c.z != null && mod(c.z - ZZ, 12) === 6) return;
        var w2 = c.pos === '日' ? 8 : 5;
        r.hits.push({ t: 'bad', k: c.pos + '干克命', w: w2, d: c.label + '天干' + GAN[c.g] + '克主命年干' + GAN[ZG] });
        r.adj -= w2;
      });

      /* 4. 相主六格 */
      var hasBi = false, hasZhengYin = false, hasPianYin = false;
      course.forEach(function (c) {
        if (c.g == null) return;
        if (GANHE[ZG] === c.g) {
          var ss = shiShen(ZG, c.g);
          var isGuan = (ss === 'qisha' || ss === 'zhengguan');
          var isCai = (ss === 'piancai' || ss === 'zhengcai');
          var nm = isGuan ? '合官格' : (isCai ? '合财格' : '天干作合');
          r.hits.push({
            t: 'good', k: nm, w: 12,
            d: c.label + '天干' + GAN[c.g] + '与主命年干' + GAN[ZG] + '相合，'
              + (isGuan ? '合官者得贵' : isCai ? '合财者得富' : '合而有情')
          });
          r.adj += 12;
        } else if (c.g === ZG) {
          hasBi = true;
        } else if (ganShengGan(c.g, ZG)) {
          // 书云「印绶格…喜正印而忌枭印」：异阴阳生我为正印，同阴阳为偏印（枭印）
          if ((c.g % 2) === (ZG % 2)) hasPianYin = true;
          else hasZhengYin = true;
        }
      });
      if (hasBi) { r.hits.push({ t: 'good', k: '比肩格', w: 7, d: '日课天干与主命年干同气，帮旺相主之身，得力' }); r.adj += 7; }
      if (hasZhengYin) { r.hits.push({ t: 'good', k: '正印格', w: 8, d: '日课天干异阴阳生主命年干，生旺相主之身，有力（书云「喜正印」）' }); r.adj += 8; }
      if (hasPianYin) { r.hits.push({ t: 'good', k: '偏印生身', w: 2, d: '日课天干同阴阳生主命年干，为枭印，书云「喜正印而忌枭印」，助力较轻' }); r.adj += 2; }

      course.forEach(function (c) {
        if (c.z == null) return;
        if (c.z === CHANGSHENG[ZG]) {
          r.hits.push({ t: 'good', k: '长生格', w: 8, d: c.label + '地支' + ZHI[c.z] + '为主命年干' + GAN[ZG] + '之长生，助旺相主之身' });
          r.adj += 8;
        }
        if (c.z === LU[ZG]) {
          r.hits.push({ t: 'good', k: '临官格', w: 8, d: c.label + '地支' + ZHI[c.z] + '为主命年干' + GAN[ZG] + '之禄，催旺相主之身' });
          r.adj += 8;
        }
      });

      /* 禄马贵人 */
      var lu = LU[ZG], gr = GUIREN[ZG], ym = YIMA[ZZ];
      var luckyZ = [], luckyTxt = [];
      course.forEach(function (c) {
        if (c.z == null) return;
        if (c.z === lu && luckyZ.indexOf('禄') < 0) { luckyZ.push('禄'); luckyTxt.push('禄在' + ZHI[lu]); }
        if (gr.indexOf(c.z) >= 0 && luckyZ.indexOf('贵人') < 0) {
          luckyZ.push('贵人'); luckyTxt.push('贵人在' + gr.map(function (x) { return ZHI[x]; }).join(''));
        }
        if (c.z === ym && luckyZ.indexOf('马') < 0) { luckyZ.push('马'); luckyTxt.push('驿马在' + ZHI[ym]); }
      });
      if (luckyZ.length) {
        var w3 = Math.min(14, luckyZ.length * 6);
        r.hits.push({ t: 'good', k: '禄马贵人', w: w3, d: '日课四柱见主命' + luckyTxt.join('、') + '，助旺相主之身，施力' });
        r.adj += w3;
      }

      /* 5. 羊刃 */
      var rb = YANGREN[ZG], rbCount = 0, rbChong = false;
      course.forEach(function (c) {
        if (c.z == null) return;
        if (c.z === rb) rbCount++;
        if (mod(c.z - rb, 12) === 6) rbChong = true;
      });
      if (rbCount >= 2) {
        r.hits.push({ t: 'bad', k: '羊刃重见', w: 9, d: '主命年干' + GAN[ZG] + '之刃在' + ZHI[rb] + '，日课四柱重见，书云「切忌多见」' });
        r.adj -= 9;
      }
      if (rbChong) {
        r.hits.push({ t: 'bad', k: '羊刃逢冲', w: 8, d: '主命羊刃' + ZHI[rb] + '被日课冲，书云「羊刃逢冲更不可用」' });
        r.adj -= 8;
      }

      /* 6. 天罡四煞（仅宅舍、阴宅；仅日、时支逐日成立）
         书云：寅午戌（火）、申子辰（水）命，忌丑未年月日时内作甲、乙、庚、辛四山向；
         巳酉丑（金）、亥卯未（木）命，忌辰戌年月日时内作丙、丁、壬、癸四山向。
         故须兼看坐山：坐了所忌之山向，方以天罡论。未填坐山时从宽照判，并加按语。 */
      if (TG_ALLOW[opts.kind] || opts.eventId === 'gouche') {
        var tg = TIANGGANG[ZZ];
        if (tg != null) {
          var hitTg = course.filter(function (c) { return c.z === tg; });
          var tgSet = [2, 6, 10, 0, 4, 8].indexOf(ZZ) >= 0 ? ['甲', '乙', '庚', '辛'] : ['丙', '丁', '壬', '癸'];
          var shan = opts.shan || '';
          if (hitTg.length && shan && tgSet.indexOf(shan) < 0) {
            // 坐山不在所忌四山向之内，天罡不成立
          } else if (hitTg.length) {
            var dayHit = hitTg.some(function (c) { return c.pos === '日'; });
            r.hits.push({
              t: 'bad', k: '天罡四煞', w: dayHit ? 10 : 5,
              d: '主命' + ZHI[ZZ] + '年，忌' + ZHI[tg] + '年、月、日、时，并忌作'
                + tgSet.join('') + '四山向（书云「修忌宅长，葬忌化命及祭主，吉不能制」）'
                + (shan ? '；今坐' + shan + '山，正犯之' : '；未填坐山，山向一条未能核')
            });
            r.adj -= dayHit ? 10 : 5;
            if (dayHit) out.veto.push('天罡四煞（' + p.name + '）');
          }
        }
      }

      /* 7. 宅舍：忌日课天干为屋主之劫财、伤官、七杀。
         书相主「以其天干为主」（以年干为太极点，论命以年命为主），故以屋主年干起十神。 */
      if (opts.kind === 'house') {
        var taboo = [];
        course.forEach(function (c) {
          if (c.g == null) return;
          var ss2 = shiShen(ZG, c.g);
          if (ss2 === 'jiecai' || ss2 === 'shangguan' || ss2 === 'qisha') {
            taboo.push(c.pos + '干' + GAN[c.g] + '为' + SHISHEN[ss2]);
          }
        });
        if (taboo.length) {
          var w4 = 5 * Math.min(2, taboo.length);
          r.hits.push({
            t: 'bad', k: '犯屋主十神', w: w4,
            d: '以屋主年干' + GAN[ZG] + '论，日课' + taboo.join('、') + '；书云入宅「忌选屋主的劫财星、伤官、七杀星」'
          });
          r.adj -= w4;
        }
      }

      /* 8. 婚嫁／安床专项：冲妻星、冲天官、冲夫星、冲天嗣。
         嫁娶书云「男命天干忌与嫁日正冲妻星和正冲天官」
         「嫁娶日大忌与夫星天嗣相冲，只忌日冲，时冲不忌」
         「冲天嗣不论正冲偏冲均忌，惟寅申巳亥之偏冲可权用」。
         安床书云「法当以男命生年为主，兼合女命生年」，同参诸星，但不套女命利月。 */
      if (opts.kind === 'marry' || opts.kind === 'bed') {
        var dG = info.gz.day.gan, dZ = info.gz.day.zhi, dayName = info.gz.day.name;
        if (p.sex === 'M') {
          if (WIFE_CHONG[ZG] === dayName) {
            r.hits.push({
              t: 'bad', k: '冲妻星', w: 20,
              d: '男命' + GAN[ZG] + '之妻星为' + WIFE_STAR[ZG] + '，嫁日' + dayName + '正冲之；书云「男命天干忌与嫁日正冲妻星」'
            });
            r.adj -= 20;
            out.veto.push('冲妻星（' + p.name + '）');
          }
          if (TIANGUAN_CHONG[ZG] === dayName) {
            r.hits.push({
              t: 'bad', k: '冲天官', w: 16,
              d: '男命' + GAN[ZG] + '之天官为' + TIANGUAN[ZG] + '，嫁日' + dayName + '正冲之；书云「忌与嫁日正冲天官」'
            });
            r.adj -= 16;
            out.veto.push('冲天官（' + p.name + '）');
          }
        }
        if (p.sex === 'F') {
          if (HUSBAND_CHONG[ZG] === dayName) {
            r.hits.push({
              t: 'bad', k: '冲夫星', w: 16,
              d: '女命' + GAN[ZG] + '之夫星为' + HUSBAND_STAR[ZG] + '，嫁日' + dayName + '正冲之；书云「嫁娶日大忌与夫星天嗣相冲」'
            });
            r.adj -= 16;
            out.veto.push('冲夫星（' + p.name + '）');
          }
          var ts = TIANSI_STAR[ZG], tz = ZHI.indexOf(ts[1]);
          if (TIANSI_CHONG[ZG] === dayName) {
            r.hits.push({
              t: 'bad', k: '冲天嗣', w: 16,
              d: '女命' + GAN[ZG] + '之天嗣为' + ts + '，嫁日' + dayName + '正冲之；书云「不论正冲偏冲均忌」'
            });
            r.adj -= 16;
            out.veto.push('冲天嗣（' + p.name + '）');
          } else if (mod(dZ - tz, 12) === 6) {
            // 偏冲：支冲而干不克。天嗣支属寅申巳亥者可权用
            var quan = [2, 8, 5, 11].indexOf(tz) >= 0;
            r.hits.push({
              t: 'bad', k: '偏冲天嗣', w: quan ? 6 : 16,
              d: '女命' + GAN[ZG] + '之天嗣为' + ts + '，嫁日' + dayName + '支冲之（偏冲）'
                + (quan ? '；天嗣支属寅申巳亥，书云「惟寅申巳亥之偏冲可权用」，只轻罚' : '；书云「不论正冲偏冲均忌」')
            });
            r.adj -= quan ? 6 : 16;
            if (!quan) out.veto.push('偏冲天嗣（' + p.name + '）');
          }
        }
        /* 利月只属嫁娶／订婚（常规以女命为主；书 p41–42「如纳婿则以男命为核心」） */
        var liRole = opts.marryMode === 'naxu' ? 'M' : 'F';
        if (opts.kind === 'marry' && p.sex === liRole) {
          var ml = monthLuck(ZZ, info.lunar ? info.lunar.month : 0);
          r.month = ml;
          if (ml) {
            if (ml.kind === '大利月') { r.hits.push({ t: 'good', k: '大利月', w: 14, d: '农历' + ml.month + '月为' + (liRole === 'M' ? '男命（纳婿）' : '女命') + ZHI[ZZ] + '年之大利月，书云「大利月吉」' }); r.adj += 14; }
            else if (ml.kind === '小利月') { r.hits.push({ t: 'good', k: '小利月', w: 8, d: '农历' + ml.month + '月为' + (liRole === 'M' ? '男命（纳婿）' : '女命') + '小利月，书云「小利月次吉」' }); r.adj += 8; }
            else if (ml.kind !== '平月') {
              r.hits.push({ t: 'bad', k: ml.kind + '月', w: 15, d: '农历' + ml.month + '月为' + (liRole === 'M' ? '男命（纳婿）' : '女命') + ZHI[ZZ] + '年之「' + ml.kind + '」月，书云「不吉」，须课中三德三合化解' });
              r.adj -= 15;
            }
          }
          out.monthLuck = ml;
        }
      }

      /* 9. 购车提车：不能用车主的生日提车（书 p24） */
      if (opts.eventId === 'gouche' && p.full) {
        var sameSolar = (p.m === info.m && p.d === info.d);
        var sameLunar = (p.lunar && info.lunar && !p.lunar.isLeap && !info.lunar.isLeap
          && p.lunar.month === info.lunar.month && p.lunar.day === info.lunar.day);
        if (sameSolar || sameLunar) {
          r.hits.push({
            t: 'bad', k: '车主生日忌提车', w: 15,
            d: '书云「提车择日：注意不能用车主的生日提车」。'
          });
          r.adj -= 15;
          out.veto.push('车主生日忌提车（' + p.name + '）');
        }
      }

      out.people.push(r);
      out.adj += r.adj;
    });

    out.veto = out.veto.filter(function (v, i, a) { return a.indexOf(v) === i; });
    out.yearNote = out.yearNote.filter(function (v, i, a) { return a.indexOf(v) === i; });
    return out;
  }

  global.ZeZhuming = {
    NAYIN: NAYIN, WIFE_STAR: WIFE_STAR, WIFE_CHONG: WIFE_CHONG,
    TIANGUAN: TIANGUAN, TIANGUAN_CHONG: TIANGUAN_CHONG,
    HUSBAND_STAR: HUSBAND_STAR, HUSBAND_CHONG: HUSBAND_CHONG,
    TIANSI_STAR: TIANSI_STAR, TIANSI_CHONG: TIANSI_CHONG,
    LIMA: LIMA, LIMA_KEY: LIMA_KEY,
    CHANGSHENG: CHANGSHENG, LU: LU, YANGREN: YANGREN, GUIREN: GUIREN, YIMA: YIMA,
    TIANGGANG: TIANGGANG, SHISHEN: SHISHEN, WXI: WXI, WXN: WXN, XING: XING, HAI: HAI, GANHE: GANHE,
    buildPillars: buildPillars, monthLuck: monthLuck, analyze: analyze,
    shiShen: shiShen, nayinOf: nayinOf, gzIndex: gzIndex
  };
})(typeof window !== 'undefined' ? window : globalThis);
