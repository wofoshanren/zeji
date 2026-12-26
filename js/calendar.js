/* ============================================================
 * calendar.js — 中国传统历法引擎
 * 干支、农历、二十四节气、四柱、建除十二神、黄黑道十二神、旬空、冲煞
 * 取值范围：1900-01-31 ~ 2100-12-31
 * ============================================================ */
(function (global) {
  'use strict';

  var GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ZHI_ANIMAL = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
  var GAN_WUXING = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
  var ZHI_WUXING = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];

  /* 1900-2100 农历压缩数据：低 4 位为闰月月份，0x10000 位为该闰月是否 30 天，
     0x8000 ~ 0x10 位依次表示正月至十二月是否 30 天 */
  var lunarInfo = [
    0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
    0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
    0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
    0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
    0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
    0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0,
    0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
    0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
    0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
    0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x055c0, 0x0ab60, 0x096d5, 0x092e0,
    0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
    0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
    0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
    0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
    0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
    0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0,
    0x0a2e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4,
    0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0,
    0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160,
    0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150, 0x0f252,
    0x0d520
  ];

  /* ---------- 基础工具 ---------- */
  function mod(n, m) { return ((n % m) + m) % m; }

  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4)
      - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  function fromJDN(j) {
    var a = j + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4);
    var d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return {
      d: e - Math.floor((153 * m + 2) / 5) + 1,
      m: m + 3 - 12 * Math.floor(m / 10),
      y: 100 * b + d - 4800 + Math.floor(m / 10)
    };
  }

  /* ---------- 农历 ---------- */
  function leapMonth(y) { return lunarInfo[y - 1900] & 0xf; }
  function leapDays(y) { return leapMonth(y) ? ((lunarInfo[y - 1900] & 0x10000) ? 30 : 29) : 0; }
  function monthDays(y, m) { return (lunarInfo[y - 1900] & (0x10000 >> m)) ? 30 : 29; }
  function lYearDays(y) {
    var i, sum = 348;
    for (i = 0x8000; i > 0x8; i >>= 1) sum += (lunarInfo[y - 1900] & i) ? 1 : 0;
    return sum + leapDays(y);
  }

  var LUNAR_BASE = jdn(1900, 1, 31); // 1900 年正月初一

  var MONTH_CN = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
  var DAY_CN_TEN = ['初', '十', '廿', '三'];
  var DAY_CN_NUM = ['十', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

  function lunarDayName(d) {
    if (d === 10) return '初十';
    if (d === 20) return '二十';
    if (d === 30) return '三十';
    return DAY_CN_TEN[Math.floor(d / 10)] + DAY_CN_NUM[d % 10];
  }

  /* 农历 → 儒略日（供主命以农历生日录入时换算） */
  function fromLunar(y, m, d, isLeap) {
    if (y < 1900 || y > 2100 || m < 1 || m > 12) return null;
    var leap = leapMonth(y);
    if (isLeap && leap !== m) return null;                 // 该年此月无闰
    var dim = isLeap ? leapDays(y) : monthDays(y, m);
    if (d < 1 || d > dim) return null;
    var j = LUNAR_BASE;
    for (var yy = 1900; yy < y; yy++) j += lYearDays(yy);   // y 年正月初一
    for (var mm = 1; mm < m; mm++) {
      j += monthDays(y, mm);
      if (leap > 0 && mm === leap) j += leapDays(y);       // 闰月排在同名月之后
    }
    if (isLeap) j += monthDays(y, m);
    return j + d - 1;
  }

  function toLunar(j) {
    var offset = j - LUNAR_BASE;
    if (offset < 0) return null;
    var year, temp = 0, i;
    for (year = 1900; year < 2101 && offset > 0; year++) {
      temp = lYearDays(year);
      offset -= temp;
    }
    if (offset < 0) { offset += temp; year--; }
    var leap = leapMonth(year), isLeap = false, month = 1;
    for (i = 1; i < 13 && offset > 0; i++) {
      if (leap > 0 && i === (leap + 1) && !isLeap) {
        --i; isLeap = true; temp = leapDays(year);
      } else {
        temp = monthDays(year, i);
      }
      if (isLeap && i === (leap + 1)) isLeap = false;
      offset -= temp;
    }
    if (offset === 0 && leap > 0 && i === leap + 1) {
      if (isLeap) { isLeap = false; } else { isLeap = true; --i; }
    }
    if (offset < 0) { offset += temp; --i; }
    month = i;
    var day = offset + 1;
    return {
      year: year, month: month, day: day, isLeap: isLeap,
      monthName: (isLeap ? '闰' : '') + MONTH_CN[month - 1] + '月',
      dayName: lunarDayName(day),
      monthDays: isLeap ? leapDays(year) : monthDays(year, month)
    };
  }

  /* ---------- 太阳视黄经（Meeus 简化算法，精度约 0.01°） ---------- */
  function sunLongitude(jd) {
    var T = (jd - 2451545.0) / 36525;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * Math.PI / 180;
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M)
      + (0.019993 - 0.000101 * T) * Math.sin(2 * M)
      + 0.000289 * Math.sin(3 * M);
    var trueLong = L0 + C;
    var omega = (125.04 - 1934.136 * T) * Math.PI / 180;
    var lambda = trueLong - 0.00569 - 0.00478 * Math.sin(omega);
    return mod(lambda, 360);
  }

  function solveTerm(targetLong, guessJDN) {
    var lo = guessJDN - 5, hi = guessJDN + 5;
    function f(jd) {
      var d = sunLongitude(jd) - targetLong;
      while (d > 180) d -= 360;
      while (d < -180) d += 360;
      return d;
    }
    var flo = f(lo);
    for (var i = 0; i < 64; i++) {
      var mid = (lo + hi) / 2, fm = f(mid);
      if ((flo < 0) === (fm < 0)) { lo = mid; flo = fm; } else { hi = mid; }
    }
    return (lo + hi) / 2;
  }

  /* 24 节气：从立春(315°)起，每 15° 一个 */
  var TERM_NAMES = ['立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至',
    '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪',
    '大雪', '冬至', '小寒', '大寒'];
  /* 各节气大致公历日（用于迭代初值） */
  var TERM_GUESS = [[2, 4], [2, 19], [3, 6], [3, 21], [4, 5], [4, 20], [5, 6], [5, 21],
    [6, 6], [6, 21], [7, 7], [7, 23], [8, 8], [8, 23], [9, 8], [9, 23],
    [10, 8], [10, 23], [11, 7], [11, 22], [12, 7], [12, 22], [1, 6], [1, 20]];

  var termCache = {};

  /* 返回某公历年的 24 节气（立春 ~ 大寒），每项 {name, jdn, y, m, d} */
  function termsOfYear(year) {
    if (termCache[year]) return termCache[year];
    var out = [];
    for (var k = 0; k < 24; k++) {
      var target = mod(315 + k * 15, 360);
      var gy = year, gm = TERM_GUESS[k][0], gd = TERM_GUESS[k][1];
      if (k >= 22) gy = year + 1;          // 小寒、大寒在本年立春之前，取下一年 1 月
      if (k < 2 && gm === 2) gy = year;
      var guess = jdn(gy, gm, gd);
      var jd = solveTerm(target, guess + 0.5);
      var bj = jd + 0.5 + 8 / 24;          // 北京时间
      var dayJDN = Math.floor(bj);
      var dt = fromJDN(dayJDN);
      out.push({ name: TERM_NAMES[k], jdn: dayJDN, y: dt.y, m: dt.m, d: dt.d });
    }
    termCache[year] = out;
    return out;
  }

  /* 取覆盖 [year-1, year+1] 的按时间排序的「节」（十二节，定月建） */
  var jieCache = {};
  function jieList(year) {
    if (jieCache[year]) return jieCache[year];
    var list = [];
    for (var y = year - 1; y <= year + 1; y++) {
      var ts = termsOfYear(y);
      // 立春(0) 惊蛰(2) 清明(4) 立夏(6) 芒种(8) 小暑(10) 立秋(12) 白露(14) 寒露(16) 立冬(18) 大雪(20) 小寒(22)
      for (var k = 0; k < 24; k += 2) {
        list.push({ jdn: ts[k].jdn, zhi: mod(2 + k / 2, 12), name: ts[k].name, y: ts[k].y, m: ts[k].m, d: ts[k].d });
      }
    }
    list.sort(function (a, b) { return a.jdn - b.jdn; });
    jieCache[year] = list;
    return list;
  }

  function monthZhiOf(j, year) {
    var list = jieList(year), pick = list[0];
    for (var i = 0; i < list.length; i++) {
      if (j >= list[i].jdn) pick = list[i]; else break;
    }
    return pick.zhi; // 立春起为寅(2)
  }

  /* 覆盖 [year-1, year+1] 的全部二十四节气，按日排序并去重 */
  var termListCache = {};
  function termList(year) {
    if (termListCache[year]) return termListCache[year];
    var list = [], seen = {};
    for (var y = year - 1; y <= year + 1; y++) {
      termsOfYear(y).forEach(function (t) {
        if (!seen[t.jdn]) { seen[t.jdn] = 1; list.push(t); }
      });
    }
    list.sort(function (a, b) { return a.jdn - b.jdn; });
    termListCache[year] = list;
    return list;
  }

  /* ---------- 四柱 ---------- */
  function dayGanZhi(j) {
    var idx = mod(j + 49, 60);
    return { index: idx, gan: idx % 10, zhi: idx % 12, name: GAN[idx % 10] + ZHI[idx % 12] };
  }

  function yearGanZhi(y, j) {
    // 以立春为界
    var lichun = termsOfYear(y)[0].jdn;
    var yy = j >= lichun ? y : y - 1;
    var gi = mod(yy - 4, 10), zi = mod(yy - 4, 12);
    return { year: yy, gan: gi, zhi: zi, name: GAN[gi] + ZHI[zi] };
  }

  function monthGanZhi(yearGan, monthZhi) {
    // 五虎遁：甲己丙作首、乙庚戊为头、丙辛庚寅起、丁壬壬位流、戊癸甲寅求
    var offset = mod(monthZhi - 2, 12);              // 0 = 寅月
    var gi = mod((yearGan % 5) * 2 + 2 + offset, 10);
    return { gan: gi, zhi: monthZhi, name: GAN[gi] + ZHI[monthZhi] };
  }

  function hourGanZhi(dayGan, hourZhi) {
    var gi = mod((dayGan % 5) * 2 + hourZhi, 10);
    return { gan: gi, zhi: hourZhi, name: GAN[gi] + ZHI[hourZhi] };
  }

  /* ---------- 建除十二神 ---------- */
  var JIANCHU = ['建', '除', '满', '平', '定', '执', '破', '危', '成', '收', '开', '闭'];
  function jianchu(monthZhi, dayZhi) {
    var i = mod(dayZhi - monthZhi, 12);
    return { index: i, name: JIANCHU[i] };
  }

  /* ---------- 黄道黑道十二神 ---------- */
  var HUANGHEI = ['青龙', '明堂', '天刑', '朱雀', '金匮', '天德', '白虎', '玉堂', '天牢', '玄武', '司命', '勾陈'];
  var HUANGDAO_SET = { '青龙': 1, '明堂': 1, '金匮': 1, '天德': 1, '玉堂': 1, '司命': 1 };
  var QINGLONG_ZHI = [8, 10, 0, 2, 4, 6, 8, 10, 0, 2, 4, 6]; // 按 子..亥 月支
  function huanghei(monthZhi, dayZhi) {
    var start = QINGLONG_ZHI[monthZhi];
    var i = mod(dayZhi - start, 12);
    var name = HUANGHEI[i];
    return { index: i, name: name, isHuang: !!HUANGDAO_SET[name] };
  }

  /* ---------- 旬空 ---------- */
  function xunKong(dayIndex) {
    var xun = Math.floor(dayIndex / 10);
    var a = mod(10 - xun * 2, 12), b = mod(11 - xun * 2, 12);
    return [ZHI[a], ZHI[b]];
  }

  /* ---------- 冲煞 ---------- */
  var SHA_FANG = ['南', '东', '北', '西']; // 申子辰煞南, 巳酉丑煞东, 寅午戌煞北, 亥卯未煞西
  function chongSha(dayZhi) {
    var chong = mod(dayZhi + 6, 12);
    // 三合局分组: 申子辰(8,0,4)->煞南 ; 巳酉丑(5,9,1)->煞东 ; 寅午戌(2,6,10)->煞北 ; 亥卯未(11,3,7)->煞西
    var sha = [8, 0, 4].indexOf(dayZhi) >= 0 ? '南'
      : [5, 9, 1].indexOf(dayZhi) >= 0 ? '东'
        : [2, 6, 10].indexOf(dayZhi) >= 0 ? '北' : '西';
    return { chongZhi: chong, chongAnimal: ZHI_ANIMAL[chong], sha: sha };
  }

  /* ---------- 年家方位煞（所理之方，非日辰） ----------
     依《择吉一本通》第三章「年支凶煞」：
     岁破＝太岁所冲之辰；灾煞＝三合五行胎位；岁煞＝三合五行养位；
     丧门＝太岁前二辰；吊客＝太岁后二辰。
     书中明言此数者「所理之方不可立向、营造」，故只用于坐山，不作日辰。 */
  var YEAR_FANG = {
    '岁破': [6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4, 5],
    '灾煞': [6, 3, 0, 9, 6, 3, 0, 9, 6, 3, 0, 9],
    '岁煞': [7, 4, 1, 10, 7, 4, 1, 10, 7, 4, 1, 10],
    '丧门': [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1],
    '吊客': [10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
  };
  var YEAR_FANG_NOTE = {
    '岁破': '太岁所冲之方，不可坐山、营造',
    '灾煞': '年三煞之一，三合五行胎位，忌立向、营造',
    '岁煞': '年三煞之一，三合五行养位，忌穿凿、修营、移徙',
    '丧门': '岁之凶煞，主死丧哭泣，所理之方不可营造',
    '吊客': '岁之凶煞，主疾病哭泣，所理之方不可兴造',
    '伏兵': '年支方位凶煞（天干山），主兵革暗算、刑伤',
    '大祸': '年支方位凶煞（天干山），主重灾横祸、兵伤'
  };
  /* 年支天干方位煞（书 p.104，索引 = 年支 子..亥；仅用于二十四山之天干山） */
  var YEAR_FANG_GAN = {
    '伏兵': ['丙', '甲', '壬', '庚', '丙', '甲', '壬', '庚', '丙', '甲', '壬', '庚'],
    '大祸': ['丁', '乙', '癸', '辛', '丁', '乙', '癸', '辛', '丁', '乙', '癸', '辛']
  };

  /* ---------- 五行旺衰（按月令） ---------- */
  // 旺: 当令者; 相: 生我者; 休: 我生者; 囚: 克我者; 死: 我克者（注：代码以月令 s 为主体，WX_SHENG[s]===wx 即我生者为相，合原书 p.100）
  var WX_SHENG = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  var WX_KE = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };
  function wxState(monthZhi, wx) {
    var seasonWx = { 2: '木', 3: '木', 4: '土', 5: '火', 6: '火', 7: '土', 8: '金', 9: '金', 10: '土', 11: '水', 0: '水', 1: '土' };
    var s = seasonWx[monthZhi];
    if (wx === s) return '旺';
    if (WX_SHENG[s] === wx) return '相';
    if (WX_SHENG[wx] === s) return '休';
    if (WX_KE[wx] === s) return '囚';
    return '死';
  }

  /* ---------- 日课总装 ---------- */
  function dayInfo(date) {
    var y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
    var j = jdn(y, m, d);
    var dgz = dayGanZhi(j);
    var ygz = yearGanZhi(y, j);
    var mzhi = monthZhiOf(j, y);
    var mgz = monthGanZhi(ygz.gan, mzhi);
    var lc = toLunar(j);
    var jc = jianchu(mzhi, dgz.zhi);
    var hh = huanghei(mzhi, dgz.zhi);
    var xk = xunKong(dgz.index);
    var cs = chongSha(dgz.zhi);

    // 当日所属节气区间（二十四气）与十二节
    var list = jieList(y), cur = list[0], next = list[1];
    for (var i = 0; i < list.length; i++) {
      if (j >= list[i].jdn) { cur = list[i]; next = list[i + 1] || list[i]; }
    }
    var tl = termList(y), st = tl[0], nst = tl[1];
    for (var k = 0; k < tl.length; k++) {
      if (j >= tl[k].jdn) { st = tl[k]; nst = tl[k + 1] || tl[k]; }
    }

    return {
      y: y, m: m, d: d, jdn: j,
      weekday: date.getDay(),
      lunar: lc,
      gz: { year: ygz, month: mgz, day: dgz },
      monthZhi: mzhi,
      jianchu: jc,
      huanghei: hh,
      xunkong: xk,
      chong: cs,
      term: cur,
      nextTerm: next,
      solarTerm: st,
      nextSolarTerm: nst,
      dayWx: GAN_WUXING[dgz.gan],
      dayState: wxState(mzhi, GAN_WUXING[dgz.gan])
    };
  }

  global.ZeCalendar = {
    GAN: GAN, ZHI: ZHI, ZHI_ANIMAL: ZHI_ANIMAL,
    GAN_WUXING: GAN_WUXING, ZHI_WUXING: ZHI_WUXING,
    YEAR_FANG: YEAR_FANG, YEAR_FANG_GAN: YEAR_FANG_GAN, YEAR_FANG_NOTE: YEAR_FANG_NOTE,
    TERM_NAMES: TERM_NAMES, JIANCHU: JIANCHU, HUANGHEI: HUANGHEI,
    jdn: jdn, fromJDN: fromJDN, toLunar: toLunar, fromLunar: fromLunar,
    leapMonth: leapMonth, monthDays: monthDays, leapDays: leapDays,
    termsOfYear: termsOfYear, dayGanZhi: dayGanZhi,
    yearGanZhi: yearGanZhi, monthGanZhi: monthGanZhi, hourGanZhi: hourGanZhi,
    jianchu: jianchu, huanghei: huanghei, xunKong: xunKong, chongSha: chongSha,
    wxState: wxState, dayInfo: dayInfo, mod: mod, lunarDayName: lunarDayName
  };
})(typeof window !== 'undefined' ? window : globalThis);
