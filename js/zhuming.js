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
      是错误的，所以不采用。」——故本模块相主以年命（出生年干支）为主，
      完整出生年月日时仅供排柱显示与个别专项（如购车生日忌）参考。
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

  /* ---------- 长生 / 禄 / 箭刃（羊刃） / 贵人 / 驿马 ---------- */
  var CHANGSHENG = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];  // 甲亥 乙午 丙寅 丁酉 戊寅 己酉 庚巳 辛子 壬申 癸卯
  var LU = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];          // 甲寅 乙卯 丙巳 丁午 戊巳 己午 庚申 辛酉 壬亥 癸子
  var YANGREN = [3, 4, 6, 7, 6, 7, 9, 10, 0, 1];     // 箭刃（羊刃），原书 p.30：甲卯 乙辰 丙午 丁未 戊午 己未 庚酉 辛戌 壬子 癸丑（禄前一辰）
  var GUIREN = [[1, 7], [0, 8], [11, 9], [11, 9], [1, 7], [0, 8], [1, 7], [2, 6], [3, 5], [3, 5]];
  var YIMA = { 8: 2, 0: 2, 4: 2, 2: 8, 6: 8, 10: 8, 5: 11, 9: 11, 1: 11, 11: 5, 3: 5, 7: 5 };
  /* 文昌贵人（原书 p.135，年干→日支）：甲巳 乙午 丙申 丁酉 戊申 己酉 庚亥 辛子 壬寅 癸卯 */
  var WENCHANG = [5, 6, 8, 9, 8, 9, 11, 0, 2, 3];
  /* 福星贵人（原书 p.135，年干→日支）：甲寅子 乙丑卯 丙寅子 丁亥 戊申 己未 庚午 辛巳 壬辰 癸丑卯 */
  var FUXING = [[2, 0], [1, 3], [2, 0], [11], [8], [7], [6], [5], [4], [1, 3]];

  var GANHE = { 0: 5, 5: 0, 1: 6, 6: 1, 2: 7, 7: 2, 3: 8, 8: 3, 4: 9, 9: 4 };
  var XING = { 0: 3, 1: 10, 2: 5, 3: 0, 4: 4, 5: 8, 6: 6, 7: 1, 8: 2, 9: 9, 10: 7, 11: 11 };
  var HAI = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };

  /* 天罡四煞：寅午戌命忌丑，申子辰命忌未，巳酉丑命忌辰，亥卯未命忌戌。
     出处《钦定协纪辨方书》卷33论相主：「本命煞惟天罡四煞最凶，造葬皆忌。天罡四煞即岁煞也，
     修忌宅长，葬忌化命及祭主，吉不能制……二者俱犯乃凶」（忌支与所忌山向俱犯方凶）。
     与卷4月内凶神「天罡」（阳月平日、阴月收日）同名异物，勿混。 */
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
  var LIMA_KEY = ['大利月', '小利月', '妨翁姑', '妨父母', '妨夫', '妨女身'];

  /* ---------- 排主命四柱 ---------- */
  // person: {name, role, sex:'M'|'F', y, m, d, hour(-1 不详 0..11), full(bool)}
  // 日期不合法（2月31日式滚动、年份越出1900–2100、时辰非整数或越界）返回 null，
  // 调用方已按 null 提示「日期无效」。res.notes 为界面提示标记，不改变排柱结果。
  function intOf(v) {
    if (v == null || v === '') return null;
    var n = Number(v);
    return (isFinite(n) && Math.floor(n) === n) ? n : null;
  }
  function buildPillars(p) {
    if (!p) return null;
    var y = intOf(p.y), m = intOf(p.m), d = intOf(p.d);
    var hour = (p.hour == null || p.hour === '') ? -1 : intOf(p.hour);
    if (y == null || y < 1900 || y > 2100) return null;
    if (hour == null || hour < -1 || hour > 11) return null;
    var res = {
      name: p.name || p.role || '主命', role: p.role || '', sex: p.sex || '',
      y: y, m: m, d: d, hour: hour, notes: []
    };
    if (p.full) {
      if (m == null || d == null || m < 1 || m > 12 || d < 1 || d > 31) return null;
      var dt = new Date(y, m - 1, d);
      // 回读比对，拒绝 2月31日、13月等被 Date 静默滚动的日期
      if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
      var info = C.dayInfo(dt);
      if (!info) return null;
      res.gz = { y: info.gz.year, m: info.gz.month, d: info.gz.day, h: null };
      res.lunar = info.lunar;
      res.weekday = info.weekday;
      if (hour >= 0) res.gz.h = C.hourGanZhi(info.gz.day.gan, hour);
      res.full = true;
      /* 交节时刻定年/月柱：生日恰为十二节交节日时，以出生钟点与交节时刻
         （北京时间）前后分界，交节前属上一节气之年/月柱（立春兼换年柱）。
         钟点取 p.clock（'HH:MM' 或分钟数）；无钟点而有时辰者以时辰中点约估，
         交节落在同一时辰内则提示不确定；皆无则维持整日并提示。 */
      var JIE = ['立春','惊蛰','清明','立夏','芒种','小暑','立秋','白露','寒露','立冬','大雪','小寒'];
      var tt = info.todayTerm;
      if (tt && JIE.indexOf(tt.name) >= 0) {
        var termMin = tt.hour * 60 + tt.minute;
        var clockMin = null, approx = false;
        if (typeof p.clock === 'string' && /^\d{1,2}:\d{2}$/.test(p.clock)) {
          var cp = p.clock.split(':'); clockMin = (+cp[0]) * 60 + (+cp[1]);
        } else if (typeof p.clock === 'number' && isFinite(p.clock)) {
          clockMin = ((p.clock % 1440) + 1440) % 1440;
        } else if (hour >= 0) { clockMin = hour * 120; approx = true; }
        if (clockMin == null) {
          res.notes.push('生于' + tt.name + '交节当日（北京时间 ' + tt.time + ' 交节），未填出生钟点，年/月柱按整日（交节后）论；若生于交节之前，年/月柱应属上一节气，请补填钟点核对');
        } else if (approx && Math.abs(((clockMin - termMin + 720) % 1440) - 720) < 60) {
          res.notes.push('生于' + tt.name + '交节当日（北京时间 ' + tt.time + ' 交节），交节时刻落在所填时辰内，仅凭时辰不能定年/月柱归属，现按时辰中点约估，请补填准确钟点');
          if (clockMin < termMin) applyPreTerm();
        } else if (clockMin < termMin) {
          applyPreTerm();
          res.notes.push('生于' + tt.name + '交节当日且在交节时刻（北京时间 ' + tt.time + '）之前，年/月柱按交节前论');
        }
        function applyPreTerm() {
          var prev = C.dayInfo(new Date(y, m - 1, d - 1));
          if (prev) { res.gz.y = prev.gz.year; res.gz.m = prev.gz.month; }
        }
      }
      if (!info.lunar) res.notes.push('出生日期超出农历数据范围（1900-01-31 至 2100-12-31），农历未显示');
      if (C.jdn(y, m, d) < C.termsOfYear(y)[0].jdn) {
        res.notes.push('生于立春之前，年柱按立春界属上一年干支');
      }
      if (hour === 0) {
        res.notes.push('子时（23–01时）现按录入日期的日柱起时干，未分早晚子时；23时后出生者请核对是否应按次日日柱论');
      }
    } else {
      var gz = C.yearGanZhi(y, C.jdn(y, 6, 1));
      res.gz = { y: gz, m: null, d: null, h: null };
      res.full = false;
      res.notes.push('只填出生年按当年立春后年命论；若生于当年立春之前，年命应属上一年干支，请改填上一年或补全生日');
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

  /* ---------- 女命利月判定 ----------
     现行取法：只按农历月序论，闰月与同名月同论（调用方不传 isLeap），
     与杨公忌等排除闰月的口径不同，凡例引用时须注明。 */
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
     故只作降分并在结论中提示；真正逐日成立的是「日柱」之冲与天克地冲，
     方入一票否决。此即书云「太岁冲命最凶，月冲次之，日又次之，时冲为轻」之分级。
     注：日评分只判年月日三柱，时柱不在此判定，时辰吉凶在时辰详情单独判定，
     故时冲命不入日评分、也不入一票否决。
  */
  var CHONG_W = { '年': 12, '月': 14, '日': 16, '时': 6 };
  var TG_ALLOW = { house: 1, grave: 1 };   // 天罡四煞（协纪卷33）：「修忌宅长，葬忌化命及祭主」；购车无据，不扩展

  function analyze(info, list, opts) {
    opts = opts || {};
    var four = (opts.hourZhi != null && opts.hourZhi >= 0 && opts.hourZhi <= 11);
    var out = { people: [], adj: 0, veto: [], yearNote: [], monthLuck: null, pillars: four ? 4 : 3,
      notes: [four ? '相主按四柱（年月日时）判定（协纪卷33-34四柱八字法）。'
                   : '协纪补龙扶山相主为四柱八字法，本站日评分判年月日三柱，传 hourZhi 可按四柱，时柱在时辰详情另判'] };
    if (!list || !list.length) return out;

    // 日课柱：默认年月日三柱，opts.hourZhi 传入则四柱（协纪四柱法）
    var course = [
      { pos: '年', g: info.gz.year.gan, z: info.gz.year.zhi, name: info.gz.year.name, label: '太岁' },
      { pos: '月', g: info.gz.month.gan, z: info.gz.month.zhi, name: info.gz.month.name, label: '月建' },
      { pos: '日', g: info.gz.day.gan, z: info.gz.day.zhi, name: info.gz.day.name, label: '日辰' }
    ];
    if (four) {
      var hg = C.hourGanZhi(info.gz.day.gan, opts.hourZhi);
      course.push({ pos: '时', g: hg.gan, z: hg.zhi, name: hg.name, label: '时辰' });
    }

    list.forEach(function (p, pIdx) {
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
         辰午酉亥为自刑，书只用于「日建时」，同支在年月日柱作比和，不作刑）
         v14：既冲又刑者（寅申、巳亥等）只计冲、不双计刑，冲重于刑。 */
      course.forEach(function (c) {
        if (c.z == null) return;
        if (c.z !== ZZ && mod(c.z - ZZ, 12) !== 6 && (XING[ZZ] === c.z || XING[c.z] === ZZ)) {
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

      /* 4. 相主六格
         v14：合官/合财、长生、临官逐柱递减（首柱全分、次柱半分、余柱四分之一），
         不再无上限叠加；临官格与禄马贵人之禄合并（禄只计临官格一处）；
         比肩、正印、偏印只计一次。 */
      var hasBi = false, hasZhengYin = false, pianYinN = 0, jieCaiN = 0, qiShaN = 0, heN = 0;
      course.forEach(function (c) {
        if (c.g == null) return;
        if (GANHE[ZG] === c.g) {
          var ss = shiShen(ZG, c.g);
          var isGuan = (ss === 'qisha' || ss === 'zhengguan');
          var isCai = (ss === 'piancai' || ss === 'zhengcai');
          var nm = isGuan ? '合官格' : (isCai ? '合财格' : '天干作合');
          heN++;
          var heW = heN === 1 ? 12 : heN === 2 ? 6 : 3;
          r.hits.push({
            t: 'good', k: nm, w: heW,
            d: c.label + '天干' + GAN[c.g] + '与主命年干' + GAN[ZG] + '相合，'
              + (isGuan ? '合官者得贵' : isCai ? '合财者得富' : '合而有情')
              + (heN > 1 ? '（合干第' + heN + '柱，递减计分）' : '')
          });
          r.adj += heW;
        } else if (c.g === ZG) {
          hasBi = true;
        } else if (ganShengGan(c.g, ZG)) {
          // 协纪卷33：「印绶格宜正印忌枭印…枭印亦能生我，多见则忌，一二字不忌也」
          if ((c.g % 2) === (ZG % 2)) pianYinN++;
          else hasZhengYin = true;
        }
        var ssx = shiShen(ZG, c.g);
        if (ssx === 'jiecai') jieCaiN++;
        if (ssx === 'qisha') qiShaN++;
      });
      if (hasBi) { r.hits.push({ t: 'good', k: '比肩格', w: 7, d: '日课天干与主命年干同气，帮旺相主之身，得力' }); r.adj += 7; }
      if (hasZhengYin) { r.hits.push({ t: 'good', k: '正印格', w: 8, d: '日课天干异阴阳生主命年干，生旺相主之身，有力（书云「喜正印」）' }); r.adj += 8; }
      if (pianYinN >= 3) { r.hits.push({ t: 'bad', k: '枭印多见', w: 6, d: '日课天干枭印（偏印）三见，协纪卷33云「多见则忌」' }); r.adj -= 6; }
      else if (pianYinN >= 1) { r.hits.push({ t: 'bad', k: '枭印', w: 0, d: '日课天干见枭印' + pianYinN + '字，协纪卷33云「一二字不忌」，中性不计分' }); }
      if (jieCaiN) { var jw = Math.min(8, jieCaiN * 4); r.hits.push({ t: 'bad', k: '劫财', w: jw, d: '日课天干劫财' + jieCaiN + '字，协纪卷33云「比肩上吉，劫财凶」' }); r.adj -= jw; }
      if (qiShaN >= 2) { r.hits.push({ t: 'bad', k: '七煞多见', w: 8, d: '日课天干七煞' + qiShaN + '字，协纪卷33云「七煞大能克命，一字可也，二字必凶」（干克命分另计）' }); r.adj -= 8; }

      var csN = 0, lgN = 0;
      course.forEach(function (c) {
        if (c.z == null) return;
        if (c.z === CHANGSHENG[ZG]) {
          csN++;
          var csW = csN === 1 ? 8 : csN === 2 ? 4 : 2;
          r.hits.push({ t: 'good', k: '长生格', w: csW, d: c.label + '地支' + ZHI[c.z] + '为主命年干' + GAN[ZG] + '之长生，助旺相主之身' + (csN > 1 ? '（第' + csN + '柱，递减计分）' : '') });
          r.adj += csW;
        }
        if (c.z === LU[ZG]) {
          lgN++;
          var lgW = lgN === 1 ? 8 : lgN === 2 ? 4 : 2;
          r.hits.push({ t: 'good', k: '临官格', w: lgW, d: c.label + '地支' + ZHI[c.z] + '为主命年干' + GAN[ZG] + '之禄，催旺相主之身' + (lgN > 1 ? '（第' + lgN + '柱，递减计分）' : '') });
          r.adj += lgW;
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
        // 协纪卷33：「命禄与命贵人最吉，马次之，乃病地也」——贵6、马3；
        // v14 禄已并入临官格计分，此处不再双计，只计贵人、马。
        var w3 = (luckyZ.indexOf('贵人') >= 0 ? 6 : 0) + (luckyZ.indexOf('马') >= 0 ? 3 : 0);
        if (w3 > 0) {
          r.hits.push({ t: 'good', k: '禄马贵人', w: w3, d: '日课见主命' + luckyTxt.join('、') + '，助旺相主之身，施力' + (luckyZ.indexOf('禄') >= 0 ? '（禄已并入临官格，不双计）' : '') });
          r.adj += w3;
        }
      }

      /* 主命六合（协纪卷33「主命喜与八字六合而三合次之」） */
      var LIUHE = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
      if (course.some(function (c) { return c.z === LIUHE[ZZ]; })) {
        r.hits.push({ t: 'good', k: '主命六合', w: 5, d: '日课地支与主命年支' + ZHI[ZZ] + '六合，协纪卷33云「主命喜与八字六合」' });
        r.adj += 5;
      }

      /* 食禄（文昌位）与福星贵人：协纪卷33「命食禄最吉」，食禄四柱多用俱吉，故年月日三柱皆判；
         文昌表原书 p.135，权重4为代码设定，原书无分值。 */
      var dayCol = course.filter(function (c) { return c.pos === '日' && c.z != null; })[0];
      if (course.some(function (c) { return c.z === WENCHANG[ZG]; })) {
        r.hits.push({ t: 'good', k: '食禄（文昌）', w: 4, d: '日课地支见主命年干' + GAN[ZG] + '之食禄/文昌' + ZHI[WENCHANG[ZG]] + '（协纪卷33「命食禄最吉」；原书 p.135 文昌表）' });
        r.adj += 4;
      }
      if (dayCol && FUXING[ZG].indexOf(dayCol.z) >= 0) {
        r.hits.push({ t: 'good', k: '福星贵人', w: 4, d: '日支' + ZHI[dayCol.z] + '为主命年干' + GAN[ZG] + '之福星贵人（原书 p.135）' });
        r.adj += 4;
      }

      /* 5. 箭刃（羊刃，原书 p.30） */
      var rb = YANGREN[ZG], rbCount = 0, rbChong = false;
      course.forEach(function (c) {
        if (c.z == null) return;
        if (c.z === rb) rbCount++;
        if (mod(c.z - rb, 12) === 6) rbChong = true;
      });
      if (rbCount >= 2) {
        r.hits.push({ t: 'bad', k: '箭刃（羊刃）重见', w: 9, d: '主命年干' + GAN[ZG] + '之箭刃在' + ZHI[rb] + '，日课年月日三柱重见，书云「切忌多见」' });
        r.adj -= 9;
      }
      if (rbChong) {
        r.hits.push({ t: 'bad', k: '箭刃（羊刃）逢冲', w: 8, d: '主命箭刃' + ZHI[rb] + '被日课冲，书云「羊刃逢冲更不可用」' });
        r.adj -= 8;
      }

      /* 6. 天罡四煞（协纪卷33论相主，仅造葬/修：宅舍、阴宅；购车无据不判）
         协纪判年月日时四柱，本站日评分判年月日三柱（时支无则不判，时辰详情另看）。
         「二者俱犯乃凶」：忌支与所忌山向俱犯方否决；未填坐山降为提示不否决；
         仅年/月支犯者本年/本月恒定，只扣分提示，日支犯且山向俱犯方否决。 */
      if (TG_ALLOW[opts.kind]) {
        var tg = TIANGGANG[ZZ];
        if (tg != null) {
          var tgHits = course.filter(function (c) { return c.z === tg; });
          var tgDay = tgHits.some(function (c) { return c.pos === '日'; });
          var tgSet = [2, 6, 10, 0, 4, 8].indexOf(ZZ) >= 0 ? ['甲', '乙', '庚', '辛'] : ['丙', '丁', '壬', '癸'];
          var SHAN24 = ['壬', '子', '癸', '丑', '艮', '寅', '甲', '卯', '乙', '辰', '巽', '巳',
            '丙', '午', '丁', '未', '坤', '申', '庚', '酉', '辛', '戌', '乾', '亥'];
          var shan = opts.shan || '';
          var si = SHAN24.indexOf(shan);
          var xiang = si >= 0 ? SHAN24[(si + 12) % 24] : '';
          var shanFan = si >= 0 && (tgSet.indexOf(shan) >= 0 || tgSet.indexOf(xiang) >= 0);
          if (tgHits.length && si >= 0 && !shanFan) {
            // 坐向均不在所忌四山向，协纪「非此四向则犯忌支不忌」，不成立
          } else if (tgHits.length && si < 0) {
            r.hits.push({
              t: 'bad', k: '天罡四煞（待核山向）', w: 3,
              d: '主命' + ZHI[ZZ] + '年，日课' + tgHits.map(function (c) { return c.pos; }).join('') + '支犯' + ZHI[tg]
                + '，协纪卷33云忌' + ZHI[tg] + '年月日时内作' + tgSet.join('') + '四向、「二者俱犯乃凶」；未填坐山未能核山向，仅提示不否决，填坐山后复核'
            });
            r.adj -= 3;
          } else if (tgHits.length && shanFan) {
            var tgw = tgDay ? 10 : 6;
            r.hits.push({
              t: 'bad', k: '天罡四煞', w: tgw,
              d: '主命' + ZHI[ZZ] + '年，日课' + tgHits.map(function (c) { return c.pos; }).join('') + '支犯' + ZHI[tg]
                + '，坐' + shan + '山向' + xiang + '在所忌' + tgSet.join('') + '四向内，二者俱犯。协纪卷33：「天罡四煞即岁煞也，修忌宅长，葬忌化命及祭主，吉不能制」'
                + (tgDay ? '' : '；仅年/月支犯，本年/本月恒定，只扣分不逐日否决')
            });
            r.adj -= tgw;
            if (tgDay) out.veto.push('天罡四煞（' + p.name + '）');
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

      /* v15 主次权重：第一人为主（嫁娶女命、宅长、化命皆列第一），权重1.0；
         其余为辅权重0.6，书云女命为主要吉利、造以宅长为主、葬以亡人为主。
         否决不分主次，任一人犯大忌仍否决。 */
      r.weight = pIdx === 0 ? 1 : 0.6;
      r.adjWeighted = Math.round(r.adj * r.weight);
      out.people.push(r);
      out.adj += r.adjWeighted;
    });

    /* v14 非线性压缩：|adj|≤16 原值，超出部分按 0.4 斜率递增，单调保留区分度，
       避免下游缩放钳制（events 0.45 倍、封顶 16）把高分段整段截平。 */
    out.adjRaw = out.adj;
    var ax = Math.abs(out.adj);
    if (ax > 16) out.adj = Math.round((out.adj < 0 ? -1 : 1) * (16 + (ax - 16) * 0.4));
    out.veto = out.veto.filter(function (v, i, a) { return a.indexOf(v) === i; });
    out.yearNote = out.yearNote.filter(function (v, i, a) { return a.indexOf(v) === i; });
    return out;
  }

  /* ---------- 时辰层判定（唯一口径） ----------
     v15：时辰吉凶以 analyzeHours 为唯一口径。shensha.js 的 hourLucky 为旧双层
     判定（贵人禄合冲与此重复、阈值不一，同一时辰可一吉一平），界面应只用
     analyzeHours，hourLucky 待父级在 shensha/app 侧删除或标注废弃，勿再并显。
     日评分判年月日三柱（见 analyze 注），时辰吉凶在此单独判，供选定日后择时。
     依据协纪时辰通例：天乙贵人到时为贵人时、禄到时为禄时，皆吉时；
     时支冲主命年支为时冲命，书云四冲中「时冲为轻」，只扣分不否决；
     时支与日支六合、三合（半合）为合日，冲日支为破日。
     分值以 60 为平、加减为代码设定，协纪无分值。 */
  var SANHE_JU = [[8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7]]; // 申子辰 寅午戌 巳酉丑 亥卯未
  var LIUHE_H = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
  /* opts（v14）：{ shan: 坐山名或宫支, long: 来龙山名或宫支, mainGan: 主命年干, mainZhi: 主命年支 }
     传入则时辰层并判时冲山、时冲龙、时犯天罡、主命贵人禄时，与四柱法衔接，
     免「吉时正冲坐山」。未传维持原判定，向后兼容。 */
  var SHAN_GONG = {
    '壬': 11, '子': 0, '癸': 0, '丑': 1, '艮': 1, '寅': 2, '甲': 2, '卯': 3, '乙': 3,
    '辰': 4, '巽': 4, '巳': 5, '丙': 5, '午': 6, '丁': 6, '未': 7, '坤': 7, '申': 8,
    '庚': 8, '酉': 9, '辛': 9, '戌': 10, '乾': 10, '亥': 11
  };
  var SHAN24_H = ['壬', '子', '癸', '丑', '艮', '寅', '甲', '卯', '乙', '辰', '巽', '巳',
    '丙', '午', '丁', '未', '坤', '申', '庚', '酉', '辛', '戌', '乾', '亥'];
  function gongOf(v) {
    if (v == null) return null;
    if (typeof v === 'number' && v >= 0 && v <= 11) return v;
    return SHAN_GONG[v] != null ? SHAN_GONG[v] : null;
  }
  function analyzeHours(info, zmList, opts) {
    if (!info || !info.gz || !info.gz.day) return [];
    opts = opts || {};
    var dG = info.gz.day.gan, dZ = info.gz.day.zhi;
    var people = (zmList || []).filter(function (p) { return p && p.yearZhi != null; });
    var shanGong = gongOf(opts.shan), longGong = gongOf(opts.long);
    var tgPeople = people.slice();
    if (opts.mainZhi != null && !tgPeople.some(function (p) { return p.yearZhi === opts.mainZhi; })) {
      tgPeople.push({ name: '主命', yearZhi: opts.mainZhi });
    }
    var out = [];
    for (var z = 0; z < 12; z++) {
      var hg = C.hourGanZhi(dG, z);
      var adj = 0, notes = [];
      if (GUIREN[dG].indexOf(z) >= 0) {
        adj += 12;
        notes.push('贵人时：日干' + GAN[dG] + '之天乙贵人在' + ZHI[z] + '，贵人到时，吉时');
      }
      if (LU[dG] === z) {
        adj += 10;
        notes.push('禄时：日干' + GAN[dG] + '之禄在' + ZHI[z] + '，禄到时，吉时');
      }
      people.forEach(function (p) {
        if (mod(z - p.yearZhi, 12) === 6) {
          adj -= 10;
          notes.push('时冲命：时支' + ZHI[z] + '冲' + (p.name || '主命') + '年支' + ZHI[p.yearZhi] + '，书云四冲中「时冲为轻」，宜避');
        }
      });
      if (LIUHE_H[dZ] === z) {
        adj += 6;
        notes.push('时支' + ZHI[z] + '与日支' + ZHI[dZ] + '六合，合日');
      } else if (z !== dZ && SANHE_JU.some(function (ju) {
        return ju.indexOf(z) >= 0 && ju.indexOf(dZ) >= 0;
      })) {
        adj += 6;
        notes.push('时支' + ZHI[z] + '与日支' + ZHI[dZ] + '三合（半合），合日');
      }
      if (mod(z - dZ, 12) === 6) {
        adj -= 10;
        notes.push('时支' + ZHI[z] + '冲日支' + ZHI[dZ] + '，破日，宜避');
      }
      /* 协纪卷34用时法：时刑次凶、五不遇时次凶（时干克日干） */
      if (z !== dZ && mod(z - dZ, 12) !== 6 && (XING[dZ] === z || XING[z] === dZ)) {
        adj -= 6;
        notes.push('时刑：时支' + ZHI[z] + '刑日支' + ZHI[dZ] + '，协纪卷34「时刑次凶」，宜避');
      }
      if (ganKeGan(hg.gan, dG) && GANHE[dG] !== hg.gan) {
        adj -= 8;
        notes.push('五不遇时：时干' + GAN[hg.gan] + '克日干' + GAN[dG] + '，协纪卷34「五不遇时次凶……切忌之」，宜避');
      }
      if (shanGong != null && mod(z - shanGong, 12) === 6) {
        adj -= 12;
        notes.push('时冲山：时支' + ZHI[z] + '冲坐山' + (typeof opts.shan === 'string' ? opts.shan : ZHI[shanGong]) + '，书云忌「冲龙冲山冲命」，此为时冲，宜避');
      }
      if (longGong != null && mod(z - longGong, 12) === 6) {
        adj -= 12;
        notes.push('时冲龙：时支' + ZHI[z] + '冲来龙' + (typeof opts.long === 'string' ? opts.long : ZHI[longGong]) + '，宜避');
      }
      tgPeople.forEach(function (p) {
        if (TIANGGANG[p.yearZhi] !== z) return;
        var tgSet = [2, 6, 10, 0, 4, 8].indexOf(p.yearZhi) >= 0 ? ['甲', '乙', '庚', '辛'] : ['丙', '丁', '壬', '癸'];
        var si = typeof opts.shan === 'string' ? SHAN24_H.indexOf(opts.shan) : -1;
        var xiang = si >= 0 ? SHAN24_H[(si + 12) % 24] : '';
        var shanFan = si >= 0 && (tgSet.indexOf(opts.shan) >= 0 || tgSet.indexOf(xiang) >= 0);
        if (si >= 0 && !shanFan) return; // 非所忌四向，协纪「犯忌支不忌」
        adj -= shanFan ? 12 : 6;
        notes.push('时犯天罡：' + (p.name || '主命') + ZHI[p.yearZhi] + '年忌' + ZHI[z] + '时'
          + (shanFan ? '，坐' + opts.shan + '山向' + xiang + '在所忌' + tgSet.join('') + '四向内，二者俱犯' : '（未核山向，待核）')
          + '，协纪卷33「天罡四煞……吉不能制」，宜避');
      });
      if (opts.mainGan != null && opts.mainGan !== dG) {
        if (GUIREN[opts.mainGan] && GUIREN[opts.mainGan].indexOf(z) >= 0) {
          adj += 8;
          notes.push('主命贵人时：主命年干' + GAN[opts.mainGan] + '之天乙贵人在' + ZHI[z] + '，吉时');
        }
        if (LU[opts.mainGan] === z) {
          adj += 6;
          notes.push('主命禄时：主命年干' + GAN[opts.mainGan] + '之禄在' + ZHI[z] + '，吉时');
        }
      }
      var score = Math.max(0, Math.min(100, 60 + adj));
      out.push({
        '支': ZHI[z], '干': GAN[hg.gan], '吉凶分': score, '按语': notes,
        zhi: z, gan: hg.gan, name: hg.name, score: score, adj: adj, notes: notes
      });
    }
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
    buildPillars: buildPillars, monthLuck: monthLuck, analyze: analyze, analyzeHours: analyzeHours,
    shiShen: shiShen, nayinOf: nayinOf, gzIndex: gzIndex
  };
})(typeof window !== 'undefined' ? window : globalThis);
