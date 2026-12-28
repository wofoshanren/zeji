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
  /* 农历数据仅 1900–2100 年；越界或非整数一律返回 0/null，不编造结果 */
  function isInt(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n; }
  function validLunarYear(y) { return isInt(y) && y >= 1900 && y <= 2100; }
  function leapMonth(y) { return validLunarYear(y) ? (lunarInfo[y - 1900] & 0xf) : 0; }
  function leapDays(y) { return leapMonth(y) ? ((lunarInfo[y - 1900] & 0x10000) ? 30 : 29) : 0; }
  function monthDays(y, m) {
    if (!validLunarYear(y) || !isInt(m) || m < 1 || m > 12) return 0;
    return (lunarInfo[y - 1900] & (0x10000 >> m)) ? 30 : 29;
  }
  function lYearDays(y) {
    if (!validLunarYear(y)) return 0;
    var i, sum = 348;
    for (i = 0x8000; i > 0x8; i >>= 1) sum += (lunarInfo[y - 1900] & i) ? 1 : 0;
    return sum + leapDays(y);
  }

  var LUNAR_BASE = jdn(1900, 1, 31); // 1900 年正月初一
  var LUNAR_MAX = jdn(2100, 12, 31); // 本站历法上限，逾此农历返回 null

  var MONTH_CN = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
  var DAY_CN_TEN = ['初', '十', '廿', '三'];
  var DAY_CN_NUM = ['十', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

  function lunarDayName(d) {
    if (!isInt(d) || d < 1 || d > 30) return '';
    if (d === 10) return '初十';
    if (d === 20) return '二十';
    if (d === 30) return '三十';
    return DAY_CN_TEN[Math.floor(d / 10)] + DAY_CN_NUM[d % 10];
  }

  /* 农历 → 儒略日（供主命以农历生日录入时换算） */
  function fromLunar(y, m, d, isLeap) {
    if (!validLunarYear(y) || !isInt(m) || !isInt(d) || m < 1 || m > 12) return null;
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
    if (!isInt(j) || j < LUNAR_BASE || j > LUNAR_MAX) return null;
    var offset = j - LUNAR_BASE;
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

  /* ---------- 太阳视黄经（高精度，v10） ----------
     地球日心黄经用 VSOP87 截断级数（Meeus《Astronomical Algorithms》
     附录 III，A 单位 1e-8 rad，tau 为儒略千年），加章动（黄经章动
     Meeus 简化式）与光行差（-20.4898"/R）得太阳视黄经；交节时刻以
     TT 求解、经 ΔT（Espenak 多项式）换算 UT 再转北京时间。
     实测对紫金山公布值：2026 立春 04:02、惊蛰 21:59、清明 02:40、
     立夏 19:49、冬至 04:50 逐分吻合，1950 谷雨 4-20 23:59（旧算法
     错判 4-21）；1980 立春 00:10（公布 00:09，差 1 分）。 */
  var VSOP_L = [
    [[175347046,0,0],[3341656,4.6692568,6283.07585],[34894,4.6261,12566.1517],[3497,2.7441,5753.3849],[3418,2.8289,3.5231],[3136,3.6277,77713.7715],[2676,4.4181,7860.4194],[2343,6.1352,3930.2097],[1320,0.7425,11506.7698],[1273,2.0371,529.691],[1199,1.1096,1577.3435],[990,5.233,5884.927],[902,2.045,26.298],[857,3.508,398.149],[780,1.179,5223.694],[753,2.533,5507.553],[505,4.583,18849.228],[492,4.205,775.523],[357,2.92,0.067],[317,5.849,11790.629],[284,1.899,796.298],[271,0.315,10977.079],[243,0.345,5486.778],[206,4.806,2544.314],[205,1.869,5573.143],[202,2.458,6069.777],[156,0.833,213.299],[132,3.411,2942.463],[126,1.083,20.775],[115,0.645,0.98],[103,0.636,4694.003],[102,0.976,15720.839],[102,4.267,7.114],[99,6.21,2146.17],[98,0.68,155.42],[86,5.98,161000.69],[85,1.3,6275.96],[85,3.67,71430.7],[80,1.81,17260.15],[79,3.04,12036.46],[75,1.76,5088.63],[74,3.5,3154.69],[74,4.68,801.82],[72,0.18,9437.76],[68,1.82,7084.9],[67,2.78,6286.6],[67,4.39,14143.5],[66,3.47,6279.55],[64,0.4,12139.55],[64,2.65,1748.02],[63,6.67,5856.48],[63,1.25,1194.45],[63,2.83,4690.48],[62,3.26,553.57],[61,1.15,6283.08]],
    [[628331966747,0,0],[206059,2.678235,6283.07585],[4303,2.6351,12566.1517],[425,1.59,3.523],[119,5.796,26.298],[109,2.966,1577.344],[93,2.59,18849.23],[72,1.14,529.69],[68,1.87,398.15],[67,4.41,5507.55],[59,2.89,5223.69],[56,2.17,155.42],[45,0.4,796.3],[36,0.47,775.52],[29,2.65,7.11],[21,5.34,0.98],[19,1.85,5486.78],[19,4.97,213.3],[17,2.99,6275.96],[16,0.03,2544.31],[16,1.43,2146.17],[15,1.21,10977.08],[12,2.83,1748.02],[12,3.26,5088.63],[12,5.27,1194.45],[12,2.08,4694],[11,0.77,553.57],[10,1.3,6286.6],[10,4.24,1349.87],[9,2.7,242.73],[9,5.64,951.72],[8,5.3,2352.87],[6,2.65,9437.76],[6,4.67,4690.48]],
    [[52919,0,0],[8720,1.0721,6283.0758],[309,0.867,12566.152],[27,0.05,3.52],[16,5.19,26.3],[16,3.68,155.42],[10,0.76,18849.23],[9,2.06,77713.77],[7,0.83,775.52],[5,4.66,1577.34],[4,1.03,7.11],[4,3.44,5573.14],[3,5.14,796.3],[3,6.05,5507.55],[3,1.19,242.73],[3,6.12,529.69],[3,0.31,398.15],[3,2.28,553.57],[2,4.38,5223.69],[2,3.75,0.98]],
    [[289,5.844,6283.076],[35,0,0],[17,5.49,12566.15],[3,5.2,155.42],[1,4.72,3.52],[1,5.3,18849.23],[1,5.97,242.73]],
    [[114,3.142,0],[8,4.13,6283.08],[1,3.84,12566.15]],
    [[1,3.14,0]]
  ];
  function vsopSeries(tab, tau) {
    var s = 0;
    for (var i = 0; i < tab.length; i++) s += tab[i][0] * Math.cos(tab[i][1] + tab[i][2] * tau);
    return s;
  }
  /* 太阳视黄经（度），jdTT 为 TT 儒略日 */
  function sunLongitude(jdTT) {
    var tau = (jdTT - 2451545.0) / 365250;
    var L = (vsopSeries(VSOP_L[0], tau)
      + tau * (vsopSeries(VSOP_L[1], tau)
      + tau * (vsopSeries(VSOP_L[2], tau)
      + tau * (vsopSeries(VSOP_L[3], tau)
      + tau * (vsopSeries(VSOP_L[4], tau)
      + tau * vsopSeries(VSOP_L[5], tau)))))) / 1e8;   // 地球日心黄经 rad
    var lon = L * 180 / Math.PI + 180;                  // 太阳地心黄经（平分点）
    var T = (jdTT - 2451545.0) / 36525;
    var om = (125.04452 - 1934.136261 * T) * Math.PI / 180;
    var Ls = (280.4665 + 36000.7698 * T) * Math.PI / 180;
    var Lm = (218.3165 + 481267.8813 * T) * Math.PI / 180;
    var dpsi = (-17.20 * Math.sin(om) - 1.32 * Math.sin(2 * Ls)
      - 0.23 * Math.sin(2 * Lm) + 0.21 * Math.sin(2 * om)) / 3600;  // 章动
    var M = (357.52911 + 35999.05029 * T) * Math.PI / 180;
    var e = 0.016708634 - 0.000042037 * T;
    var nu = M + (1.914602 - 0.004817 * T) * Math.sin(M) * Math.PI / 180;
    var R = 1.000001018 * (1 - e * e) / (1 + e * Math.cos(nu));     // 日地距离 AU
    var aber = (-20.4898 / R) / 3600;                                // 光行差
    return mod(lon + dpsi + aber, 360);
  }

  /* ΔT = TT - UT（秒），Espenak & Meeus 多项式（NASA/GSFC） */
  function deltaT(year) {
    var t, u;
    if (year < 1900) { t = year - 1860; return 7.62 + 0.5737 * t - 0.251754 * t * t + 0.01680668 * t * t * t - 0.0004473624 * Math.pow(t, 4) + Math.pow(t, 5) / 233174; }
    if (year < 1920) { t = year - 1900; return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * t * t * t - 0.000197 * Math.pow(t, 4); }
    if (year < 1941) { t = year - 1920; return 21.20 + 0.84493 * t - 0.076100 * t * t + 0.0020936 * t * t * t; }
    if (year < 1961) { t = year - 1950; return 29.07 + 0.407 * t - t * t / 233 + t * t * t / 2547; }
    if (year < 1986) { t = year - 1975; return 45.45 + 1.067 * t - t * t / 260 - t * t * t / 718; }
    if (year < 2005) { t = year - 2000; return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t * t * t + 0.000651814 * Math.pow(t, 4) + 0.00002373599 * Math.pow(t, 5); }
    if (year < 2050) { t = year - 2000; return 62.92 + 0.32217 * t + 0.005589 * t * t; }
    u = (year - 1820) / 100;
    if (year < 2150) return -20 + 32 * u * u - 0.5628 * (2150 - year);
    return -20 + 32 * u * u;
  }

  /* 均时差（分钟，视太阳时 - 平太阳时），v14 改由太阳视黄经与平黄经
     之差计算（取代 Spencer 近似式，误差由近 1 分钟降至秒级）：
       EoT = 4 分钟/度 × (平太阳黄经 L0 - 太阳视赤经 α)
     其中 α 由视黄经 λ（VSOP87 sunLongitude，含章动光行差）经真黄赤
     交角 ε 投影到赤道：α = atan2(cos ε · sin λ, cos λ)。只取 L0 - λ
     会漏掉黄赤交角分量（振幅约 9.9 分钟），故须投影。
     L0、ε 用 Meeus 低精度式（精度远超所需）；取当日北京时间正午
     （04:00 UT）瞬时值。供 app 真太阳时：
     真太阳时 = 北京时间 + 经度修正 + equationOfTime。 */
  function equationOfTime(y, m, d) {
    var jdTT = jdn(y, m, d) - 1 / 3 + deltaT(y) / 86400;  // 北京正午
    var T = (jdTT - 2451545.0) / 36525;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;   // 平黄经
    var lam = sunLongitude(jdTT) * Math.PI / 180;                // 视黄经
    var om = (125.04452 - 1934.136261 * T) * Math.PI / 180;
    var Ls = (280.4665 + 36000.7698 * T) * Math.PI / 180;
    var Lm = (218.3165 + 481267.8813 * T) * Math.PI / 180;
    var eps = (23 + 26 / 60 + 21.448 / 3600
      - (46.8150 * T + 0.00059 * T * T - 0.001813 * T * T * T) / 3600
      + (9.20 * Math.cos(om) + 0.57 * Math.cos(2 * Ls)
        + 0.10 * Math.cos(2 * Lm) - 0.09 * Math.cos(2 * om)) / 3600)
      * Math.PI / 180;                                          // 真黄赤交角
    var alpha = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam))
      * 180 / Math.PI;                                           // 视赤经
    var diff = mod(L0 - alpha + 180, 360) - 180;
    return 4 * diff;
  }

  /* 中国大陆夏令时确切区间（1986-1991，v14）：起日凌晨 2 时（北京
     标准时）拨快至 3 时，止日凌晨 2 时（夏令时）拨回 1 时。日期依
     IANA tz database（Asia/Shanghai）核定；注意 1988 年起日为 4 月
     17 日，网传 4 月 10 日系误。区间内钟表时间比北京时间快 1 小时，
     排柱/真太阳时换算前须先减 1 小时。非实行年份返回 null。
     供 app/zhuming 判定出生钟点是否落在夏令时内。 */
  var DST_RANGES = {
    1986: [5, 4, 9, 14], 1987: [4, 12, 9, 13], 1988: [4, 17, 9, 11],
    1989: [4, 16, 9, 17], 1990: [4, 15, 9, 16], 1991: [4, 14, 9, 15]
  };
  function dstRange(year) {
    var r = DST_RANGES[year];
    if (!r) return null;
    function iso(m, d) {
      return year + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d;
    }
    return {
      year: year,
      startMonth: r[0], startDay: r[1], endMonth: r[2], endDay: r[3],
      start: iso(r[0], r[1]), end: iso(r[2], r[3]),
      startHour: 2, endHour: 2   // 起：标准时 2 时拨至 3 时；止：夏令时 2 时拨回 1 时
    };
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
    return (lo + hi) / 2;   // TT 儒略日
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

  /* 返回某公历年的 24 节气（立春 ~ 大寒），每项 {name, jdn, y, m, d,
     hour, minute, time:'HH:MM', jdTT, jdUT}；jdn/y/m/d 为北京时间
     交节日，hour/minute/time 为北京时间交节时刻（v10 起保留）。 */
  function termsOfYear(year) {
    if (termCache[year]) return termCache[year];
    var out = [];
    for (var k = 0; k < 24; k++) {
      var target = mod(315 + k * 15, 360);
      var gy = year, gm = TERM_GUESS[k][0], gd = TERM_GUESS[k][1];
      if (k >= 22) gy = year + 1;          // 小寒、大寒在本年立春之前，取下一年 1 月
      if (k < 2 && gm === 2) gy = year;
      var guess = jdn(gy, gm, gd);
      var jdTT = solveTerm(target, guess + 0.5);
      var jdUT = jdTT - deltaT(gy) / 86400;
      var bj = jdUT + 0.5 + 8 / 24;        // 北京时间
      var dayJDN = Math.floor(bj);
      var mins = Math.round((bj - dayJDN) * 1440);
      if (mins >= 1440) { mins -= 1440; dayJDN += 1; }
      var dt = fromJDN(dayJDN);
      var hh = Math.floor(mins / 60), mi = mins % 60;
      out.push({
        name: TERM_NAMES[k], jdn: dayJDN, y: dt.y, m: dt.m, d: dt.d,
        hour: hh, minute: mi,
        time: (hh < 10 ? '0' : '') + hh + ':' + (mi < 10 ? '0' : '') + mi,
        jdTT: jdTT, jdUT: jdUT
      });
    }
    termCache[year] = out;
    return out;
  }

  /* 单个节气交节时刻：idx 0=立春 … 23=大寒（小寒/大寒在 year+1 年 1 月）。
     返回 termsOfYear 同结构对象（含北京时间 y/m/d/hour/minute/time）。 */
  function termMoment(year, idx) {
    if (!isFinite(year) || idx < 0 || idx > 23) return null;
    return termsOfYear(year)[idx];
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
        list.push({ jdn: ts[k].jdn, zhi: mod(2 + k / 2, 12), name: ts[k].name, y: ts[k].y, m: ts[k].m, d: ts[k].d, hour: ts[k].hour, minute: ts[k].minute, time: ts[k].time, jdTT: ts[k].jdTT, jdUT: ts[k].jdUT });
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
  // 以月令五行 s 为准：旺=当令（wx===s）；相=令生之行（s 生 wx）；休=生令之行（wx 生 s）；囚=克令之行（wx 克 s）；死=令克之行（s 克 wx）。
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

  /* ---------- 日课总装 ----------
     无效 Date 返回 null；超出农历范围（1900-01-31 前、2100-12-31 后）时
     其余字段照常给出、lunar 为 null，调用方读 info.lunar 前须先判空。 */
  function dayInfo(date) {
    if (!date || typeof date.getTime !== 'function' || isNaN(date.getTime())) return null;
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
      todayTerm: st.jdn === j ? st : null,   // 当日交节则为该节气（含北京时间时刻），否则 null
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
    termsOfYear: termsOfYear, termMoment: termMoment, deltaT: deltaT,
    equationOfTime: equationOfTime, dstRange: dstRange,
    sunLongitude: sunLongitude, dayGanZhi: dayGanZhi,
    yearGanZhi: yearGanZhi, monthGanZhi: monthGanZhi, hourGanZhi: hourGanZhi,
    jianchu: jianchu, huanghei: huanghei, xunKong: xunKong, chongSha: chongSha,
    wxState: wxState, dayInfo: dayInfo, mod: mod, lunarDayName: lunarDayName
  };
})(typeof window !== 'undefined' ? window : globalThis);
