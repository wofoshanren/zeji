/* ============================================================
 * app.js — 界面逻辑
 * ============================================================ */
(function () {
  'use strict';
  var APP_VERSION = 'v15.3 · 2026-12-31'; /* 与 index.html 资源 ?v=153、页脚同步 */

  var C = window.ZeCalendar, S = window.ZeShensha, E = window.ZeEvents,
      Z = window.ZeZhuming, Q = window.ZeZuoshan;

  var WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  var CN_NUM = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

  function cnyear(y) {
    return String(y).split('').map(function (d) { return CN_NUM[+d]; }).join('');
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function escapeHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* 时辰只用 ZeZhuming.analyzeHours 一层判定（v15 合并旧双层显示）：
     分数、等级、按语同源，避免同一时辰一吉一平。 */
  var HOUR_RANGES = ['23-01', '01-03', '03-05', '05-07', '07-09', '09-11',
    '11-13', '13-15', '15-17', '17-19', '19-21', '21-23'];
  function analyzeHourLayer(info, zmList) {
    if (!Z || typeof Z.analyzeHours !== 'function') return [];
    var list = zmList || [], main = list[0] || {};
    var rows = Z.analyzeHours(info, list, {
      shan: state.zuoshan, long: state.lailong,
      mainGan: main.yearGan, mainZhi: main.yearZhi
    }) || [];
    return rows.map(function (x, i) {
      var score = x.score != null ? x.score : x['吉凶分'];
      return {
        zhi: x.zhi != null ? x.zhi : i,
        name: x.name || '',
        score: score,
        notes: x.notes || x['按语'] || [],
        range: HOUR_RANGES[x.zhi != null ? x.zhi : i] || ''
      };
    });
  }
  function hourLevel(score) {
    return score >= 70 ? '吉时' : score < 60 ? '宜避' : '平';
  }
  function hourClass(score) {
    return score >= 70 ? 'good best' : score < 60 ? 'bad' : 'mid';
  }

  /* 日期合法性回读校验：拒绝 2026-02-31 这类被 Date 静默滚动的日期 */
  var MIN_DATE = new Date(1900, 1, 1), MAX_DATE = new Date(2100, 10, 30);
  function parseDateStr(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || ''));
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    if (d.getFullYear() !== +m[1] || d.getMonth() !== +m[2] - 1 || d.getDate() !== +m[3]) return null;
    return d;
  }
  function clampDate(d) {
    if (d < MIN_DATE) return { date: new Date(MIN_DATE.getTime()), clamped: true };
    if (d > MAX_DATE) return { date: new Date(MAX_DATE.getTime()), clamped: true };
    return { date: d, clamped: false };
  }
  function showRangeNotice(msg) {
    state.rangeNotice = msg || '';
    var el = document.querySelector('#rangeNotice');
    if (el) { el.textContent = state.rangeNotice; el.hidden = !state.rangeNotice; }
  }

  /* 今日以北京时间为准（GB/T 33661），海外打开不差日 */
  function beijingToday() {
    try {
      var parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai',
        year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(parts);
      if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    } catch (e) { }
    var d = new Date(); d.setHours(0, 0, 0, 0); return d;
  }
  var today = beijingToday();

  var state = {
    view: 'pick',
    eventId: 'kaiye',
    eventCat: '事业',    // 当前展开的事由分组
    start: new Date(today.getTime()),
    days: 90,
    resultView: 'list',  // list / cal
    calY: today.getFullYear(),
    calM: today.getMonth() + 1,
    drawerIdx: -1,
    tsOn: false,         // 真太阳时校正
    region: '',          // 地区（见 REGION_TS）
    longitude: null,     // 东经度数（73–135），填了覆盖省级时差
    fenjinDeg: null,     // 罗盘度数（0–360），定分金与坐山
    lateZi: false,       // 晚子时换日（默认关：23时按当日日柱）
    drawerHour: -1,      // 抽屉点选时辰（-1 未选，四柱重算用）
    ymOpen: false,       // 年月概览面板展开否
    zsj: { shan: '', deg: 7 },   // 兼山：shan 为所兼之山，deg 为兼度
    favs: {},            // 候选日：{ eventId: ['YYYY-MM-DD', ...] }
    births: [],          // 当前事由类别的主命出生资料（按槽位）
    birthMap: null,      // 各类别分别留存
    onlyGood: false,
    lastResults: [],
    lastZmList: [],
    zuoshan: '',        // 当前坐山（二十四山之一），须扶山的事由才读
    zsScene: 'new',     // 用事情形：定择日性质
    zsTouched: false,   // 用户是否亲手改过用事情形；未改则随事由自动取默认
    zsForce: false,     // 民俗择日仍要参看坐山
    zsMap: null,        // 按阳宅 house / 阴宅 grave 分桶留存
    lastZs: null,       // 结果区与抽屉用的坐山基础信息
    graveMode: 'huaming', // 阴宅：huaming 百日内用卒年 / xianming 逾百日或迁坟用出生年
    marryMode: 'normal',  // 嫁娶：normal 常规迎娶 / naxu 纳婿招赘
    marryDate: '',        // 安床：已定嫁娶日（避冲）
    lailong: '',          // 来龙入首（二十四山，选填以推演补龙）
    lastLong: null,
    rangeNotice: '',      // 日期钳制/链接日期异常的可见提示
    todayDate: new Date(today.getTime()), // 今日黄历当前查看日
    scan: null,           // 跨年扫描结果 {eventId, rows, done, total}
    noSave: false,        // 不保存开关：开启后本次输入不写 localStorage
    noSaveSnapshot: null, // 开启不保存前的已存资料快照，关闭时恢复
    zmZodiac: {}          // 属相选年展开状态 {类别:槽位: 属相序号}，仅本次会话
  };

  var LS_KEY = 'zeshi.births.v2';
  var ZS_KEY = 'zeshi.zuoshan.v1';
  var FAV_KEY = 'zeshi.favs.v1';
  var TS_KEY = 'zeshi.tsolar.v1';
  var PROFILE_KEY = 'zeshi.profiles.v1'; /* v13 旧档案键，仅作迁移/清除用 */
  var HOUR_LABEL = ['子 23–01', '丑 01–03', '寅 03–05', '卯 05–07', '辰 07–09', '巳 09–11',
    '午 11–13', '未 13–15', '申 15–17', '酉 17–19', '戌 19–21', '亥 21–23'];

  /* 各地真太阳时时差（分钟，以北京时间加此数得当地真太阳时）
     依《择吉一本通》第 176 页「各地真太阳时时差表」逐条录入 */
  var REGION_TS = [
    ['北京市', -15], ['天津市', -10], ['上海市', 5], ['重庆市', -50], ['河北省', -13],
    ['山东省', -5], ['浙江省', 2], ['四川省', -60], ['河南省', -25], ['辽宁省', 10],
    ['江苏省', -5], ['安徽省', -12], ['吉林省', 25], ['福建省', -7], ['山西省', -30],
    ['湖北省', -25], ['广东省', -27], ['黑龙江省', 35], ['江西省', -15], ['内蒙古自治区', -33],
    ['湖南省', -32], ['新疆维吾尔自治区', -129], ['贵州省', -53], ['云南省', -75], ['西藏自治区', -115],
    ['广西壮族自治区', -46], ['甘肃省', -60], ['青海省', -75], ['宁夏回族自治区', -55], ['陕西省', -45],
    ['海南省', -50], ['台湾省', 6], ['香港特别行政区', -23], ['澳门特别行政区', -26]
  ];

  function tsActive() { return state.tsOn && (!!state.region || state.longitude != null); }
  function tsOffset() {
    if (!state.tsOn) return 0;
    if (state.longitude != null) return Math.round((state.longitude - 120) * 4);
    if (!state.region) return 0;
    for (var i = 0; i < REGION_TS.length; i++) {
      if (REGION_TS[i][0] === state.region) return REGION_TS[i][1];
    }
    return 0;
  }
  /* 均时差（分钟）：真太阳时 = 北京时间 + 省级经度修正 + 均时差（按出生日期）。
     calendar.js 导出 ZeCalendar.equationOfTime(y,m,d)；不存在时守卫为 0，不报错。 */
  function eotForDate(y, m, d) {
    if (!y || !m || !d || !C || typeof C.equationOfTime !== 'function') return 0;
    var v = C.equationOfTime(y, m, d);
    return (typeof v === 'number' && isFinite(v)) ? v : 0;
  }
  function eotOf(b) {
    var p = birthSolarDate(b);
    return p ? eotForDate(p.y, p.m, p.d) : 0;
  }
  function tsOffsetFor(b) { return tsOffset() + eotOf(b); }
  function tsBaseLabel() {
    return state.longitude != null ? '东经 ' + state.longitude + '°' : state.region;
  }
  /* 1986–1991 年中国实行夏令时，钟表快 1 小时：只提示，不自动扣。
     按 calendar.js 的逐年确切区间判定（农历生日先换公历），不再只看年份：
     起日 02:00 前为标准时、02:00–02:59 为拨快跳过的钟点；止日 01:00–01:59
     为拨回重叠的钟点、02:00 起恢复标准时。只填年份者无从判定，不提示。 */
  function dstWarn(b) {
    var sd = birthSolarDate(b);
    if (!sd || !C || typeof C.dstRange !== 'function') return '';
    var r = C.dstRange(sd.y);
    if (!r) return '';
    var md = sd.m * 100 + sd.d;
    var startMd = r.startMonth * 100 + r.startDay;
    var endMd = r.endMonth * 100 + r.endDay;
    if (md < startMd || md > endMd) return '';
    var clock = validClock(b.clock);
    var mins = clock ? minutesOf(clock) : null;
    if (md === startMd && mins != null) {
      if (mins < 120) return '';
      if (mins < 180) return sd.y + ' 年夏令时起日 02:00 拨快至 03:00，' + clock + ' 这个钟点当日不存在，请核对出生记录';
    }
    if (md === endMd && mins != null && mins >= 120) return '';
    var span = r.startMonth + ' 月 ' + r.startDay + ' 日 02:00 至 ' + r.endMonth + ' 月 ' + r.endDay + ' 日 02:00';
    if (md === endMd && mins != null && mins >= 60) {
      return sd.y + ' 年夏令时止日 01:00–01:59 出现两次（' + span + '），若为拨回前钟点快 1 小时，请核对后手动减 1 小时再填';
    }
    return '出生日期落在 ' + sd.y + ' 年夏令时内（' + span + '），钟点可能快 1 小时，请核对后手动减 1 小时再填';
  }
  function fmtHM(m) {
    m = Math.round(m);
    m = ((m % 1440) + 1440) % 1440;
    return pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  }
  function minutesOf(hhmm) {
    var p = String(hhmm).split(':');
    return (+p[0] || 0) * 60 + (+p[1] || 0);
  }
  function hourIdxOfMinutes(m) { return Math.floor((((m % 1440) + 1440 + 60) % 1440) / 120); }
  function validClock(v) {
    return (typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v)) ? v : '';
  }
  /* 旧数据只有时辰：按时辰中点约估（子00:00、丑02:00…亥22:00），不冒充准确钟点 */
  function clockMidpoint(hour) {
    return (hour != null && hour >= 0 && hour <= 11) ? fmtHM(hour * 120) : '';
  }
  /* 只取公历生日（不涉时辰），供均时差与 normalizeBirth 共用，避免互相递归 */
  function birthSolarDate(b) {
    if (!b || b.mode === 'year') return null;
    if (b.cal === 'lunar') {
      if (!b.ly || !b.lm || !b.ld) return null;
      var j = C.fromLunar(b.ly, b.lm, b.ld, !!b.lleap);
      if (j == null) return null;
      var o = C.fromJDN(j);
      return { y: o.y, m: o.m, d: o.d, fromLunar: true };
    }
    if (!b.y || !b.m || !b.d) return null;
    return { y: b.y, m: b.m, d: b.d, fromLunar: false };
  }
  /* 出生有效分钟：有具体钟点用钟点（开真太阳时则加经度修正+均时差）；
     只有旧时辰用中点；皆无返回 null。未开真太阳时，钟点直接定时辰。 */
  function effectiveBirthMinutes(b) {
    var clock = b ? validClock(b.clock) : '';
    if (clock) {
      var mins = minutesOf(clock);
      if (tsActive()) {
        var sd = birthSolarDate(b);
        mins += tsOffset() + (sd ? eotForDate(sd.y, sd.m, sd.d) : 0);
      }
      return mins;
    }
    if (b && b.hour != null && b.hour >= 0 && b.hour <= 11) return b.hour * 120;
    return null;
  }
  function derivedHour(b) {
    var mins = effectiveBirthMinutes(b);
    return mins == null ? -1 : hourIdxOfMinutes(mins);
  }
  /* 某时辰在“钟表时间”上的起止（已按地区时差反推） */
  function clockRangeOfHour(i) {
    var off = tsOffset();
    var s = ((i * 120 - 60 - off) % 1440 + 1440) % 1440;
    var e = (s + 119) % 1440;
    return fmtHM(s) + '–' + fmtHM(e);
  }

  function todayStr() {
    var d = beijingToday();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  // 主命资料按「事由类别」分开保存：work 事业祈福 / house 宅舍 / grave 阴宅 / marry 婚育
  // 各类的角色不同（事主、宅长主妇、化命祭主、男女双方），共用一份会把甲的生日当成乙的
  function blankMap() { return { work: [], house: [], grave: [], marry: [] }; }
  function cleanBirth(b) {
    if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
    function intIn(v, lo, hi) { return (typeof v === 'number' && isFinite(v) && Math.floor(v) === v && v >= lo && v <= hi) ? v : null; }
    var o = {
      mode: b.mode === 'year' ? 'year' : 'full',
      cal: b.cal === 'lunar' ? 'lunar' : 'solar',
      y: intIn(b.y, 1900, 2100), m: intIn(b.m, 1, 12), d: intIn(b.d, 1, 31),
      ly: intIn(b.ly, 1900, 2100), lm: intIn(b.lm, 1, 12), ld: intIn(b.ld, 1, 30),
      lleap: !!b.lleap, full: !!b.full, expanded: !!b.expanded,
      hour: intIn(b.hour, -1, 11),
      clock: (typeof b.clock === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(b.clock)) ? b.clock : ''
    };
    if (o.hour == null) o.hour = -1;
    return o;
  }
  function loadBirths() {
    var m = blankMap();
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        ['work', 'house', 'grave', 'marry'].forEach(function (k) {
          if (Array.isArray(o[k])) {
            m[k] = o[k].slice(0, 12).map(cleanBirth).filter(function (b) { return !!b; });
          }
        });
      }
    } catch (e) { }
    return m;
  }
  function saveBirths() {
    if (state.noSave) return; /* 不保存模式：只留内存，关页面即清 */
    try {
      state.birthMap[storageKind(currentKind())] = state.births;
      localStorage.setItem(LS_KEY, JSON.stringify(state.birthMap));
    } catch (e) { }
  }
  function currentKind() {
    var ev = E.BY_ID[state.eventId];
    return (ev.zm && ev.zm.kind) || 'work';
  }
  /* 安床（bed）与嫁娶（marry）共用同一份男女资料，落盘归入 marry 桶 */
  function storageKind(kind) { return kind === 'bed' ? 'marry' : kind; }
  function bindBirthsFor(kind) {
    var k = storageKind(kind);
    if (!state.birthMap[k]) state.birthMap[k] = [];
    state.births = state.birthMap[k];
  }
  function sexOfRole(role) {
    if (/女|妇|妻|妣/.test(role)) return 'F';
    return 'M';
  }

  /* ---------------- 坐山资料（扶山） ----------------
     坐山是宅（或坟）的属性，与主命不同，故另立一桶；
     阳宅与阴宅分存，避免把阳宅坐山带到安葬上。仅在换桶时重绑，
     同桶内切换事由保留用户已选的坐山与用事情形。 */
  function zsBucket() {
    return currentKind() === 'grave' ? 'grave' : 'house';
  }
  function defaultScene(ev) {
    if (ev.id === 'kaiye') return 'routine';
    if (ev.id === 'ruzai') return 'new';
    if (ev.id === 'qifu') return 'qifu';
    return 'build';
  }
  /* 取得当前情形；若与事由不符，回落到该事由的默认情形 */
  function sceneOf(ev) {
    if (!ev.scenes) return null;
    if (ev.scenes.indexOf(state.zsScene) < 0) state.zsScene = defaultScene(ev);
    return E.ZS_SCENE[state.zsScene] || null;
  }
  var NAT_LABEL = { feng: '风水择日', folk: '民俗择日', half: '半风水半民俗择日' };
  function natureOf(ev) {
    var sc = sceneOf(ev);
    if (sc && sc.nature) return sc.nature;
    return ev.nature || 'folk';
  }
  function zsNeed(ev) {
    if (!ev.zs) return false;
    if (state.zsForce) return true;
    return natureOf(ev) !== 'folk';
  }
  function loadZs() {
    var m = { house: {}, grave: {} };
    try {
      var raw = localStorage.getItem(ZS_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        ['house', 'grave'].forEach(function (k) {
          var v = o[k];
          if (!v || typeof v !== 'object' || Array.isArray(v)) return;
          m[k] = {
            shan: Q.SHAN24.indexOf(v.shan) >= 0 ? v.shan : '',
            jian: Q.SHAN24.indexOf(v.jian) >= 0 ? v.jian : '',
            lailong: Q.SHAN24.indexOf(v.lailong) >= 0 ? v.lailong : '',
            scene: (v.scene && E.ZS_SCENE[v.scene]) ? v.scene : null,
            deg: (typeof v.deg === 'number' && isFinite(v.deg)) ? Math.max(0, Math.min(15, Math.round(v.deg))) : 7,
            touched: !!v.touched, force: !!v.force,
            fj: (typeof v.fj === 'number' && isFinite(v.fj) && v.fj >= 0 && v.fj <= 360) ? v.fj : null
          };
        });
      }
    } catch (e) { }
    return m;
  }
  function saveZs() {
    if (state.noSave) return;
    try {
      state.zsMap[zsBucket()] = {
        shan: state.zuoshan, scene: state.zsScene, touched: state.zsTouched,
        jian: state.zsj.shan, deg: state.zsj.deg, force: state.zsForce, lailong: state.lailong, fj: state.fenjinDeg
      };
      localStorage.setItem(ZS_KEY, JSON.stringify(state.zsMap));
    } catch (e) { }
  }
  function bindZsFor(bucket) {
    var o = state.zsMap[bucket] || {};
    state.zuoshan = o.shan || '';
    state.lailong = o.lailong || '';
    state.zsTouched = !!o.touched;
    state.zsForce = !!o.force;
    state.zsj = { shan: o.jian || '', deg: o.deg == null ? 7 : o.deg };
    state.fenjinDeg = (o.fj == null ? null : o.fj);
    state.zsScene = state.zsTouched ? (o.scene || defaultScene(E.BY_ID[state.eventId]))
      : defaultScene(E.BY_ID[state.eventId]);
  }

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* ---------------- 候选日（收藏） ---------------- */
  function ymd(info) { return info.y + '-' + pad(info.m) + '-' + pad(info.d); }
  function loadFavs() {
    try {
      var o = JSON.parse(localStorage.getItem(FAV_KEY) || '{}');
      if (!o || typeof o !== 'object' || Array.isArray(o)) return {};
      var out = {};
      Object.keys(o).forEach(function (k) {
        if (!E.BY_ID[k] || !Array.isArray(o[k])) return;
        var seen = {};
        out[k] = o[k].filter(function (ds) {
          var d = parseDateStr(ds);
          if (!d || d < MIN_DATE || d > MAX_DATE || seen[ds]) return false;
          seen[ds] = 1; return true;
        }).sort().slice(0, 366);
      });
      return out;
    } catch (e) { return {}; }
  }
  function saveFavs() { try { localStorage.setItem(FAV_KEY, JSON.stringify(state.favs)); } catch (e) { } }
  function favList() { return state.favs[state.eventId] || []; }
  function isFav(dstr) { return favList().indexOf(dstr) >= 0; }
  function toggleFav(dstr) {
    var arr = state.favs[state.eventId] || (state.favs[state.eventId] = []);
    var i = arr.indexOf(dstr);
    if (i >= 0) arr.splice(i, 1); else { arr.push(dstr); arr.sort(); }
    saveFavs();
  }

  /* ---------------- 指令面板 ---------------- */
  function catOfEvent(id) {
    var cat = E.CATS[0].name;
    E.CATS.forEach(function (c) { if (c.ids.indexOf(id) >= 0) cat = c.name; });
    return cat;
  }

  function buildEvents() {
    state.eventCat = catOfEvent(state.eventId);
    var tabs = $('#egTabs');
    tabs.innerHTML = E.CATS.map(function (c) {
      return '<button type="button" data-cat="' + c.name + '"' + (c.name === state.eventCat ? ' class="on"' : '') + '>'
        + c.name + '</button>';
    }).join('');

    var host = $('#eventGroups');
    var html = '';
    E.CATS.forEach(function (cat) {
      html += '<div class="eg-group" data-cat="' + cat.name + '"' + (cat.name === state.eventCat ? '' : ' hidden') + '>'
        + '<div class="eg-items">';
      cat.ids.forEach(function (id) {
        var ev = E.BY_ID[id];
        html += '<button class="chip' + (id === state.eventId ? ' on' : '') + '" data-id="' + id + '" title="' + ev.desc + '"'
          + ' aria-pressed="' + (id === state.eventId ? 'true' : 'false') + '">'
          + '<span class="g">' + ev.glyph + '</span>' + ev.name + '</button>';
      });
      html += '</div></div>';
    });
    host.innerHTML = html;

    tabs.onclick = function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      state.eventCat = b.dataset.cat;
      $$('#egTabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
      $$('#eventGroups .eg-group').forEach(function (g) { g.hidden = g.dataset.cat !== state.eventCat; });
    };

    host.onclick = function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      var oldBucket = zsBucket();           // 换事由之前先记住旧桶
      state.eventId = b.dataset.id;
      $$('.chip').forEach(function (c) {
        c.classList.toggle('on', c === b);
        c.setAttribute('aria-pressed', c === b ? 'true' : 'false');
      });
      bindBirthsFor(currentKind());
      buildZmForm(E.BY_ID[state.eventId]);
      if (zsBucket() !== oldBucket) bindZsFor(zsBucket());
      buildZsForm(E.BY_ID[state.eventId]);
      calc();
    };
  }

  /* ---------------- 主命表单（相主） ---------------- */
  var LUNAR_MONTH = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];

  function lunarMonthOptions(ly, selM, selLeap) {
    var h = '<option value="">月</option>';
    var leap = ly ? C.leapMonth(ly) : 0;
    for (var m = 1; m <= 12; m++) {
      h += '<option value="' + m + ':0"' + (!selLeap && selM === m ? ' selected' : '') + '>' + LUNAR_MONTH[m - 1] + '月</option>';
      if (leap === m) {
        h += '<option value="' + m + ':1"' + (selLeap && selM === m ? ' selected' : '') + '>★闰' + LUNAR_MONTH[m - 1] + '月（闰月）</option>';
      }
    }
    return h;
  }

  function lunarDayOptions(ly, selM, selLeap, selD) {
    var dim = (ly && selM) ? (selLeap ? C.leapDays(ly) : C.monthDays(ly, selM)) : 30;
    var h = '<option value="">日</option>';
    for (var d = 1; d <= dim; d++) {
      h += '<option value="' + d + '"' + (d === selD ? ' selected' : '') + '>' + C.lunarDayName(d) + '</option>';
    }
    return h;
  }

  /* 把任意历法/模式的输入，统一成 buildPillars 需要的公历日期。
     具体钟点 p.clock 原样传 buildPillars（交节时刻以北京时间钟点分界）；
     时柱时支 p.hour 由钟点分钟导出（开真太阳时先换算），旧数据只有时辰
     则按中点约估并标 p.clockApprox。农历、公历同一口径。 */
  function normalizeBirth(b, role) {
    var p = {
      y: null, m: null, d: null, hour: -1, full: false,
      role: role || '', name: role || '', sex: sexOfRole(role || ''), mode: b ? (b.mode || 'full') : 'full'
    };
    if (!b) return p;
    var clock = validClock(b.clock);
    if (clock) p.clock = clock; /* 原始钟表时间（具体分钟），供交节时刻判定 */
    else if (b.hour != null && b.hour >= 0 && b.hour <= 11) {
      p.clockApprox = true;
      p.clockMidpoint = clockMidpoint(b.hour);
    }
    p.hour = derivedHour(b);
    p.lateZi = !!state.lateZi;
    if (p.mode === 'year') {
      if (b.y) p.y = b.y;
      return p;
    }
    var sd = birthSolarDate(b);
    if (!sd) return p;
    p.y = sd.y; p.m = sd.m; p.d = sd.d; p.full = true;
    if (sd.fromLunar) p.fromLunar = true;
    /* 晚子时换日：有效时间（开真太阳时为真太阳时）23:00–23:59 出生
       按次日日柱、时干随次日日干起；旧数据只选子时按中点00:00论，不换日。 */
    var eff = effectiveBirthMinutes(b);
    if (state.lateZi && clock && eff != null && eff >= 1380 && eff < 1440) {
      var nd = new Date(p.y, p.m - 1, p.d + 1);
      p.y = nd.getFullYear(); p.m = nd.getMonth() + 1; p.d = nd.getDate();
      p.hour = 0; p.lateZiShifted = true;
    }
    return p;
  }

  function zmBaseCount(ev) { return ev.zm ? ev.zm.n : 1; }
  function zmExtraAllowed(ev) { return !!(ev.zm && ev.zm.kind === 'house'); }
  function zmTotal(ev) {
    var base = zmBaseCount(ev);
    return zmExtraAllowed(ev) ? Math.max(base, state.births.length) : base;
  }

  var ZODIAC = ['鼠', '牛', '虎', '兔', '龙', '蛇', '马', '羊', '猴', '鸡', '狗', '猪'];
  function yearGzText(y) {
    if (!y) return '';
    var gz = C.yearGanZhi(y, C.jdn(y, 6, 1));
    return gz.name + '年·' + ZODIAC[gz.zhi];
  }
  function hasFullBirth(b) {
    if (!b) return false;
    if (b.cal === 'lunar') return !!(b.ly && b.lm && b.ld);
    return !!((b.y && b.m && b.d) || (b.hour != null && b.hour >= 0) || b.clock);
  }
  /* 默认只填年（简洁模式）；已有完整生日或用户展开过才显示完整表单 */
  function effectiveZmMode(b) {
    if (!b || b.mode === 'year') return 'year';
    return (hasFullBirth(b) || b.expanded) ? 'full' : 'year';
  }

  function buildZmForm(ev) {
    var host = $('#zmHost');
    var base = zmBaseCount(ev);
    var n = zmTotal(ev);
    var roles = (ev.zm && ev.zm.roles) ? ev.zm.roles.slice() : ['主命'];
    var html = '';

    // 阴宅：百日内（化命=卒年）vs 逾百日或迁坟启攒（仙命=出生年）（书 p90）
    if (ev.zm && ev.zm.kind === 'grave') {
      html += '<div class="zm-opt-box"><label for="graveModeSel">亡人太极点（书第90页）</label>'
        + '<select id="graveModeSel">'
        + '<option value="huaming"' + (state.graveMode === 'huaming' ? ' selected' : '') + '>百日内下葬：用化命（亡人去世年干支）</option>'
        + '<option value="xianming"' + (state.graveMode === 'xianming' ? ' selected' : '') + '>逾百日或迁坟启攒：用仙命（亡人出生年干支）</option>'
        + '</select></div>';
      roles[0] = state.graveMode === 'xianming' ? '仙命（亡人出生年）' : '化命（亡人卒年）';
    }
    // 嫁娶／订婚：常规（女命为主）vs 纳婿招赘（男命为主）（书 p41–42）
    if (ev.zm && ev.zm.kind === 'marry') {
      html += '<div class="zm-opt-box"><label for="marryModeSel">婚嫁主次（书第41–42页）</label>'
        + '<select id="marryModeSel">'
        + '<option value="normal"' + (state.marryMode === 'normal' ? ' selected' : '') + '>常规迎娶（以女方为主定利月）</option>'
        + '<option value="naxu"' + (state.marryMode === 'naxu' ? ' selected' : '') + '>纳婿招赘（以男方为主定利月）</option>'
        + '</select></div>';
    }
    // 安床：已定嫁娶日（书 p48：新床大忌冲嫁日）
    if (ev.id === 'anchuang') {
      html += '<div class="zm-opt-box"><label for="marryDateInp">已定嫁娶日（选填，自动避冲嫁日·书第48页）</label>'
        + '<input type="date" id="marryDateInp" value="' + escapeHtml(state.marryDate || '') + '"></div>';
    }

    for (var i = 0; i < n; i++) {
      var b = state.births[i] || {};
      var mode = effectiveZmMode(b);
      if (mode === 'year' && b.mode && b.mode !== 'year') b.mode = 'year';
      var cal = b.cal || 'solar';
      var isDeath = !!(ev.zm && ev.zm.death && ev.zm.death[i]) && !(ev.zm.kind === 'grave' && state.graveMode === 'xianming');
      var hint = (ev.zm && ev.zm.hints) ? ev.zm.hints[i] : '';
      if (ev.zm && ev.zm.kind === 'grave' && i === 0 && state.graveMode === 'xianming') hint = '填亡人出生年月日（仙命＝出生年干支）';
      var roleName = roles[i] || '家人';
      var isExtra = i >= base;
      html += '<div class="zm-card' + (isExtra ? ' zm-extra' : '') + '" data-slot="' + i + '" data-death="' + (isDeath ? 1 : 0) + '">'
        + '<div class="zm-head"><span class="zm-role">' + roleName + '</span>'
        + '<span class="zm-tag">' + (i === 0 ? '主' : isExtra ? '家人' : '次') + '</span>'
        + '<button type="button" class="zm-clear-one" data-slot="' + i + '" title="只清除这一位主命资料">清除</button>'
        + (isExtra ? '<button type="button" class="zm-del" data-slot="' + i + '" title="移除这一位">×</button>' : '')
        + '</div>'
        + (hint ? '<p class="zm-hint">' + hint + '</p>' : '');

      if (mode === 'year') {
        var zKey = storageKind(currentKind()) + ':' + i;
        var zSel = state.zmZodiac[zKey];
        html += '<div class="zm-lab">只填出生年（若立春约2月4日前出生，请选上一年）</div>'
          + '<div class="zm-year-row"><select class="zm-year" data-slot="' + i + '" aria-label="出生年"><option value="">出生年</option>';
        for (var y = new Date().getFullYear(); y >= 1900; y--) {
          html += '<option value="' + y + '"' + (b.y === y ? ' selected' : '') + '>' + y + ' 年</option>';
        }
        html += '</select><span class="zm-year-gz" data-gz="' + i + '">'
          + (b.y ? yearGzText(b.y) + '<small>立春前出生属上一年</small>' : '') + '</span></div>'
          + '<div class="zm-zodiac-row"><label class="zm-lab2" for="zmZodiac' + i + '">属相选年</label>'
          + '<select class="zm-zodiac" id="zmZodiac' + i + '" data-slot="' + i + '" aria-label="按属相选出生年">'
          + '<option value="">选属相</option>'
          + ZODIAC.map(function (z, zi) {
              return '<option value="' + zi + '"' + (zSel === zi ? ' selected' : '') + '>属' + z + '</option>';
            }).join('')
          + '</select></div>';
        if (zSel != null) {
          html += '<div class="zm-zodiac-years" data-zodiac-years="' + i + '">';
          for (var zy = 2035; zy >= 1936; zy--) {
            if (((zy - 4) % 12 + 12) % 12 !== zSel) continue;
            html += '<button type="button" class="zm-zodiac-year' + (b.y === zy ? ' on' : '')
              + '" data-slot="' + i + '" data-year="' + zy + '">' + zy + '年·' + yearGzText(zy).replace(/·.*$/, '') + '</button>';
          }
          html += '</div>';
        }
      } else {
        html += '<div class="zm-cal">'
          + '<button type="button" class="' + (cal === 'solar' ? 'on' : '') + '" data-cal="solar" data-slot="' + i + '">公历（新历）</button>'
          + '<button type="button" class="' + (cal === 'lunar' ? 'on' : '') + '" data-cal="lunar" data-slot="' + i + '">农历（阴历）</button>'
          + '</div>';

        if (cal === 'lunar') {
          html += '<div class="zm-lab">农历生日（含闰月）</div><div class="zm-lrow">'
            + '<select class="zm-ly" data-slot="' + i + '"><option value="">年</option>';
          for (var ly = new Date().getFullYear(); ly >= 1900; ly--) {
            html += '<option value="' + ly + '"' + (b.ly === ly ? ' selected' : '') + '>' + ly + ' 年</option>';
          }
          html += '</select>'
            + '<select class="zm-lm" data-slot="' + i + '">' + lunarMonthOptions(b.ly, b.lm, b.lleap) + '</select>'
            + '<select class="zm-ld" data-slot="' + i + '">' + lunarDayOptions(b.ly, b.lm, b.lleap, b.ld) + '</select>'
            + '</div>'
            + (b.lleap && b.lm ? '<p class="zm-leap-line"><span class="zm-leap-badge">闰' + LUNAR_MONTH[b.lm - 1] + '月</span> 已选闰月，请核对不是平月生日</p>' : '');
        } else {
          html += '<div class="zm-lab">公历生日（阳历／新历）</div>'
            + '<input type="date" class="zm-date" data-slot="' + i + '" min="1900-02-01" max="' + todayStr() + '"'
            + (b.y && b.m && b.d ? ' value="' + b.y + '-' + pad(b.m) + '-' + pad(b.d) + '"' : '') + '>';
        }

        /* 出生时间（公历、农历同）：可填具体钟点 HH:MM（如 23:28），
           也可只快捷选时辰；填钟点自动显示所属时辰，快捷选时辰则清钟点。 */
        var selHour = derivedHour(b);
        html += '<div class="zm-lab zm-timelab">出生时间<span>可填具体钟点，如 23:28；只知时辰可快捷选</span></div>'
          + '<div class="zm-timerow">'
          + '<input type="time" class="zm-clock" data-slot="' + i + '" value="' + escapeHtml(validClock(b.clock)) + '"'
          + ' aria-label="出生具体时间" title="填具体钟点，自动定时辰；开真太阳时则先换算再定时辰">'
          + '<select class="zm-hour" data-slot="' + i + '" aria-label="出生时辰快捷选择" title="只知时辰时快捷选；改选时辰将清除具体钟点">'
          + '<option value="-1"' + (selHour < 0 ? ' selected' : '') + '>时辰不详</option>';
        for (var h = 0; h < 12; h++) {
          html += '<option value="' + h + '"' + (selHour === h ? ' selected' : '') + '>' + HOUR_LABEL[h] + '</option>';
        }
        html += '</select></div>'
          + '<p class="zm-timehint"><span class="zm-ts" data-ts="' + i + '"></span></p>';
      }

      html += '<p class="zm-out" data-out="' + i + '"></p>'
        + '<button type="button" class="zm-mode" data-slot="' + i + '" data-mode="' + (mode === 'year' ? 'full' : 'year') + '">'
        + (mode === 'year' ? '填完整生日' : '只填出生年')
        + '</button></div>';
    }

    if (zmExtraAllowed(ev)) {
      html += '<button type="button" class="zm-add" id="zmAdd">＋ 添一位家人（同宅年命）</button>';
    }

    host.innerHTML = html;
    $('#zmHint').textContent = n === 1 ? '（一位）' : '（' + n + ' 位）';

    var note = $('#zmNote');
    if (ev.zm && ev.zm.why) {
      note.innerHTML = (ev.zm.need ? '<b class="must">须相主</b>　' : '<b class="opt">可参考</b>　') + ev.zm.why;
    } else {
      note.textContent = '';
    }

    bindZm();
    renderZmOut();
  }

  function bindZm() {
    $$('#zmHost .zm-date, #zmHost .zm-year, #zmHost .zm-hour, #zmHost .zm-clock, #zmHost .zm-ly, #zmHost .zm-lm, #zmHost .zm-ld').forEach(function (el) {
      el.addEventListener('change', function () {
        var i = +el.dataset.slot;
        var b = state.births[i] || {};
        if (el.classList.contains('zm-hour')) {
          b.hour = +el.value;
          b.clock = '';      // 快捷选时辰（含不详）即不再用具体钟点，按时辰中点约估
        } else if (el.classList.contains('zm-clock')) {
          b.clock = validClock(el.value);
          if (b.clock) b.hour = derivedHour(b); /* 未开真太阳时亦由钟点分钟直接定时辰 */
          /* 清空钟点则保留已定时辰，退回时辰中点约估 */
        } else if (el.classList.contains('zm-year')) {
          b.y = el.value ? +el.value : null;
          b.m = b.d = null; b.full = false; b.mode = 'year';
        } else if (el.classList.contains('zm-ly')) {
          b.ly = el.value ? +el.value : null;
          b.lm = b.ld = null; b.lleap = false;
          // 年份变了，重建月/日选项（闰月不同）
          state.births[i] = b; saveBirths(); buildZmForm(E.BY_ID[state.eventId]); calc(); return;
        } else if (el.classList.contains('zm-lm')) {
          var mv = el.value.split(':');
          b.lm = mv[0] ? +mv[0] : null; b.lleap = mv[1] === '1'; b.ld = null;
          state.births[i] = b; saveBirths(); buildZmForm(E.BY_ID[state.eventId]); calc(); return;
        } else if (el.classList.contains('zm-ld')) {
          b.ld = el.value ? +el.value : null;
        } else {
          var v = el.value;
          if (!v) { b.y = b.m = b.d = null; b.full = false; }
          else { var q = v.split('-'); b.y = +q[0]; b.m = +q[1]; b.d = +q[2]; b.full = true; }
        }
        if (b.hour == null) b.hour = -1;
        if (validClock(b.clock)) b.hour = derivedHour(b);
        if (!b.cal) b.cal = 'solar';
        state.births[i] = b;
        saveBirths();
        renderZmOut();
        calc();
      });
    });

    /* 历法切换：自动换算，已填的日期不会丢 */
    $$('#zmHost .zm-cal button').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = +el.dataset.slot, target = el.dataset.cal;
        var b = state.births[i] || {};
        if ((b.cal || 'solar') === target) return;
        var p = normalizeBirth(b, '');
        if (target === 'lunar') {
          if (p.y) {
            var L = C.toLunar(C.jdn(p.y, p.m, p.d));
            if (L) { b.ly = L.year; b.lm = L.month; b.ld = L.day; b.lleap = L.isLeap; }
          }
        } else {
          if (b.ly && b.lm && b.ld) {
            var j = C.fromLunar(b.ly, b.lm, b.ld, !!b.lleap);
            if (j != null) { var o = C.fromJDN(j); b.y = o.y; b.m = o.m; b.d = o.d; b.full = true; }
          }
        }
        b.cal = target; b.mode = 'full';
        if (b.hour == null) b.hour = -1;
        if (validClock(b.clock)) b.hour = derivedHour(b); /* 换历法不丢具体钟点 */
        state.births[i] = b;
        saveBirths();
        buildZmForm(E.BY_ID[state.eventId]);
        calc();
      });
    });

    $$('#zmHost .zm-mode').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = +el.dataset.slot;
        var b = state.births[i] || {};
        b.mode = el.dataset.mode;
        b.expanded = b.mode === 'full';
        if (b.mode === 'year' && !b.y && b.ly) b.y = b.ly; /* 收起不删完整生日，再展开可恢复 */
        if (!b.cal) b.cal = 'solar';
        b.hour = b.hour == null ? -1 : b.hour;
        state.births[i] = b;
        saveBirths();
        buildZmForm(E.BY_ID[state.eventId]);
        calc();
      });
    });

    /* 增删家人（入宅「与所有家人的年命相冲刑」） */
    var ev = E.BY_ID[state.eventId];
    $$('#zmHost .zm-del').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.stopPropagation();
        var i = +el.dataset.slot;
        if (i < zmBaseCount(ev)) return;
        state.births.splice(i, 1);
        saveBirths();
        buildZmForm(ev);
        calc();
      });
    });
    /* 属相选年：选属相列年份，点年份填入出生年 */
    $$('#zmHost .zm-zodiac').forEach(function (el) {
      el.addEventListener('change', function () {
        var i = +el.dataset.slot;
        var k = storageKind(currentKind()) + ':' + i;
        if (el.value === '') delete state.zmZodiac[k];
        else state.zmZodiac[k] = +el.value;
        buildZmForm(E.BY_ID[state.eventId]);
      });
    });
    $$('#zmHost .zm-zodiac-year').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = +el.dataset.slot;
        var b = state.births[i] || {};
        b.y = +el.dataset.year; b.m = b.d = null; b.full = false;
        b.mode = 'year'; b.expanded = false;
        if (!b.cal) b.cal = 'solar';
        if (b.hour == null) b.hour = -1;
        state.births[i] = b;
        saveBirths();
        buildZmForm(E.BY_ID[state.eventId]);
        calc();
      });
    });

    /* 单人清除：只清这一位，不动其他主命与坐山收藏 */
    $$('#zmHost .zm-clear-one').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = +el.dataset.slot;
        state.births[i] = {};
        delete state.zmZodiac[storageKind(currentKind()) + ':' + i];
        saveBirths();
        buildZmForm(E.BY_ID[state.eventId]);
        calc();
      });
    });
    var gmSel = $('#graveModeSel');
    if (gmSel) {
      gmSel.addEventListener('change', function () {
        state.graveMode = gmSel.value;
        buildZmForm(ev); calc();
      });
    }
    var mmSel = $('#marryModeSel');
    if (mmSel) {
      mmSel.addEventListener('change', function () {
        state.marryMode = mmSel.value;
        calc();
      });
    }
    var mdInp = $('#marryDateInp');
    if (mdInp) {
      mdInp.addEventListener('change', function () {
        state.marryDate = mdInp.value || '';
        calc();
      });
    }
    var add = $('#zmAdd');
    if (add) {
      add.addEventListener('click', function () {
        var base = zmBaseCount(ev);
        while (state.births.length < base) state.births.push({});
        state.births.push({});
        saveBirths();
        buildZmForm(ev);
        calc();
      });
    }
  }

  function renderZmOut() {
    $$('#zmHost .zm-out').forEach(function (el) {
      var i = +el.dataset.out;
      var b = state.births[i];
      var role = el.closest('.zm-card').querySelector('.zm-role').textContent;
      var p = normalizeBirth(b, role);
      var gzEl = el.closest('.zm-card').querySelector('.zm-year-gz');
      if (gzEl) {
        var gy = b && b.mode === 'year' ? b.y : null;
        gzEl.innerHTML = gy ? yearGzText(gy) + '<small>立春前出生属上一年</small>' : '';
      }
      if (!p.y) { el.innerHTML = '<span class="mut">未填</span>'; return; }
      var q = Z.buildPillars(p);
      if (!q) { el.innerHTML = '<span class="mut">日期无效，请检查闰月与日数</span>'; return; }
      var isDeath = el.closest('.zm-card').dataset.death === '1';
      var dateLine = '';
      if (q.full) {
        var ds = p.y + '-' + pad(p.m) + '-' + pad(p.d);
        var L = C.toLunar(C.jdn(p.y, p.m, p.d));
        var ls = L ? (L.isLeap
          ? '<span class="zm-leap-badge">闰' + LUNAR_MONTH[L.month - 1] + '月</span>' + C.lunarDayName(L.day)
          : LUNAR_MONTH[L.month - 1] + '月' + C.lunarDayName(L.day)) : '';
        dateLine = '<span class="mut">公历 ' + ds + '　农历 ' + ls + '</span>';
        var dw2 = dstWarn(b);
        if (dw2 && !isDeath) dateLine += '<br><span class="mut">⚠ ' + dw2 + '</span>';
      }
      el.innerHTML = '<b>' + q.pillarText + '</b><br>'
        + q.nayin + (isDeath ? '　卒年' : '　属' + q.animal)
        + (q.full ? (p.hour >= 0 ? '' : '　<span class="mut">时辰不详</span>') : '　<span class="mut">年命</span>')
        + (dateLine ? '<br>' + dateLine : '');
    });

    /* 出生时间提示：具体钟点自动显示所属时辰；旧时辰显示中点约估。
       同时把快捷时辰下拉与钟点框同步到当前口径（真太阳时切换后亦然）。 */
    $$('#zmHost .zm-ts').forEach(function (el) {
      var i = +el.dataset.ts, b = state.births[i] || {};
      var card = el.closest('.zm-card');
      var hourSel = card ? card.querySelector('.zm-hour') : null;
      var clockInp = card ? card.querySelector('.zm-clock') : null;
      var clock = validClock(b.clock);
      var hz = derivedHour(b);
      if (hourSel) hourSel.value = String(hz);
      if (clockInp && document.activeElement !== clockInp) clockInp.value = clock;
      var dw = dstWarn(b);
      var txt = '', mut = false;
      if (clock) {
        if (tsActive()) {
          var eot = eotOf(b);
          var trueM = minutesOf(clock) + tsOffset() + eot;
          txt = clock + ' 真太阳 ' + fmtHM(trueM) + '（含均时差 ' + (eot >= 0 ? '+' : '') + Math.round(eot) + ' 分）→ '
            + C.ZHI[hz] + '时（' + HOUR_RANGES[hz] + '）';
        } else {
          txt = clock + ' 属' + C.ZHI[hz] + '时（' + HOUR_RANGES[hz] + '）';
        }
        var eff = effectiveBirthMinutes(b);
        if (eff != null && eff >= 1380 && eff < 1440) {
          txt += state.lateZi ? '；晚子时换日已开，按次日日柱排' : '；晚子时未换日，按当日日柱排';
        }
      } else if (hz >= 0) {
        txt = '已选' + C.ZHI[hz] + '时（' + HOUR_RANGES[hz] + '），按中点 ' + clockMidpoint(hz) + ' 约估；可填具体钟点';
        mut = true;
      } else {
        txt = '时辰不详，可填具体钟点或快捷选时辰';
        mut = true;
      }
      el.textContent = txt + (dw ? '；⚠ ' + dw : '');
      el.className = 'zm-ts' + (mut ? ' mut' : '');
    });
  }

  /* 把已存具体钟点重算为时辰（真太阳时开关/地区/经度变化后调用；
     关真太阳时则回到钟点本身定时辰） */
  function applyAllClocks(persist) {
    state.births.forEach(function (b) {
      if (b && validClock(b.clock)) b.hour = derivedHour(b);
    });
    if (persist !== false) saveBirths();
  }

  function saveTs() {
    if (state.noSave) return;
    try { localStorage.setItem(TS_KEY, JSON.stringify({ on: state.tsOn, region: state.region, lon: state.longitude, lateZi: !!state.lateZi })); } catch (e) { }
  }
  function validRegion(r) {
    return REGION_TS.some(function (x) { return x[0] === r; });
  }
  function loadTs() {
    try {
      var o = JSON.parse(localStorage.getItem(TS_KEY) || '{}');
      state.region = validRegion(o.region) ? o.region : '';
      state.longitude = (typeof o.lon === 'number' && isFinite(o.lon) && o.lon >= 73 && o.lon <= 135)
        ? Math.round(o.lon * 10) / 10 : null;
      state.tsOn = !!o.on && (!!state.region || state.longitude != null);
      state.lateZi = !!o.lateZi;
    } catch (e) { }
  }

  /* 不保存开关：开启时快照已存资料，本次输入只留内存不写 localStorage；
     关闭时恢复快照（本次输入清除），关页面亦即清。收藏不在此列。 */
  function deepCopy(o) { return JSON.parse(JSON.stringify(o == null ? null : o)); }
  function setNoSave(on) {
    var tip = $('#noSaveTip');
    if (on && !state.noSave) {
      state.noSaveSnapshot = {
        birthMap: deepCopy(state.birthMap), zsMap: deepCopy(state.zsMap),
        tsOn: state.tsOn, region: state.region, longitude: state.longitude, lateZi: state.lateZi
      };
      state.noSave = true;
    } else if (!on && state.noSave) {
      var snap = state.noSaveSnapshot;
      state.noSave = false;
      state.noSaveSnapshot = null;
      if (snap) {
        state.birthMap = snap.birthMap || blankMap();
        bindBirthsFor(currentKind());
        state.zsMap = snap.zsMap || { house: {}, grave: {} };
        bindZsFor(zsBucket());
        state.tsOn = snap.tsOn; state.region = snap.region;
        state.longitude = snap.longitude; state.lateZi = snap.lateZi;
        $('#tsOn').checked = !!state.tsOn;
        $('#tsRegion').value = state.region || '';
        var lz = $('#lateZiOn'); if (lz) lz.checked = !!state.lateZi;
        syncLonControls();
        buildZmForm(E.BY_ID[state.eventId]);
        buildZsForm(E.BY_ID[state.eventId]);
        calc(); syncHash();
      }
    }
    if (tip) {
      tip.hidden = !state.noSave;
      tip.textContent = state.noSave
        ? '不保存已开启：本次主命、坐山与真太阳时输入只留本页内存，不写本机存储；关闭开关恢复开启前资料，关页面即清。'
        : '';
    }
    document.body.classList.toggle('no-save', !!state.noSave);
  }
  function initNoSave() {
    var el = $('#noSaveOn');
    if (!el) return;
    el.checked = !!state.noSave;
    el.addEventListener('change', function () { setNoSave(this.checked); });
  }

  function initTsControls() {
    var sel = $('#tsRegion');
    sel.innerHTML = '<option value="">地区（时差）</option>' + REGION_TS.map(function (r) {
      return '<option value="' + r[0] + '">' + r[0] + '（' + (r[1] > 0 ? '+' : '') + r[1] + '分）</option>';
    }).join('');
    sel.value = state.region || '';
    $('#tsOn').checked = !!state.tsOn;
    var lz = $('#lateZiOn');
    if (lz) {
      lz.checked = !!state.lateZi;
      lz.addEventListener('change', function () {
        state.lateZi = this.checked;
        saveTs(); buildZmForm(E.BY_ID[state.eventId]); calc();
      });
    }
    syncLonControls();

    function refreshTs() {
      saveTs(); applyAllClocks(); buildZmForm(E.BY_ID[state.eventId]); calc(); syncHash();
    }
    $('#tsOn').addEventListener('change', function () {
      state.tsOn = this.checked;
      if (state.tsOn && !state.region && state.longitude == null) { state.region = '北京市'; sel.value = '北京市'; }
      refreshTs();
    });
    sel.addEventListener('change', function () {
      state.region = this.value;
      state.tsOn = !!state.region || state.longitude != null;
      $('#tsOn').checked = state.tsOn;
      refreshTs();
    });

    /* 经度输入：填了则时差 = (经度-120)*4 + 均时差，覆盖省级值 */
    var lonRange = $('#tsLonRange'), lonNum = $('#tsLonNum'), lonClear = $('#tsLonClear');
    function setLon(v) {
      if (v == null || isNaN(v)) state.longitude = null;
      else state.longitude = Math.max(73, Math.min(135, Math.round(v * 10) / 10));
      if (state.longitude != null) { state.tsOn = true; $('#tsOn').checked = true; }
      syncLonControls();
      refreshTs();
    }
    if (lonRange) lonRange.addEventListener('input', function () { setLon(+lonRange.value); });
    if (lonNum) lonNum.addEventListener('change', function () {
      setLon(lonNum.value === '' ? null : +lonNum.value);
    });
    if (lonClear) lonClear.addEventListener('click', function () { setLon(null); });
  }

  function syncLonControls() {
    var r = $('#tsLonRange'), n = $('#tsLonNum'), tip = $('#tsLonTip');
    if (!r || !n) return;
    var has = state.longitude != null;
    r.value = has ? state.longitude : 120;
    n.value = has ? state.longitude : '';
    if (tip) {
      tip.textContent = has
        ? '经度时差 ' + (tsOffset() > 0 ? '+' : '') + tsOffset() + ' 分（另加均时差），覆盖省级值'
        : '填经度则按 (经度−120)×4 分精确换算，覆盖省级约值';
    }
  }

  /* ---------------- 坐山表单（扶山） ----------------
     书第9页把择日分为风水、民俗、半风水半民俗三大类。
     民俗类不必然用宅之坐向，故默认收起山盘，只留一句说明；
     风水／半风水类（及民俗类自行勾选「仍要参看坐山」者）才出二十四山。 */
  /* 分金判定（zuoshan.js 导出 fenjinOf，缺失时守卫提示） */
  function fenjinOfDeg(deg) {
    if (deg == null || !Q || typeof Q.fenjinOf !== 'function') return null;
    try { return Q.fenjinOf(deg) || null; } catch (e) { return null; }
  }
  function fenjinText() {
    if (state.fenjinDeg == null) return '<span class="mut">填度数自动定坐山与分金</span>';
    var f = fenjinOfDeg(state.fenjinDeg);
    if (!f) return '<span class="mut">' + state.fenjinDeg + '°（分金判定未就绪）</span>';
    var gz = f.gz || f.ganzhi || f.name || '';
    var ny = f.nayin || f.naYin || '';
    var wx = f.wx || f.wuxing || '';
    return '<b>' + state.fenjinDeg + '°</b>'
      + (f.shan ? '　坐' + escapeHtml(f.shan) + '山' : '')
      + (gz ? '　分金 ' + escapeHtml(gz) : '')
      + (ny ? '　' + escapeHtml(ny) : '')
      + (wx ? '　' + escapeHtml(wx) : '')
      + (f['气'] ? '　' + escapeHtml(f['气']) + '分金' + (f.usable ? '（可用）' : '（不可用）') : '');
  }

  function buildZsForm(ev) {
    var block = $('#zsBlock');
    var hasScene = !!(ev.scenes && ev.scenes.length);
    if (!ev.zs && !hasScene) {          // 婚育等纯民俗事项，无坐山一项
      block.style.display = 'none';
      return;
    }
    block.style.display = '';
    if (!state.zsTouched && ev.scenes) state.zsScene = defaultScene(ev);

    var sc = sceneOf(ev);
    var nature = natureOf(ev);
    var need = zsNeed(ev);
    var host = $('#zsHost'), note = $('#zsNote'), hint = $('#zsHint');
    var html = '';

    /* 用事情形：只有开业、入宅、祈福这类性质可变的事项才给选择 */
    if (hasScene) {
      html += '<div class="zs-lab">用事情形（定择日性质）</div><select class="zs-scene">';
      ev.scenes.forEach(function (k) {
        var o = E.ZS_SCENE[k];
        if (!o) return;
        html += '<option value="' + k + '"' + (state.zsScene === k ? ' selected' : '') + '>'
          + o.label + '（' + o.mode + '）</option>';
      });
      html += '</select>';
      html += '<p class="nat-line nat-' + nature + '"><b>' + NAT_LABEL[nature] + '</b>'
        + (sc && sc.why ? '：' + sc.why : '') + '</p>';
    }

    if (need) {
      html += '<div class="zs-lab">择宅之坐山（二十四山，点选其一）</div><div class="zs-grid">';
      Q.SHAN24.forEach(function (s) {
        var x = Q.xiangOf(s);
        html += '<button type="button" class="zs-shan' + (state.zuoshan === s ? ' on' : '') + '"'
          + ' data-shan="' + s + '" title="坐' + s + '向' + x + '　' + Q.WX_OF[s] + '">' + s + '</button>';
      });
      html += '</div>';

      /* 分金：罗盘度数定 120 分金，自动定坐山 */
      html += '<div class="zs-lab" style="margin-top:9px">分金（罗盘度数定坐山）</div>'
        + '<div class="zs-fenjin">'
        + '<input type="number" class="zs-fj-deg" min="0" max="360" step="0.5" inputmode="decimal"'
        + ' placeholder="0–360°" aria-label="罗盘度数" value="'
        + (state.fenjinDeg == null ? '' : state.fenjinDeg) + '">'
        + '<span class="zs-fj-out" role="status">' + fenjinText() + '</span>'
        + '</div>';

      /* 兼山：书云「不能犯冲坐山、冲兼山」 */
      if (state.zuoshan) {
        var si = Q.SHAN24.indexOf(state.zuoshan);
        var prev = Q.SHAN24[(si + 23) % 24], next = Q.SHAN24[(si + 1) % 24];
        if (state.zsj.shan !== prev && state.zsj.shan !== next) state.zsj.shan = '';
        html += '<div class="zs-lab" style="margin-top:9px">兼山（兼邻山）</div>'
          + '<div class="zs-jian">'
          + '<select class="zs-jian-sel">'
          + '<option value="">不兼</option>'
          + '<option value="' + prev + '"' + (state.zsj.shan === prev ? ' selected' : '') + '>兼' + prev + '</option>'
          + '<option value="' + next + '"' + (state.zsj.shan === next ? ' selected' : '') + '>兼' + next + '</option>'
          + '</select>'
          + '<span class="zs-degwrap">兼度 <input type="number" class="zs-deg" min="0" max="15" step="1" value="' + (state.zsj.deg || 7) + '">°</span>'
          + '</div>';
      }
      html += '<div class="zs-lab" style="margin-top:9px">来龙入首（选填，推演「补龙」·书第121–125页）</div>'
        + '<select class="zs-long-sel" id="zsLongSel"><option value="">未定／暂不推演补龙</option>'
        + Q.SHAN24.map(function (s2) {
            return '<option value="' + s2 + '"' + (state.lailong === s2 ? ' selected' : '') + '>' + s2 + '龙（' + Q.WX_OF[s2] + '）</option>';
          }).join('')
        + '</select>';
    } else {
      html += '<div class="zs-folk">本事项属<b>民俗择日</b>，以命主年命为主，不必然用宅之坐向。'
        + '<label class="zs-force"><input type="checkbox" id="zsForce"' + (state.zsForce ? ' checked' : '') + '>'
        + '仍要参看坐山</label></div>';
    }

    html += '<p class="zs-out" id="zsOut"></p>';

    host.innerHTML = html;
    hint.textContent = need ? '（须扶山）' : '（民俗，可不看坐山）';
    note.innerHTML = (need ? '<b class="must">须扶山</b>　' : '<b class="opt">民俗</b>　') + ev.zs.why
      + (need ? '<br><span>书云「但看山头并命位，五行生旺好推寻」：山头＝来龙入首及坐山，命位兼本山命与主命。兼山一并判冲，兼度只作记录。</span>' : '');

    bindZs();
    renderZsOut();
  }

  function bindZs() {
    $$('#zsHost .zs-shan').forEach(function (el) {
      el.addEventListener('click', function () {
        state.zuoshan = el.dataset.shan;
        state.zsj.shan = '';
        saveZs(); syncHash();
        buildZsForm(E.BY_ID[state.eventId]);
        calc();
      });
    });
    var sc = $('#zsHost .zs-scene');
    if (sc) {
      sc.addEventListener('change', function () {
        state.zsScene = sc.value;
        state.zsTouched = true;      // 亲手改过，此后不再被事由默认覆盖
        saveZs(); syncHash();
        buildZsForm(E.BY_ID[state.eventId]);   // 性质变了，山盘随之显隐
        calc();
      });
    }
    var force = $('#zsForce');
    if (force) {
      force.addEventListener('change', function () {
        state.zsForce = force.checked;
        saveZs(); syncHash();
        buildZsForm(E.BY_ID[state.eventId]);
        calc();
      });
    }
    var jian = $('#zsHost .zs-jian-sel');
    if (jian) {
      jian.addEventListener('change', function () {
        state.zsj.shan = jian.value;
        saveZs(); syncHash();
        renderZsOut();
        calc();
      });
    }
    var deg = $('#zsHost .zs-deg');
    if (deg) {
      deg.addEventListener('change', function () {
        var v = +deg.value;
        if (isNaN(v)) v = 7;
        state.zsj.deg = Math.max(0, Math.min(15, Math.round(v)));
        deg.value = state.zsj.deg;
        saveZs(); syncHash();
        renderZsOut();
      });
    }
    var fj = $('#zsHost .zs-fj-deg');
    if (fj) {
      fj.addEventListener('change', function () {
        var v = fj.value === '' ? null : +fj.value;
        state.fenjinDeg = (v == null || isNaN(v)) ? null
          : Math.max(0, Math.min(360, Math.round(v * 10) / 10));
        var f = fenjinOfDeg(state.fenjinDeg);
        if (f && f.shan && Q.SHAN24.indexOf(f.shan) >= 0 && f.shan !== state.zuoshan) {
          state.zuoshan = f.shan;
          state.zsj.shan = '';
        }
        saveZs(); syncHash();
        buildZsForm(E.BY_ID[state.eventId]);
        calc();
      });
    }
    var lgSel = $('#zsLongSel');
    if (lgSel) {
      lgSel.addEventListener('change', function () {
        state.lailong = lgSel.value || '';
        saveZs(); syncHash(); renderZsOut(); calc();
      });
    }
  }

  function renderZsOut() {
    var el = $('#zsOut');
    if (!el) return;
    if (!zsNeed(E.BY_ID[state.eventId])) {
      el.innerHTML = '<span class="mut">本事项属民俗择日，不以坐山论</span>';
      return;
    }
    if (!state.zuoshan) {
      el.innerHTML = '<span class="mut">尚未选坐山</span>';
      return;
    }
    var s = state.zuoshan, x = Q.xiangOf(s), g = Q.GONG_OF[s], wx = Q.WX_OF[s];
    var mu = Q.isMu(s);
    var ev = E.BY_ID[state.eventId];
    var need = zsNeed(ev);
    var nat = natureOf(ev);
    var jian = state.zsj.shan ? '　兼' + state.zsj.shan + ' ' + (state.zsj.deg || 0) + '°' : '';
    el.innerHTML = '<b>坐' + s + '向' + x + '</b>' + jian + '　山宫' + C.ZHI[g] + '　正五行' + wx
      + (mu ? '（四墓之山）' : '')
      + '<br><span class="mut">' + NAT_LABEL[nat] + '　·　忌冲山、冲兼山、克山、刑山，喜三合补山与贵人禄马化解</span>';
  }

  /* 取当前事由所需的主命四柱 */
  function currentZmList() {
    var ev = E.BY_ID[state.eventId];
    var base = zmBaseCount(ev);
    var n = zmExtraAllowed(ev) ? Math.max(base, state.births.length) : base;
    var roles = (ev.zm && ev.zm.roles) || ['主命'];
    var list = [];
    for (var i = 0; i < n; i++) {
      var p = normalizeBirth(state.births[i], roles[i] || '家人');
      if (!p.y) continue;
      var q = Z.buildPillars(p);
      if (q) list.push(q);
    }
    return list;
  }

  function fmtInput(d) {
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function endDateOf() {
    var e = new Date(state.start.getTime());
    e.setDate(e.getDate() + state.days - 1);
    return e;
  }

  function buildDate() {
    var inp = $('#startDate'), inpEnd = $('#endDate');
    inp.value = fmtInput(state.start);
    inpEnd.value = fmtInput(endDateOf());
    inp.min = inpEnd.min = '1900-02-01';
    inp.max = inpEnd.max = '2100-11-30';

    function markSeg() {
      $$('#rangeSeg button').forEach(function (x) {
        x.classList.toggle('on', +x.dataset.days === state.days);
      });
    }

    inp.addEventListener('change', function () {
      var d0 = parseDateStr(inp.value);
      if (!d0) {
        showRangeNotice('起始日期无效，已恢复为原日期。');
        inp.value = fmtInput(state.start);
        return;
      }
      var cl = clampDate(d0);
      state.start = cl.date;
      var msg = cl.clamped ? '起始日期超出 1900–2100 年可推演范围，已钳制到边界日期。' : '';
      var maxDays = Math.round((MAX_DATE - state.start) / 86400000) + 1;
      if (state.days > maxDays) {
        state.days = Math.max(1, maxDays);
        msg = '结束日期超出 2100 年可推演范围，已截取到边界日期。';
      }
      showRangeNotice(msg);
      inp.value = fmtInput(state.start);
      inpEnd.value = fmtInput(endDateOf());
      markSeg();
      calc();
    });

    inpEnd.addEventListener('change', function () {
      var e0 = parseDateStr(inpEnd.value);
      if (!e0) {
        showRangeNotice('结束日期无效，已恢复为原日期。');
        inpEnd.value = fmtInput(endDateOf());
        return;
      }
      var cl = clampDate(e0), e = cl.date;
      var diff = Math.round((e - state.start) / 86400000) + 1;
      var msg = cl.clamped ? '结束日期超出 1900–2100 年可推演范围，已钳制到边界日期。' : '';
      if (diff < 1) { diff = 1; msg = '结束日期早于起始日期，已按起始日 1 天计算。'; }
      if (diff > 366) { diff = 366; msg = '择日范围最长 366 天，已截取前 366 天。'; }
      state.days = diff;
      showRangeNotice(msg);
      inpEnd.value = fmtInput(endDateOf());
      markSeg();
      calc();
    });

    $('#rangeSeg').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      state.days = +b.dataset.days;
      var maxDays = Math.round((MAX_DATE - state.start) / 86400000) + 1;
      if (state.days > maxDays) {
        state.days = Math.max(1, maxDays);
        showRangeNotice('结束日期超出 2100 年可推演范围，已截取到边界日期。');
      } else {
        showRangeNotice('');
      }
      markSeg();
      inpEnd.value = fmtInput(endDateOf());
      calc();
    });

    $('#onlyGood').addEventListener('change', function () {
      state.onlyGood = this.checked;
      render();
    });
  }

  /* 分金入评分：fenjinJudge.adj 并入扶山分；孤虚空亡于风水类大扣、半风水中扣。
     分金为坐向常数（逐日同值），故整体平移扶山分，不改变逐日排序，只定可用与否。 */
  function applyFenjin(ev, zs, list) {
    if (!zs || state.fenjinDeg == null || !Q || typeof Q.fenjinJudge !== 'function') return zs;
    var mainWx = (list && list.length && list[0].nayin) ? list[0].nayin.slice(-1) : null;
    var j = null;
    try { j = Q.fenjinJudge(state.fenjinDeg, mainWx); } catch (e) { }
    if (!j || !j.fenjin) return zs;
    var nat = natureOf(ev);
    var extra = (!j.fenjin.usable && nat === 'feng') ? -12
      : (!j.fenjin.usable && nat === 'half') ? -6 : 0;
    var total = j.adj + extra;
    zs.adj = Math.max(-52, Math.min(30, zs.adj + total));
    zs.fenjin = { deg: state.fenjinDeg, ganzhi: j.fenjin.ganzhi, nayin: j.fenjin.nayin,
      qi: j.fenjin['气'], usable: j.fenjin.usable, adj: total, verdict: j.verdict };
    (j.hits || []).forEach(function (x) {
      zs.hits.push({ t: x.t, k: '分金·' + x.k, w: x.w, d: x.d });
    });
    if (extra) zs.hits.push({ t: 'bad', k: '分金·孤虚空亡大扣', w: -extra,
      d: '坐向压' + j.fenjin['气'] + '分金（' + j.fenjin.ganzhi + '），风水类不可用，宜移线至丙丁庚辛旺相分金，故大扣。' });
    if (!j.fenjin.usable && nat === 'feng') {
      zs.notes = (zs.notes || []).concat(['分金孤虚空亡，风水类大扣；宜移线度至旺相分金再用。']);
    }
    return zs;
  }

  /* 单日评分链（calc 与跨年扫描共用）；hourZhi 传入则补龙扶山相主按四柱重算 */
  function scoreOneDay(ev, list, kind, d, hourZhi) {
    var hzOpt = (hourZhi != null && hourZhi >= 0 && hourZhi <= 11) ? { hourZhi: hourZhi } : {};
    var info = C.dayInfo(d);
    var ss = S.evaluate(info);
    var zm = list.length ? Z.analyze(info, list, Object.assign({ kind: kind, shan: state.zuoshan, eventId: ev.id, marryMode: state.marryMode }, hzOpt)) : null;
    var zs = null;
    if (zsNeed(ev) && state.zuoshan) {
      var zscene = ev.scenes ? state.zsScene : (natureOf(ev) === 'half' ? 'move' : 'build');
      zs = Q.analyze(info, state.zuoshan, ss, Object.assign({ jian: state.zsj.shan, deg: state.zsj.deg, mainGan: list.length ? list[0].yearGan : null, mainZhi: list.length ? list[0].yearZhi : null }, hzOpt));
      if (zs) { zs.scene = zscene; zs.jian = state.zsj.shan; zs.deg = state.zsj.deg; applyFenjin(ev, zs, list); }
    }
    var longRes = (zsNeed(ev) && state.lailong && Q.analyzeLong) ? Q.analyzeLong(info, state.lailong, hzOpt) : null;
    var sc = E.scoreDay(ev, info, ss, zm, zs, { longRes: longRes, marryDate: state.marryDate, marryMode: state.marryMode });
    return { info: info, ss: ss, sc: sc, zm: zm, zs: zs, longRes: longRes };
  }

  /* ---------------- 计算 ---------------- */
  function calc() {
    var clStart = clampDate(state.start);
    if (clStart.clamped) {
      state.start = clStart.date;
      showRangeNotice('起始日期超出 1900–2100 年可推演范围，已钳制到边界日期。');
    }
    var maxDays = Math.round((MAX_DATE - state.start) / 86400000) + 1;
    if (state.days > Math.min(366, maxDays)) {
      state.days = Math.max(1, Math.min(366, maxDays));
      showRangeNotice('择日范围已截取到可推演边界（最长 366 天、不超过 2100 年）。');
    }
    if (state.days < 1) state.days = 1;
    var ev = E.BY_ID[state.eventId];
    var list = currentZmList();
    state.lastZmList = list;
    var kind = ev.zm ? ev.zm.kind : 'work';

    var out = [];
    var d = new Date(state.start.getTime());
    for (var i = 0; i < state.days; i++) {
      out.push(scoreOneDay(ev, list, kind, d));
      d = new Date(d.getTime());
      d.setDate(d.getDate() + 1);
    }
    state.lastResults = out;
    state.lastZs = out.length ? out[0].zs : null;
    state.lastLong = out.length ? out[0].longRes : null;
    renderCondSummary();
    if (out.length) {
      var f = out[0].info, l = out[out.length - 1].info;
      var ck = state.calY * 100 + state.calM;
      if (ck < f.y * 100 + f.m || ck > l.y * 100 + l.m) {
        state.calY = f.y; state.calM = f.m;
      }
    }
    render();
    syncHash();
  }

  /* ---------------- 渲染结果 ---------------- */
  function gradePill(g, label) {
    return '<span class="grade-pill gp' + g + '">' + label + '</span>';
  }

  function gmTags(sc, max) {
    var t = [];
    sc.reasons.slice(0, max || 4).forEach(function (r) {
      t.push('<span class="tag' + (r.t === 'bad' ? ' bad' : '') + '">' + r.k + '</span>');
    });
    return t.join('');
  }

  /* 逐日冲煞条：猴日 冲虎 煞南（生肖日 + 所冲生肖 + 煞方） */
  function chongShaHtml(info) {
    return '<span class="cs-day">' + C.ZHI_ANIMAL[info.gz.day.zhi] + '日</span>'
      + '<span class="cs-chong">冲' + info.chong.chongAnimal + '</span>'
      + '<span class="cs-sha">煞' + info.chong.sha + '</span>';
  }

  /* 一票否决之煞：列表直接露出，免得点开才知为何凶 */
  function vetoHtml(sc) {
    if (!sc.veto || !sc.veto.length) return '';
    var names = sc.veto.map(function (v) { return String(v).replace(/^扶山：/, ''); });
    var list = names.slice(0, 2).join('、');
    if (list.length > 18) list = list.slice(0, 17) + '…';
    return '<span class="veto-chip" title="一票否决：' + sc.veto.join('、') + '">犯' + list
      + (names.length > 2 ? '等' : '') + '</span>';
  }

  function termLine(info) {
    return '起课 ' + info.solarTerm.name + '后 · ' + C.ZHI[info.monthZhi] + '月建 · ' + info.gz.year.name + '年';
  }

  /* 交节当日标注：日课整日按交节后月建论，交节前用事属上一节气，须明示 */
  function termDayNote(info) {
    var tt = info && info.todayTerm;
    if (!tt) return '';
    return '今日 ' + (tt.time || '') + ' 交' + tt.name + '，此前属上一节气月建';
  }
  function termDayChip(info) {
    var n = termDayNote(info);
    return n ? '<span class="term-chip" title="' + escapeHtml(n + '；日课按交节后月建推演，交节前用事请避开或按上月论') + '">交节日</span>' : '';
  }

  function renderCondSummary() {
    var el = $('#condSummary');
    if (!el) return;
    var ev = E.BY_ID[state.eventId];
    var list = state.lastZmList || [];
    var needZm = !!(ev.zm && ev.zm.need);
    var needZs = zsNeed(ev);
    var miss = [];
    if (needZm && !list.length) miss.push((ev.zm.roles && ev.zm.roles[0]) || '主命');
    if (needZs && !state.zuoshan) miss.push('坐山');
    if (miss.length) {
      el.className = 'cond-summary warn';
      el.textContent = '尚缺：' + miss.join('、') + '（可先试算日课，补全后方合造命法）';
    } else {
      el.className = 'cond-summary';
      var parts = [ev.name, NAT_LABEL[natureOf(ev)]];
      if (list.length) parts.push('主命 ' + list.length + ' 位');
      if (state.zuoshan && needZs) parts.push('坐' + state.zuoshan + '向' + Q.xiangOf(state.zuoshan));
      if (state.lailong && needZs) parts.push(state.lailong + '龙');
      el.textContent = '条件就绪：' + parts.join(' · ');
    }
  }

  function renderCalendar() {
    var y = state.calY, m = state.calM;
    var map = {};
    state.lastResults.forEach(function (r, i) { map[r.info.y + '-' + r.info.m + '-' + r.info.d] = i; });
    var f = state.lastResults[0].info, l = state.lastResults[state.lastResults.length - 1].info;
    var curKey = y * 100 + m, minKey = f.y * 100 + f.m, maxKey = l.y * 100 + l.m;
    var firstW = new Date(y, m - 1, 1).getDay();
    var dim = new Date(y, m, 0).getDate();
    var html = '<div class="cal-wrap">'
      + '<div class="cal-head">'
      + '<button type="button" class="cal-nav" data-cal="-1"' + (curKey <= minKey ? ' disabled' : '') + '>‹ 上月</button>'
      + '<div class="cal-title">' + y + ' 年 ' + m + ' 月</div>'
      + '<button type="button" class="cal-nav" data-cal="1"' + (curKey >= maxKey ? ' disabled' : '') + '>下月 ›</button>'
      + '</div><div class="cal-grid">';
    ['日', '一', '二', '三', '四', '五', '六'].forEach(function (w) {
      html += '<div class="cal-w">' + w + '</div>';
    });
    for (var b = 0; b < firstW; b++) html += '<div class="cal-cell blank"></div>';
    for (var d = 1; d <= dim; d++) {
      var idx = map[y + '-' + m + '-' + d];
      if (idx == null) {
        html += '<div class="cal-cell off"><span class="cd">' + d + '</span></div>';
        continue;
      }
      var r = state.lastResults[idx], info = r.info;
      html += '<div class="cal-cell g' + r.sc.grade + (state.onlyGood && r.sc.grade < 4 ? ' dim' : '') + '"'
        + ' data-idx="' + idx + '" role="button" tabindex="0"'
        + ' title="' + info.m + '月' + info.d + '日 ' + info.gz.day.name + '日 ' + r.sc.label + ' ' + r.sc.score + '分">'
        + '<span class="cd">' + d + '</span>'
        + '<span class="cl">' + info.lunar.dayName + '</span>'
        + '<span class="cg">' + info.gz.day.name + '</span>'
        + '<span class="csc">' + r.sc.score + '</span>'
        + (r.sc.veto && r.sc.veto.length ? '<i class="cdot" title="犯' + r.sc.veto.join('、') + '"></i>' : '')
        + '</div>';
    }
    html += '</div><p class="micro cal-note">格中自上而下：公历日／农历日／日柱／评分。赤色为上吉，愈淡愈次；红点者犯一票否决之煞。点格可看日课详情。</p></div>';
    return html;
  }

  /* ---------------- 选年选月层：年月概览 ----------------
     events.js 导出 yearMonthOutlook(事项, 起年, 年数, 主命, 坐山)；
     缺失或抛错时整面板不渲染（守卫）。展开时才计算并缓存。 */
  var ymCache = { key: '', data: null };
  function ymOutlookData(ev) {
    if (!E || typeof E.yearMonthOutlook !== 'function') return null;
    var startY = state.start.getFullYear();
    var key = [ev.id, startY, state.zuoshan, state.zsScene, state.marryMode,
      state.lastZmList.map(function (p) { return p.pillarText; }).join('/')].join('|');
    if (ymCache.key === key) return ymCache.data;
    var data = null;
    try { data = E.yearMonthOutlook(ev.id, startY, 3, state.lastZmList, state.zuoshan); } catch (e) { }
    if (!data) {
      try { data = E.yearMonthOutlook(ev, startY, 3, state.lastZmList, state.zuoshan); } catch (e) { }
    }
    ymCache = { key: key, data: data || null };
    return ymCache.data;
  }
  function ymMonthsOf(data) {
    /* 真实结构 {years:[{year,ganzhi,warnings,months:[{name,jie,from,days,goodDays,bestScore,liYue}]}]}
       亦容错扁平数组 */
    var years = [];
    if (!data) return years;
    var arr = Array.isArray(data) ? data : (data.years || []);
    arr.forEach(function (it) {
      if (!it) return;
      if (Array.isArray(it.months)) {
        years.push({ year: it.year || it.y, label: it.ganzhi || it.label || '',
          warnings: it.warnings || [], months: it.months });
      } else if (it.m || it.month) {
        var y = it.year || it.y;
        var row = years.filter(function (r) { return r.year === y; })[0];
        if (!row) { row = { year: y, label: '', warnings: [], months: [] }; years.push(row); }
        row.months.push(it);
      }
    });
    return years;
  }
  function ymPanelHtml(ev) {
    if (!E || typeof E.yearMonthOutlook !== 'function') return '';
    var head = '<details class="ym-panel"' + (state.ymOpen ? ' open' : '') + '>'
      + '<summary>年月概览<span class="ym-sub">先选年月，再落到日 · 未来三年（节气月）</span></summary>';
    if (!state.ymOpen) return head + '<p class="micro">展开查看逐年月吉日数与最高分，点月格跳到该月择日。</p></details>';
    var years = ymMonthsOf(ymOutlookData(ev));
    if (!years.length) return head + '<p class="micro">年月概览暂无数据。</p></details>';
    var html = head;
    years.forEach(function (row) {
      html += '<div class="ym-year"><div class="ym-y">' + escapeHtml(row.year)
        + (row.label ? '<small>' + escapeHtml(row.label) + '年</small>' : '') + '</div><div class="ym-grid">';
      row.months.forEach(function (mo) {
        var m = mo.m || mo.month;
        var from = mo.from || (m ? row.year + '-' + m + '-1' : '');
        if (!from) return;
        var good = mo.goodDays != null ? mo.goodDays : (mo.good != null ? mo.good : mo.goodCount);
        var best = mo.bestScore != null ? mo.bestScore : (mo.best && mo.best.score != null ? mo.best.score : mo.maxScore);
        var badges = '';
        if (mo.liYue) badges += '<i class="ym-b ' + (/大利|小利/.test(mo.liYue) ? 'good' : 'bad') + '">'
          + escapeHtml(mo.liYue) + '</i>';
        if (mo.dali || mo.bigLucky) badges += '<i class="ym-b good">大利月</i>';
        if (mo.sansha === true) badges += '<i class="ym-b bad">三煞</i>';
        if (mo.wuhuang === true) badges += '<i class="ym-b bad">五黄</i>';
        var notes = mo.notes || mo.note || mo.warn || '';
        if (Array.isArray(notes)) notes = notes.join('；');
        if (!notes && mo.best) notes = '最高 ' + mo.best.date + ' ' + mo.best.ganzhi + '日 ' + mo.best.score + '分';
        var cur = fmtInput(state.start) === from;
        html += '<button type="button" class="ym-cell' + (cur ? ' cur' : '') + '" data-ym="'
          + escapeHtml(from) + '" data-ymdays="' + (mo.days || '') + '" title="'
          + escapeHtml(notes || (from + ' 起，点选跳到该月')) + '">'
          + '<b>' + escapeHtml(mo.name || (m + '月')) + '</b>'
          + (mo.jie ? '<span class="ym-gz">' + escapeHtml(mo.jie) + '起 ' + escapeHtml(from.slice(5)) + '</span>' : '')
          + '<span class="ym-stat">' + (good != null ? '吉日 ' + good : '')
          + (best != null ? ' · 最高 ' + best : '') + '</span>'
          + (badges ? '<span class="ym-badges">' + badges + '</span>' : '')
          + '</button>';
      });
      html += '</div></div>';
      (row.warnings || []).forEach(function (wn) {
        html += '<p class="ym-warn">⚠ ' + escapeHtml(wn) + '</p>';
      });
    });
    return html + '<p class="micro">点月格跳到该节气月范围重算；年三煞、年五黄犯坐山者在上方警示。</p></details>';
  }

  function render() {
    var host = $('#results');
    var ev = E.BY_ID[state.eventId];
    var rows = state.lastResults.filter(function (r) {
      return !state.onlyGood || r.sc.grade >= 4;
    });

    var goodCount = state.lastResults.filter(function (r) { return r.sc.grade >= 4; }).length;
    var best = state.lastResults.filter(function (r) { return r.sc.grade >= 4; })
      .sort(function (a, b) { return b.sc.score - a.sc.score; }).slice(0, 3);

    var firstInfo = state.lastResults.length ? state.lastResults[0].info : null;
    var nat = natureOf(ev);
    var sceneCfg = sceneOf(ev);

    var html = '';

    html += '<div class="summary">'
      + '<h2>为「<em>' + ev.name + '</em>」择日</h2>'
      + '<span class="sum-meta">' + fmt(state.start) + ' 起 ' + state.days + ' 日内　·　' + ev.cat + '类</span>'
      + (firstInfo ? '<span class="sum-term">' + termLine(firstInfo) + '</span>' : '')
      + '<span class="sum-nat nat-' + nat + '" title="' + (sceneCfg ? sceneCfg.why : '') + '">'
      + NAT_LABEL[nat] + (sceneCfg ? '　' + sceneCfg.label : '') + '</span>'
      + '<span class="sum-stat">可用吉日 <b>' + goodCount + '</b> / ' + state.lastResults.length + ' 天</span>'
      + '<div class="sum-tools">'
      + (favList().length ? '<button class="btn-cmp" type="button" id="btnCmp">候选 ' + favList().length + ' 日 · 对比</button>'
        + '<button class="btn-cmp" type="button" id="btnIcs" title="把全部收藏日导出为日历文件，可导入手机日历">导出日历 .ics</button>' : '')
      + '<div class="view-seg" id="viewSeg">'
      + '<button type="button" data-rv="list"' + (state.resultView === 'list' ? ' class="on"' : '') + ' aria-pressed="' + (state.resultView === 'list') + '">列　表</button>'
      + '<button type="button" data-rv="cal"' + (state.resultView === 'cal' ? ' class="on"' : '') + ' aria-pressed="' + (state.resultView === 'cal') + '">月　历</button>'
      + '</div>'
      + '<button class="btn-cmp" type="button" id="btnReport" title="生成首选与备选的完整择日报告，可打印存 PDF">择日报告</button>'
      + '<button class="btn-cmp" type="button" id="btnScan" title="扫描未来三年，列出最佳十日">未来三年最佳</button>'
      + '<button class="btn-print" type="button">打印／存为 PDF</button>'
      + '</div>'
      + '</div>';

    html += ymPanelHtml(ev);
    html += scanPanelHtml();

    // 扶山摘要／警示：只有风水／半风水事项才以坐山为必要条件
    if (ev.zs && zsNeed(ev) && !state.lastZs) {
      html += '<div class="fs-warn"><b>尚未扶山</b>　' + ev.zs.why
        + '<br><span>书云「但看山头并命位，五行生旺好推寻」：山头即来龙入首及坐山。'
        + '本事项属<b>' + NAT_LABEL[nat] + '</b>：'
        + '须避冲山、冲兼山、克山、刑山与山家三煞，取三合补山、贵人禄马三奇诸德化解。'
        + '未选坐山时，下判只按日课与主命，尚未合造命法。</span></div>';
    } else if (!zsNeed(ev) && ev.zs) {
      html += '<div class="nat-note"><b>民俗择日</b>：本事项以主命（当事人年命）为主，'
        + '不必然用宅之坐向。' + ev.zs.why
        + '<br><span>若事在特定宅舍之内（如安神位、修方催福），可于左栏勾选「仍要参看坐山」。</span></div>';
    } else if (state.lastZs) {
      var z0 = state.lastZs;
      var cfgMode = z0.cfgMode || NAT_LABEL[nat];
      html += '<div class="fs-sum"><span class="fs-lb">扶　山</span>'
        + '<span class="fs-p"><b>坐' + z0.shan + '向' + z0.xiang + '</b>'
        + (z0.jian ? '兼' + z0.jian + ' ' + z0.deg + '°' : '')
        + '　山宫' + z0.gongName + '　正五行' + z0.wx
        + (z0.mu ? '　四墓之山' : '')
        + '<i>' + cfgMode + '</i></span></div>';
      if (z0.veto && z0.veto.length) {
        var noteTxt = (z0.notes && z0.notes.length)
          ? z0.notes.map(function (n) { return String(n).replace(/。+$/, ''); }).join('；') + '。'
          : '书云「太岁可坐不可向」「不犯山家三煞」，宜另择坐向或年份。';
        html += '<div class="fs-warn"><b>坐山犯煞</b>　' + noteTxt + '</div>';
      }
    }

    if (ev.zm && ev.zm.need && !state.lastZmList.length) {
      html += '<div class="zm-warn"><b>尚未填写主命</b>　' + (ev.zm.why || '')
        + '<br><span>此事须以主命相扶——书云「四课俱要相扶，正扶龙相主之谓也」。未填出生资料时，下判只按日课本身吉凶，属通俗择日，不合造命法；填上主命四柱后，冲命、克命之日会被压到凶档。</span></div>';
    } else if (state.lastZmList.length) {
      html += '<div class="zm-sum"><span class="zs-lb">相主</span>'
        + state.lastZmList.map(function (p) {
          var dth = /化命/.test(p.role || '');
          return '<span class="zs-p"><b>' + p.name + '</b>' + p.pillarText
            + '<i>' + p.nayin + (dth ? '' : '　属' + p.animal) + '</i></span>';
        }).join('') + '</div>';
    }

    if (best.length) {
      html += '<div class="top-picks">';
      best.forEach(function (r, i) {
        var info = r.info;
        html += '<div class="pick" data-idx="' + state.lastResults.indexOf(r) + '" role="button" tabindex="0"'
          + ' aria-label="' + info.m + '月' + info.d + '日 ' + r.sc.label + ' ' + r.sc.score + '分，查看日课详情">'
          + '<div class="pick-rank">' + ['首　选', '次　选', '又　次'][i] + '</div>'
          + '<div class="pick-date">' + info.m + '月' + info.d + '日<small>周' + WEEK[info.weekday] + '</small>'
          + (info.y !== state.start.getFullYear() ? '<i class="yr">' + info.y + '</i>' : '') + '</div>'
          + '<div class="pick-lunar">' + info.lunar.monthName + info.lunar.dayName + '　' + info.gz.year.name + '年</div>'
          + '<div class="pick-gz">' + info.gz.month.name + '月　' + info.gz.day.name + '日　' + info.jianchu.name + '日</div>'
          + '<div class="pick-chong">' + chongShaHtml(info) + '</div>'
          + '<div class="pick-tags">' + termDayChip(info) + gmTags(r.sc, 3) + '</div>'
          + '<div class="pick-score">' + r.sc.score + '</div>'
          + '</div>';
      });
      html += '</div>';
    }

    if (state.resultView === 'cal') {
      html += '<div class="list-head">月 历 一 览</div>';
      html += state.lastResults.length ? renderCalendar() : '<div class="empty-state"><p>此范围内无日可排。</p></div>';
    } else {
      html += '<div class="list-head">逐 日 一 览</div>';

      if (!rows.length) {
        html += '<div class="empty-state" style="padding:44px 20px"><p>此范围内没有符合「只看吉日」的日子，可放宽范围或取消筛选。</p></div>';
      } else {
        html += '<div class="day-list">';
        rows.forEach(function (r) {
          var info = r.info, ds = ymd(info), fav = isFav(ds);
          html += '<div class="day g' + r.sc.grade + '" data-idx="' + state.lastResults.indexOf(r) + '"'
            + ' role="button" tabindex="0" aria-label="' + info.m + '月' + info.d + '日 ' + r.sc.label + '">'
            + '<div class="day-date">' + pad(info.m) + '.' + pad(info.d)
            + (info.y !== state.start.getFullYear() ? '<i class="yr">' + info.y + '</i>' : '')
            + '<span>周' + WEEK[info.weekday] + '</span></div>'
            + '<div class="day-main">'
            + '<div class="day-lunar"><b>' + info.lunar.monthName + info.lunar.dayName + '</b>　' + info.gz.year.name + '年　' + info.gz.month.name + '月　' + info.gz.day.name + '日</div>'
            + '<div class="day-chong">' + chongShaHtml(info) + '</div>'
            + '<div class="day-meta"><span>建除 <i>' + info.jianchu.name + '</i></span>'
            + '<span>' + info.huanghei.name + (info.huanghei.isHuang ? '（黄道）' : '（黑道）') + '</span>'
            + '<span>日干<i>' + info.dayState + '</i></span>'
            + '<span>旬空<i>' + info.xunkong.join('') + '</i></span></div>'
            + '<div class="day-tags">' + termDayChip(info) + vetoHtml(r.sc) + gmTags(r.sc, 4) + '</div>'
            + '</div>'
            + '<div class="day-right">'
            + '<button type="button" class="fav-star' + (fav ? ' on' : '') + '" data-fav="' + escapeHtml(ds) + '"'
            + ' title="' + (fav ? '移出候选' : '加入候选') + '" aria-pressed="' + fav + '">' + (fav ? '★' : '☆') + '</button>'
            + gradePill(r.sc.grade, r.sc.label)
            + '<div class="day-score"><b>' + r.sc.score + '</b> 分</div></div>'
            + '</div>';
        });
        html += '</div>';
      }
    }

    host.innerHTML = html;

    // 统一用事件代理，重绘后不会重复绑定
    host.onclick = function (e) {
      var fv = e.target.closest('[data-fav]');
      if (fv) { e.stopPropagation(); toggleFav(fv.dataset.fav); render(); return; }
      if (e.target.closest('#btnCmp')) { openCompare(); return; }
      if (e.target.closest('#btnIcs')) { exportFavsIcs(); return; }
      if (e.target.closest('#btnReport')) { openReport(); return; }
      if (e.target.closest('#btnScan')) { startScan(); return; }
      var sd = e.target.closest('[data-scan-date]');
      if (sd) { var p = sd.dataset.scanDate.split('-'); openDate(+p[0], +p[1], +p[2]); return; }
      var rv = e.target.closest('[data-rv]');
      if (rv) {
        state.resultView = rv.dataset.rv;
        if (state.resultView === 'cal' && firstInfo) {
          var lastInfo = state.lastResults[state.lastResults.length - 1].info;
          var ck = state.calY * 100 + state.calM;
          if (ck < firstInfo.y * 100 + firstInfo.m || ck > lastInfo.y * 100 + lastInfo.m) {
            state.calY = firstInfo.y; state.calM = firstInfo.m;
          }
        }
        render();
        syncHash();
        return;
      }
      var cn = e.target.closest('[data-cal]');
      if (cn && !cn.disabled) {
        var nm = state.calM + (+cn.dataset.cal), ny = state.calY;
        if (nm < 1) { nm = 12; ny--; }
        if (nm > 12) { nm = 1; ny++; }
        state.calY = ny; state.calM = nm;
        render();
        return;
      }
      if (e.target.closest('.ym-panel > summary')) {
        state.ymOpen = !state.ymOpen;
        if (state.ymOpen) setTimeout(render, 0);   // 展开后计算并填充
        return;
      }
      var ym = e.target.closest('[data-ym]');
      if (ym) {
        var d0 = parseDateStr(ym.dataset.ym) || new Date(ym.dataset.ym);
        if (isNaN(d0.getTime())) return;
        var cl = clampDate(d0);
        state.start = cl.date;
        state.days = +ym.dataset.ymdays || new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
        var maxD = Math.round((MAX_DATE - state.start) / 86400000) + 1;
        if (state.days > maxD) state.days = Math.max(1, maxD);
        showRangeNotice(cl.clamped ? '该月超出 1900–2100 年可推演范围，已钳制到边界日期。' : '');
        $('#startDate').value = fmtInput(state.start);
        $('#endDate').value = fmtInput(endDateOf());
        $$('#rangeSeg button').forEach(function (x) { x.classList.remove('on'); });
        calc();
        return;
      }
      if (e.target.closest('.btn-print')) { window.print(); return; }
      var el = e.target.closest('[data-idx]');
      if (el) openDrawer(+el.dataset.idx);
    };
    host.onkeydown = function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (e.target.closest('[data-fav]')) return;   // 星标上回车/空格只收藏，不打开抽屉
      var el = e.target.closest('[data-idx]');
      if (!el) return;
      e.preventDefault();
      openDrawer(+el.dataset.idx);
    };
  }

  function fmt(d) {
    return d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
  }

  /* ---------------- 抽屉 ---------------- */
  function ring(score, grade) {
    var r = 31, c = 2 * Math.PI * r;
    var pct = score / 100;
    var color = grade >= 4 ? '#8c2b22' : grade === 3 ? '#a88445' : '#9c8e78';
    return '<div class="score-ring"><svg width="74" height="74" viewBox="0 0 74 74">'
      + '<circle cx="37" cy="37" r="' + r + '" fill="none" stroke="#e8dfcc" stroke-width="5"/>'
      + '<circle cx="37" cy="37" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="5" stroke-linecap="round" '
      + 'stroke-dasharray="' + (c * pct) + ' ' + c + '"/></svg>'
      + '<div class="num">' + score + '<small>分</small></div></div>';
  }

  var drawerReturnFocus = null;
  function openDrawer(idx, hourZhi) {
    var r0 = state.lastResults[idx];
    if (!r0) return;
    state.drawerIdx = idx;
    state.drawerHour = (hourZhi != null && hourZhi >= 0 && hourZhi <= 11) ? hourZhi : -1;
    var ev = E.BY_ID[state.eventId];
    var r = r0;
    /* 点选时辰：以时支重算补龙扶山相主四柱分（协纪四柱八字法） */
    if (state.drawerHour >= 0) {
      var list4 = state.lastZmList || currentZmList();
      var kind4 = ev.zm ? ev.zm.kind : 'work';
      var d4 = new Date(r0.info.y, r0.info.m - 1, r0.info.d);
      try { r = scoreOneDay(ev, list4, kind4, d4, state.drawerHour); } catch (e) { r = r0; }
    }
    var info = r.info, ss = r.ss, sc = r.sc;

    $('#drawerTitle').innerHTML = '<div class="dt-date">' + info.y + ' 年 ' + info.m + ' 月 ' + info.d + ' 日　星期' + WEEK[info.weekday] + '</div>'
      + '<div class="dt-sub">' + info.lunar.monthName + info.lunar.dayName + '　·　' + info.gz.year.name + '年　' + info.gz.month.name + '月　' + info.gz.day.name + '日　·　' + info.solarTerm.name + '后</div>';

    var nav = $('#drawerNav');
    if (nav) {
      var fav = isFav(ymd(info));
      nav.innerHTML = '<button type="button" class="dv-star' + (fav ? ' on' : '') + '" data-favdraw="1"'
        + ' title="' + (fav ? '移出候选' : '加入候选') + '" aria-pressed="' + fav + '">' + (fav ? '★' : '☆') + '</button>'
        + '<button type="button" class="dv-print" data-dvprint="1" title="只打印这一日的日课单">打印此课</button>'
        + '<button type="button" class="dv-btn" data-dv="-1"' + (idx <= 0 ? ' disabled' : '') + ' aria-label="前一日">‹</button>'
        + '<span class="dv-pos">' + (idx + 1) + ' / ' + state.lastResults.length + '</span>'
        + '<button type="button" class="dv-btn" data-dv="1"' + (idx >= state.lastResults.length - 1 ? ' disabled' : '') + ' aria-label="后一日">›</button>';
    }

    var h = '';
    if (termDayNote(info)) {
      h += '<p class="term-note">⚠ ' + escapeHtml(termDayNote(info))
        + '。本日评分按交节后月建（' + C.ZHI[info.monthZhi] + '月）推演；若在交节时刻前用事，年/月柱与建除神煞属上一节气，宜避开交节前后或改期。</p>';
    }

    // 四柱
    var ygz = info.gz.year, mgz = info.gz.month, dgz = info.gz.day;
    h += '<div class="d-sec"><h4>日 课 四 柱</h4><div class="pillars">'
      + pillar('年柱', ygz.name, C.GAN_WUXING[ygz.gan])
      + pillar('月柱', mgz.name, C.GAN_WUXING[mgz.gan])
      + pillar('日柱', dgz.name, C.GAN_WUXING[dgz.gan])
      + pillar('日主', C.GAN[dgz.gan] + info.dayWx, C.ZHI[info.monthZhi] + '月 ' + info.dayState)
      + '</div></div>';

    // 评分
    h += '<div class="d-sec"><h4>日 课 评 分</h4><div class="score-box">'
      + ring(sc.score, sc.grade)
      + '<div class="score-txt"><div class="st-grade">' + sc.label + '　<span style="font-size:12px;color:#857d6c;letter-spacing:.02em">' + ev.name + '用事</span></div>'
      + '<div class="st-note">建除' + info.jianchu.name + '日　·　' + info.huanghei.name + (info.huanghei.isHuang ? '（黄道吉神）' : '（黑道凶神）') + '　·　日干' + C.GAN[dgz.gan] + '（' + info.dayWx + '）' + info.dayState + '于' + C.ZHI[info.monthZhi] + '月</div>'
      + (sc.veto.length ? '<div class="st-veto">犯忌：' + sc.veto.join('、') + '（此类大煞不可制，故压至凶档）</div>' : '')
      + '</div></div></div>';

    // 依据
    if (sc.reasons.length) {
      h += '<div class="d-sec"><h4>评 分 依 据</h4><div class="reasons">';
      sc.reasons.forEach(function (x) {
        h += '<div class="reason ' + (x.t === 'good' ? 'g' : 'b') + '"><span class="rk">' + x.k + '</span>'
          + '<span class="rd">' + (x.d || '') + '</span></div>';
      });
      h += '</div></div>';
    }

    // 神煞
    h += '<div class="d-sec"><h4>当 日 神 煞</h4><div class="sha-groups">';
    h += '<div class="sha-row lucky"><span class="sr-label">吉神</span><span class="sr-items">'
      + (ss.lucky.length ? ss.lucky.map(function (o) { return '<span class="sha-pill l">' + o.name + '</span>'; }).join('') : '<span class="micro">（无）</span>')
      + '</span></div>';
    h += '<div class="sha-row bad"><span class="sr-label">凶煞</span><span class="sr-items">'
      + (ss.unlucky.length ? ss.unlucky.map(function (o) { return '<span class="sha-pill b' + o.level + '">' + o.name + '</span>'; }).join('') : '<span class="micro">（无）</span>')
      + '</span></div>';
    h += '</div>';
    h += '<p class="micro" style="margin-top:10px">冲' + info.chong.chongAnimal + '（' + C.ZHI[info.chong.chongZhi] + '）煞' + info.chong.sha
      + '　·　旬空' + info.xunkong.join('') + '　·　节气：' + info.solarTerm.name + ' ' + info.solarTerm.m + '/' + info.solarTerm.d
      + ' → ' + info.nextSolarTerm.name + ' ' + info.nextSolarTerm.m + '/' + info.nextSolarTerm.d + '</p>';
    h += '</div>';

    // 时辰：只用 analyzeHours 一层判定，格面等级/分数与下方按语同源
    var hourLayer = analyzeHourLayer(info, state.lastZmList);
    h += '<div class="d-sec"><h4>十 二 时 辰</h4><div class="hours">';
    hourLayer.forEach(function (hl) {
      var hz = hl.zhi;
      var hzTip = hl.notes.join('；') || '无特殊';
      h += '<button type="button" class="hour ' + hourClass(hl.score) + (state.drawerHour === hz ? ' sel' : '')
        + '" data-hour="' + hz + '" aria-pressed="' + (state.drawerHour === hz)
        + '" title="' + escapeHtml(hzTip + '；点选以此时重算四柱分') + '">'
        + '<div class="h-zhi">' + C.ZHI[hz] + '时　' + hl.name + '</div>'
        + '<div class="h-range">' + ((state.tsOn && (state.region || state.longitude != null)) ? clockRangeOfHour(hz) : hl.range) + '</div>'
        + '<div class="h-level">' + hourLevel(hl.score)
        + ' <span class="h-score">' + hl.score + '分</span></div></button>';
    });
    if (state.drawerHour >= 0) {
      var hzName = C.ZHI[state.drawerHour] + '时';
      h += '</div><div class="four-box"><b>四柱重算 · ' + hzName + '</b>'
        + '<span>评分 <b>' + sc.score + ' 分</b>（' + sc.label + '，三柱 ' + r0.sc.score + ' 分）'
        + '　扶山 ' + (sc.zsAdj >= 0 ? '+' : '') + sc.zsAdj
        + '　补龙 ' + (sc.longAdj >= 0 ? '+' : '') + (sc.longAdj || 0)
        + '　相主 ' + (sc.zmAdj >= 0 ? '+' : '') + (sc.zmAdj || 0) + '</span>'
        + '<span class="micro">补龙、扶山、相主已含时支按四柱判定；再点同一时辰取消。</span></div><div>';
    }
    if (hourLayer.length) {
      var bestH = hourLayer.filter(function (x) { return x.score >= 70; });
      var avoidH = hourLayer.filter(function (x) { return x.score < 60; });
      h += '</div><div class="hour-notes">'
        + (bestH.length ? '<p class="hn-good"><b>吉时</b>　' + bestH.map(function (x) {
            return C.ZHI[x.zhi] + '时（' + x.name + ' ' + x.score + '分）'
              + (x.notes.length ? '：' + escapeHtml(x.notes.join('；')) : '');
          }).join('<br>') + '</p>' : '')
        + (avoidH.length ? '<p class="hn-bad"><b>宜避</b>　' + avoidH.map(function (x) {
            return C.ZHI[x.zhi] + '时（' + x.name + ' ' + x.score + '分）'
              + (x.notes.length ? '：' + escapeHtml(x.notes.join('；')) : '');
          }).join('<br>') + '</p>' : '')
        + '</div><div>';
    }
    h += '</div><p class="micro" style="margin-top:8px">时辰分数与等级只按同一套判定：贵人时、禄时、与日支六合三合为吉，时冲日支、冲坐山、冲来龙、冲主命及天罡为忌。'
      + ((state.tsOn && (state.region || state.longitude != null))
        ? '<br>已按<b>' + escapeHtml(state.longitude != null ? ('东经 ' + state.longitude + '°') : state.region) + '</b>（' + (tsOffset() > 0 ? '+' : '') + tsOffset() + ' 分）校正真太阳时（出生钟点换算另含按出生日期的均时差），格中为当地钟表时间。'
        : '')
      + '</p></div>';

    // 扶山（书序：补龙 → 扶山 → 相主）
    if (r.zs) {
      var z = r.zs, cfg = E.ZS_SCENE[z.scene] || E.ZS_SCENE.build;
      h += '<div class="d-sec"><h4>扶 山</h4><div class="fs-box">'
        + '<div class="fs-b-head"><b>坐' + z.shan + '向' + z.xiang + '</b>'
        + '<span>' + (z.jian ? '兼' + z.jian + ' ' + z.deg + '°　' : '') + '山宫' + z.gongName + '　正五行' + z.wx + (z.mu ? '　四墓之山' : '') + '</span>'
        + '<i>' + cfg.mode + '</i></div>';
      h += '<p class="micro">「二要坐向逢三合」「山头有煞怎奈何，贵人禄马喜相过；三奇诸德能降煞」「生旺得合喜相逢，须避克破与刑冲」。书云「坐山原不可克制，可克则克倒坐山矣」，故山头「只可用化解而不可用制」。'
        + (ev.zm && ev.zm.kind === 'grave'
          ? '<br>阴宅以补龙为重、坐山次之：书云「发福全在龙上，坐山其次，向又更次」。分金已由罗盘度数判定并入扶山分；若已选「来龙入首」，另见下方「补龙」推演。'
          : '')
        + '</p>';
      h += '<ul class="fs-hits">';
      if (!z.hits.length) h += '<li class="mut">此日于坐山无冲无克，亦无补山化解之吉</li>';
      z.hits.slice().sort(function (a, b) { return b.w - a.w; }).forEach(function (x) {
        h += '<li class="' + x.t + '"><b>' + x.k + '</b>' + x.d + '</li>';
      });
      h += '</ul>';
      if (z.notes && z.notes.length) h += '<p class="fs-note">' + z.notes.join('；') + '</p>';
      if (z.veto && z.veto.length) h += '<p class="fs-note bad">坐山犯忌：' + z.veto.join('、') + '，已压至凶档。入宅章明言「不要冲坐山」。</p>';
      h += '<p class="micro">本日扶山加减 <b>' + sc.zsAdj + '</b> 分（坐山原判 ' + z.adj
        + ' 分，按' + (z.cfgMode || cfg.mode) + '取 ' + (z.strictUsed != null ? z.strictUsed : cfg.strict) + ' 权重）。</p>';
      h += '</div></div>';
    } else if (ev.zs && zsNeed(ev)) {
      h += '<div class="d-sec"><h4>扶 山</h4><div class="fs-box">'
        + '<p class="fs-note bad">尚未选坐山，无法扶山。' + ev.zs.why + '</p>'
        + '<p class="micro">书云「但看山头并命位」，山头即坐山；造命三原则「补龙、扶山、相主」缺一不可。</p>'
        + '</div></div>';
    }

    // 补龙（如选了来龙入首）
    if (r.longRes) {
      var lg = r.longRes;
      h += '<div class="d-sec"><h4>补 龙</h4><div class="fs-box">'
        + '<div class="fs-b-head"><b>' + lg.longShan + '龙入首</b><span>' + lg.gongName + '宫 · 正五行' + lg.wx + '</span><i>' + (ev.zm && ev.zm.kind === 'grave' ? '阴宅补龙为重' : '阳宅扶山为重') + '</i></div>'
        + '<ul class="fs-hits">'
        + (lg.hits.length ? lg.hits.slice().sort(function (a, b) { return b.w - a.w; }).map(function (x) {
            return '<li class="' + x.t + '"><b>' + x.k + '</b>' + x.d + '</li>';
          }).join('') : '<li class="mut">此日课于来龙无冲无克，亦未成三合补龙局</li>')
        + '</ul>'
        + '<p class="micro">本日补龙加减 <b>' + (sc.longAdj >= 0 ? '+' : '') + sc.longAdj + '</b> 分。</p>'
        + '</div></div>';
    }

    // 相主
    if (r.zm && r.zm.people.length) {
      h += '<div class="d-sec"><h4>相 主</h4>';
      if (r.zm.yearNote && r.zm.yearNote.length) {
        h += '<p class="micro year-note">' + r.zm.yearNote.join('；')
          + '　—— 太岁之冲在本年恒定，已按「太岁冲命最凶、月冲次之、日又次之」分级轻罚，非逐日之忌。</p>';
      }
      r.zm.people.forEach(function (pp) {
        var pz = pp.pillars;
        h += '<div class="zm-box">'
          + '<div class="zm-b-head"><b>' + pp.name + '</b><span>' + pz.pillarText + '</span>'
          + '<i>' + pz.nayin + '　属' + pz.animal + '</i></div>';
        if (!pz.full) h += '<p class="micro">只填出生年，按年命论（本书相主之正法）；补足月日时者，可再参箭刃（羊刃）、天罡四煞、屋主十神诸条。</p>';
        if (pp.month) {
          h += '<p class="micro">' + (pp.sex === 'M' ? '男命（纳婿） ' : '女命 ') + C.ZHI[pz.yearZhi] + ' 年，农历' + pp.month.month
            + '月为「<b>' + pp.month.kind + '</b>」。</p>';
        }
        h += '<ul class="zm-hits">';
        if (!pp.hits.length) h += '<li class="mut">与日课无冲无刑，亦无合格之吉</li>';
        pp.hits.slice().sort(function (a, b) { return b.w - a.w; }).forEach(function (x) {
          h += '<li class="' + x.t + '"><b>' + x.k + '</b>' + x.d + '</li>';
        });
        h += '</ul></div>';
      });
      h += '<p class="micro">书云「财官论主命，不论山……若克龙克山克命，刑龙刑山刑命，冲龙冲山冲命，是受众力之搏击也」；又云「若冲主命，则断断不可」。</p></div>';
    }

    // 用事提示
    h += '<div class="d-sec"><h4>用 事 提 示</h4><div class="tipbox">' + ev.tip
      + '<br><b>宜：</b>' + ev.yi.slice(0, 12).join('、')
      + '<br><b>忌：</b>' + ev.ji.slice(0, 12).join('、')
      + '</div></div>';

    $('#drawerBody').innerHTML = h;
    var drawer = $('#drawer');
    var wasOpen = drawer.classList.contains('on');
    if (!wasOpen) drawerReturnFocus = document.activeElement;
    drawer.classList.add('on');
    drawer.removeAttribute('aria-hidden');
    if ('inert' in drawer) drawer.inert = false;
    $('#overlay').classList.add('on');
    $('#drawerBody').scrollTop = 0;
    if (!wasOpen) $('#drawerClose').focus();
    syncHash();
  }

  function pillar(name, gz, wx) {
    return '<div class="pillar"><div class="p-name">' + name + '</div>'
      + '<div class="p-gz"><span class="g">' + gz[0] + '</span>' + gz.slice(1) + '</div>'
      + '<div class="p-wx">' + wx + '</div></div>';
  }

  function closeDrawer() {
    var drawer = $('#drawer');
    var wasOpen = drawer.classList.contains('on');
    drawer.classList.remove('on');
    drawer.setAttribute('aria-hidden', 'true');
    if ('inert' in drawer) drawer.inert = true;
    $('#overlay').classList.remove('on');
    $('#drawerTitle').innerHTML = '';
    $('#drawerNav').innerHTML = '';
    $('#drawerBody').innerHTML = '';
    state.drawerIdx = -1;
    state.drawerHour = -1;
    if (wasOpen && drawerReturnFocus && document.contains(drawerReturnFocus)
        && typeof drawerReturnFocus.focus === 'function') {
      drawerReturnFocus.focus();
    }
    drawerReturnFocus = null;
    if (wasOpen) syncHash();
  }

  /* ---------------- 候选日并排对比 ---------------- */
  function resultOfDate(dstr) {
    for (var i = 0; i < state.lastResults.length; i++) {
      if (ymd(state.lastResults[i].info) === dstr) return state.lastResults[i];
    }
    var ev = E.BY_ID[state.eventId];
    var p = String(dstr).split('-');
    var dt = new Date(+p[0], +p[1] - 1, +p[2]);
    if (isNaN(dt.getTime())) return null;
    var list = currentZmList();
    var kind = ev.zm ? ev.zm.kind : 'work';
    return scoreOneDay(ev, list, kind, dt);
  }

  function openCompare() {
    $('#cmpPanel').classList.add('on');
    $('#cmpOverlay').classList.add('on');
    renderCompare();
  }
  function closeCompare() {
    $('#cmpPanel').classList.remove('on');
    $('#cmpOverlay').classList.remove('on');
  }

  function renderCompare() {
    var ev = E.BY_ID[state.eventId];
    var all = favList();
    var dates = all.slice(0, 4);
    $('#cmpSub').textContent = '（' + ev.name + '　候选 ' + all.length + ' 日' + (all.length > 4 ? '，只列前四' : '') + '）';
    var body = $('#cmpBody');
    if (!dates.length) {
      body.innerHTML = '<p class="cmp-empty">还没有候选日。在逐日一览或日课详情里点 ☆ 即可加入，最多并排四日。</p>';
      return;
    }
    var html = '<div class="cmp-tools"><button type="button" class="btn-cmp" data-ics="1">导出全部收藏到日历 .ics</button></div>'
      + '<div class="cmp-grid" style="--cols:' + dates.length + '">';
    dates.forEach(function (ds) {
      var r = resultOfDate(ds);
      if (!r) return;
      var info = r.info, sc = r.sc;
      html += '<div class="cmp-col">'
        + '<div class="cmp-date">' + info.m + ' 月 ' + info.d + ' 日 <small>周' + WEEK[info.weekday] + '</small></div>'
        + '<div class="cmp-lunar">' + info.lunar.monthName + info.lunar.dayName + '　' + info.gz.year.name + '年</div>'
        + '<div class="cmp-gz">' + info.gz.year.name + '　' + info.gz.month.name + '　' + info.gz.day.name + '</div>'
        + '<div class="cmp-score g' + sc.grade + '"><b>' + sc.score + '</b><span>' + sc.label + '</span></div>'
        + '<div class="cmp-row"><b>建除</b>' + info.jianchu.name + '日 · ' + info.huanghei.name
        + (info.huanghei.isHuang ? '（黄道）' : '（黑道）') + '</div>'
        + '<div class="cmp-row"><b>日干</b>' + C.GAN[info.gz.day.gan] + '（' + info.dayWx + '）' + info.dayState + '</div>'
        + '<div class="cmp-row"><b>冲煞</b>' + C.ZHI_ANIMAL[info.gz.day.zhi] + '日 冲' + info.chong.chongAnimal + ' 煞' + info.chong.sha + '</div>'
        + '<div class="cmp-row"><b>旬空</b>' + info.xunkong.join('') + '</div>'
        + (sc.veto.length ? '<div class="cmp-veto">犯 ' + sc.veto.join('、') + '</div>' : '<div class="cmp-ok">无大煞</div>')
        + '<ul class="cmp-reasons">'
        + sc.reasons.slice(0, 5).map(function (x) {
          return '<li class="' + x.t + '">' + x.k + '<span>' + (x.d || '') + '</span></li>';
        }).join('')
        + '</ul>'
        + '<div class="cmp-adj">相主 ' + (sc.zmAdj >= 0 ? '+' : '') + sc.zmAdj
        + '　扶山 ' + (sc.zsAdj >= 0 ? '+' : '') + sc.zsAdj + '</div>'
        + '<button type="button" class="cmp-del" data-cmp-del="' + escapeHtml(ds) + '">移出候选</button>'
        + '</div>';
    });
    html += '</div>';
    body.innerHTML = html;
  }

  function stepDrawer(d) {
    if (state.drawerIdx < 0) return;
    var n = state.drawerIdx + d;
    if (n < 0 || n >= state.lastResults.length) return;
    openDrawer(n);
  }

  /* 只打印当前这一日的日课单：加 body.print-day，让打印样式只留抽屉内容 */
  function printDay() {
    if (state.drawerIdx < 0) return;
    var r = state.lastResults[state.drawerIdx];
    var old = document.title;
    document.title = '择日单 ' + r.info.y + '-' + pad(r.info.m) + '-' + pad(r.info.d) + ' ' + E.BY_ID[state.eventId].name;
    document.body.classList.add('print-day');
    document.body.classList.add('printing-drawer');
    var done = function () {
      document.body.classList.remove('print-day');
      document.body.classList.remove('printing-drawer');
      document.title = old;
      window.removeEventListener('afterprint', done);
    };
    window.addEventListener('afterprint', done);
    setTimeout(function () { window.print(); }, 60);
    setTimeout(done, 5000);   // 兜底：个别浏览器不派发 afterprint
  }

  /* ---------------- v11：收藏导出 / 速查搜索 ---------------- */
  function downloadBlob(blob, filename) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }

  /* 收藏日导出 .ics（全部事项收藏，全天事件，可导入手机日历） */
  function exportFavsIcs() {
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//zeji//v11//ZH', 'CALSCALE:GREGORIAN'];
    var count = 0;
    Object.keys(state.favs).forEach(function (eid) {
      var ev = E.BY_ID[eid];
      (state.favs[eid] || []).forEach(function (ds) {
        var d = parseDateStr(ds);
        if (!d) return;
        var end = new Date(d.getTime() + 86400000);
        var f = function (t) {
          return t.getFullYear() + pad(t.getMonth() + 1) + pad(t.getDate());
        };
        var info = C.dayInfo(d);
        lines.push('BEGIN:VEVENT',
          'UID:zeji-' + eid + '-' + ds + '@wofoshanren.github.io',
          'DTSTART;VALUE=DATE:' + f(d),
          'DTEND;VALUE=DATE:' + f(end),
          'SUMMARY:择日·' + (ev ? ev.name : eid) + (info ? '（' + info.gz.day.name + '日 ' + info.lunar.monthName + info.lunar.dayName + '）' : ''),
          'DESCRIPTION:择吉一本通候选日 wofoshanren.github.io/zeji',
          'END:VEVENT');
        count++;
      });
    });
    lines.push('END:VCALENDAR');
    if (!count) return;
    downloadBlob(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }),
      '择吉候选日.ics');
  }

  /* 神煞速查搜索：过滤行 + 高亮匹配行/格 */
  function filterTable(q) {
    q = String(q || '').trim();
    var rows = $$('#tableWrap tbody tr');
    var hit = 0;
    rows.forEach(function (tr) {
      tr.classList.remove('tbl-hit');
      Array.prototype.forEach.call(tr.cells, function (td) { td.classList.remove('tbl-cell-hit'); });
      if (!q) { tr.style.display = ''; return; }
      var match = tr.textContent.indexOf(q) >= 0;
      tr.style.display = match ? '' : 'none';
      if (match) {
        hit++;
        tr.classList.add('tbl-hit');
        Array.prototype.forEach.call(tr.cells, function (td) {
          if (td.textContent.indexOf(q) >= 0) td.classList.add('tbl-cell-hit');
        });
      }
    });
    var c = $('#tblSearchCount');
    if (c) c.textContent = q ? ('命中 ' + hit + ' 行') : '';
  }

  /* ---------------- 神煞表 ---------------- */
  var MONTH_LABELS = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

  function cellText(v) {
    if (!v) return '<td class="dim">—</td>';
    return '<td>' + v.replace(/\|/g, '') + '</td>';
  }

  function renderTable(kind) {
    var wrap = $('#tableWrap');
    setTimeout(function () {
      var inp = $('#tblSearch');
      if (inp && inp.value.trim()) filterTable(inp.value);
    }, 0);
    $$('#tblSwitch button').forEach(function (x) { x.classList.toggle('on', x.dataset.tbl === kind); });
    var html = '';

    if (kind === 'lima') {
      var GRP = ['子午年', '丑未年', '寅申年', '卯酉年', '辰戌年', '巳亥年'];
      var KEYS = ['bl', 'sm', 'dpg', 'dpr', 'df', 'dv'];
      var HEAD = ['大利月', '小利月', '妨翁姑', '妨父母', '妨夫', '妨妇'];
      var CLS = ['bl', 'sm', 'dpg', 'dpr', 'df', 'dv'];
      html += '<table class="sha"><thead><tr><th>女命年支</th>';
      HEAD.forEach(function (h) { html += '<th>' + h + '</th>'; });
      html += '</tr></thead><tbody>';
      GRP.forEach(function (g, gi) {
        html += '<tr><th>' + g + '</th>';
        KEYS.forEach(function (k, ki) {
          var cls = ki === 0 ? 'good' : ki === 1 ? 'good2' : 'bad';
          html += '<td class="' + cls + '">' + Z.LIMA[gi][k].map(function (m) { return '农历' + m + '月'; }).join('、') + '</td>';
        });
        html += '</tr>';
      });
      html += '</tbody></table>';
      html += '<p class="micro tbl-note" style="margin-top:10px">摘自《择吉一本通》嫁娶择日章。「先将女命定利期」：大利月吉，小利月次吉；妨翁姑、妨父母、妨夫、妨妇之月不吉，但得课中三德三合化解可用。翁指男方父亲，姑指男方母亲；父指女方父亲，母指女方母亲。</p>';

      html += '<table class="sha" style="margin-top:16px"><thead><tr><th>男命天干</th>';
      C.GAN.forEach(function (g) { html += '<th>' + g + '</th>'; });
      html += '</tr></thead><tbody>';
      html += '<tr><th>妻星</th>';
      for (var gi2 = 0; gi2 < 10; gi2++) html += '<td>' + Z.WIFE_STAR[gi2] + '</td>';
      html += '</tr>';
      html += '<tr><th>正冲妻星</th>';
      for (var gi3 = 0; gi3 < 10; gi3++) html += '<td class="bad">' + Z.WIFE_CHONG[gi3] + '</td>';
      html += '</tr>';
      html += '<tr><th>天官</th>';
      for (var gi4 = 0; gi4 < 10; gi4++) html += '<td>' + Z.TIANGUAN[gi4] + '</td>';
      html += '</tr>';
      html += '<tr><th>正冲天官</th>';
      for (var gi5 = 0; gi5 < 10; gi5++) html += '<td class="bad">' + Z.TIANGUAN_CHONG[gi5] + '</td>';
      html += '</tr>';
      html += '</tbody></table>';
      html += '<p class="micro tbl-note" style="margin-top:10px">书云「男命天干忌与嫁日正冲妻星和正冲天官」。正冲即天克地冲：嫁日干支与表中「正冲」一列相同者忌用。</p>';

      html += '<table class="sha" style="margin-top:16px"><thead><tr><th>女命天干</th>';
      C.GAN.forEach(function (g) { html += '<th>' + g + '</th>'; });
      html += '</tr></thead><tbody>';
      html += '<tr><th>夫星</th>';
      for (var gf1 = 0; gf1 < 10; gf1++) html += '<td>' + Z.HUSBAND_STAR[gf1] + '</td>';
      html += '</tr>';
      html += '<tr><th>正冲夫星</th>';
      for (var gf2 = 0; gf2 < 10; gf2++) html += '<td class="bad">' + Z.HUSBAND_CHONG[gf2] + '</td>';
      html += '</tr>';
      html += '<tr><th>天嗣</th>';
      for (var gf3 = 0; gf3 < 10; gf3++) html += '<td>' + Z.TIANSI_STAR[gf3] + '</td>';
      html += '</tr>';
      html += '<tr><th>正冲天嗣</th>';
      for (var gf4 = 0; gf4 < 10; gf4++) html += '<td class="bad">' + Z.TIANSI_CHONG[gf4] + '</td>';
      html += '</tr>';
      html += '</tbody></table>';
      html += '<p class="micro tbl-note" style="margin-top:10px">书云「嫁娶日大忌与夫星天嗣相冲，只忌日冲，时冲不忌」「冲天嗣不论正冲偏冲均忌，惟寅申巳亥之偏冲可权用」。正冲即天克地冲；偏冲为只冲地支，若天嗣支属寅、申、巳、亥可权用，其余照忌。</p>';
      wrap.innerHTML = html;
      return;
    }

    if (kind === 'year') {
      // 日家年煞：只有岁破与岁支德、岁马可论日辰
      var DAY_KEYS = ['岁破', '岁支德', '岁马'];
      html += '<table class="sha"><thead><tr><th>年支日家神煞</th>';
      C.ZHI.forEach(function (z) { html += '<th>' + z + '年</th>'; });
      html += '</tr></thead><tbody>';
      DAY_KEYS.forEach(function (k) {
        var bad = !!S.BAD_LEVEL[k];
        html += '<tr><th>' + k + '</th>';
        S.YEAR_ZHI[k].forEach(function (v) {
          html += '<td class="' + (bad ? 'bad' : 'good') + '">' + v + '</td>';
        });
        html += '</tr>';
      });
      html += '</tbody></table>';
      html += '<p class="micro tbl-note" style="margin-top:8px">岁破为太岁所冲之辰，可论日辰；岁支德、岁马通书亦作吉日，本站从日家（岁支德书原云「所理之方」，兼有方位之义）。丧门、吊客、灾煞、岁煞书中皆言「所理之方」，属方位煞，不入日辰，详见下表；伏兵、大祸为干煞，书云「所值之日或方」，本站未列。</p>';

      // 年家方位煞
      html += '<table class="sha" style="margin-top:14px"><thead><tr><th>年家方位煞（所理之方）</th>';
      C.ZHI.forEach(function (z) { html += '<th>' + z + '年</th>'; });
      html += '</tr></thead><tbody>';
      Object.keys(C.YEAR_FANG).forEach(function (k) {
        html += '<tr><th>' + k + '</th>';
        C.YEAR_FANG[k].forEach(function (v) {
          html += '<td class="bad">' + C.ZHI[v] + '方</td>';
        });
        html += '</tr>';
      });
      html += '</tbody></table>';
      html += '<p class="micro tbl-note" style="margin-top:8px">此五者书云「所理之方不可立向、营造」，故本站只于坐山（扶山）中判其到山，不列为日子之煞。岁破方尤忌，向太岁也。</p>';

      html += '<table class="sha" style="margin-top:14px"><thead><tr><th>年干吉神</th>';
      C.GAN.forEach(function (g) { html += '<th>' + g + '年</th>'; });
      html += '</tr></thead><tbody>';
      Object.keys(S.YEAR_GAN).forEach(function (k) {
        html += '<tr><th>' + k + '</th>';
        S.YEAR_GAN[k].forEach(function (v) { html += '<td class="good">' + v + '</td>'; });
        html += '</tr>';
      });
      html += '</tbody></table>';
      wrap.innerHTML = html;
      return;
    }

    var luckKeys = ['天德', '天德合', '月德', '月德合', '月空', '天赦', '天愿', '月恩', '母仓', '天恩',
      '解神', '驿马', '五富', '金堂', '圣心', '益后', '天马', '阳德', '阴德', '生气', '天富', '极富', '天财',
      '月财', '天喜', '天医', '进禄', '进贵'];
    var badKeys = ['月建', '月破', '月厌', '月刑', '月害', '月劫煞', '月灾煞', '月煞', '月伏兵', '月大祸', '流财煞', '归忌', '往亡', '真灭没', '天兵', '土符', '地囊',
      '天贼', '地贼', '受死', '天瘟', '朱雀', '天牢', '红沙', '大耗', '小耗', '四耗', '五鬼', '大流财', '小流财', '天火', '地火'];

    var keys = kind === 'lucky' ? luckKeys : badKeys;
    var cls = kind === 'lucky' ? 'good' : 'bad';

    html += '<table class="sha"><thead><tr><th>吉神／凶煞</th>';
    MONTH_LABELS.forEach(function (m) { html += '<th>' + m + '</th>'; });
    html += '</tr></thead><tbody>';
    keys.forEach(function (k) {
      var row = S.TABLES[k];
      if (!row) return;
      var cells = row.split('|');
      html += '<tr><th>' + k + '</th>';
      cells.forEach(function (c) {
        html += '<td class="' + cls + '">' + (c || '—') + '</td>';
      });
      html += '</tr>';
    });
    html += '</tbody></table>';

    // 季节类补充
    if (kind === 'unlucky') {
      html += '<table class="sha" style="margin-top:14px"><thead><tr><th>季月神煞</th><th>春（寅卯辰月）</th><th>夏（巳午未月）</th><th>秋（申酉戌月）</th><th>冬（亥子丑月）</th></tr></thead><tbody>';
      html += '<tr><th>四废</th><td class="bad">庚申、辛酉</td><td class="bad">壬子、癸亥</td><td class="bad">甲寅、乙卯</td><td class="bad">丙午、丁巳</td></tr>';
      html += '<tr><th>四耗</th><td class="bad">壬子</td><td class="bad">乙卯</td><td class="bad">戊午</td><td class="bad">辛酉</td></tr>';
      html += '<tr><th>四穷</th><td class="bad">乙亥</td><td class="bad">丁亥</td><td class="bad">辛亥</td><td class="bad">癸亥</td></tr>';
      html += '<tr><th>三丧日</th><td class="bad">辰日</td><td class="bad">未日</td><td class="bad">戌日</td><td class="bad">丑日</td></tr>';
      html += '<tr><th>母仓</th><td class="good">亥、子</td><td class="good">寅、卯</td><td class="good">辰、戌、丑、未</td><td class="good">申、酉</td></tr>';
      html += '</tbody></table>';
      html += '<table class="sha" style="margin-top:14px"><thead><tr><th>固定日</th><th colspan="2">日辰</th></tr></thead><tbody>';
      html += '<tr><th>天恩日</th><td colspan="2" class="good">' + S.FIXED['天恩'].join('、') + '</td></tr>';
      html += '<tr><th>八专日</th><td colspan="2" class="bad">' + S.FIXED['八专'].join('、') + '</td></tr>';
      html += '<tr><th>杨公忌</th><td colspan="2" class="bad">（正月十三、二月十一、三月初九、四月初七、五月初五、六月初三、七月初一、七月廿九、八月廿七、九月廿五、十月廿三、十一月廿一、十二月十九）</td></tr>';
      html += '</tbody></table>';
    } else {
      html += '<table class="sha" style="margin-top:14px"><thead><tr><th>固定吉日</th><th colspan="2">日辰</th></tr></thead><tbody>';
      html += '<tr><th>天恩日</th><td colspan="2" class="good">' + S.FIXED['天恩'].join('、') + '</td></tr>';
      html += '<tr><th>三合六合</th><td colspan="2" class="good">日支与月建成三合（申子辰／亥卯未／寅午戌／巳酉丑）、六合（子丑／寅亥／卯戌／辰酉／巳申／午未）即为吉</td></tr>';
      html += '</tbody></table>';
    }
    wrap.innerHTML = html;
  }

  /* ---------------- 要诀 ---------------- */
  var ESSENCE = [
    {
      title: '主命与相主',
      verse: '一按命位，不专指本山命也，当兼主命而言。盖造以宅长本命，葬以亡人之命为主，四课俱要相扶，正扶龙相主之谓也。',
      body: '<p>此句出第一章总则，为本站「主命」一栏所本。<b>命位</b>指本山命五虎遁纳音，但书中明言不专指山命，须<b>兼看主命</b>：阳宅以宅长本命为主，阴宅以亡人之命为主，四柱都要与主命相扶。</p>'
        + '<p>书于第四章又明言：「这里的『命』，不是指事主的生辰八字，而是指其出生的年命（年干支）。一般情况，五行择日学上论命均以年命为主，不论生日。」故相主以<b>出生年干支（年命）</b>为太极点，看日课四柱与年命之生克合冲，不取生日。本站即按年命立论；填到年月日时者，只为显示四柱、纳音，并在入宅一项参看屋主年干之十神。</p>'
        + '<p>书中又把事主分作四类：<b>造主</b>（竖造阳宅之事主）、<b>修主</b>（修整旧宅之事主）、<b>化命</b>（安葬死者去世那年干支，即亡命）、<b>祭主</b>（安葬值事之人，即祀主）。阳宅以宅主及主妇为主，众主为辅；阴宅以化命为主，祭主次之。</p>'
        + '<p>婚嫁另有主次：<b>「先将女命定利期，次用男命配选日，女命为主要吉利」</b>。故嫁娶、订婚、安床须填男女双方，女方为主、男方为次。</p>'
        + '<p class="note">书中另有一句紧要：「不用行年与姓音。行年就是几十几岁之类，姓音即是五姓修宅。世俗以此两者分吉凶，是错误的，所以不采用。」<b>行年指虚岁，姓音指五姓修宅，皆非年命。</b>本书所用正是出生年之干支（年命），与行年、姓音不同，读者勿混。本站以年命为主，年命之外再填月日时者，可参看箭刃（羊刃）、天罡四煞、屋主十神诸条。</p>'
    },
    {
      title: '相主的六格',
      verse: '相主的要求以其天干为主，或兼论地支，看日课的四柱八字中所构成的格局。',
      body: '<p>书中列六格，皆就日课与主命年干的关系而言：</p>'
        + '<p><b>合官格／合财格</b>——日课天干与主命年干五合。合官者得贵，合财者得富，合而有情。<br>'
        + '<b>比肩格</b>——日课天干与主命年干同气，帮旺相主之身，得力。<br>'
        + '<b>正印格／偏印（枭印）</b>——日课天干生主命年干：异阴阳为正印，生旺相主之身有力（加 8 分）；同阴阳为偏印，书云「喜正印而忌枭印」，只轻加（2 分）。<br>'
        + '<b>长生格</b>——日课地支为主命年干之长生，助旺相主之身。<br>'
        + '<b>临官格</b>——日课地支为主命年干之禄，催旺相主之身。<br>'
        + '<b>禄马贵人格</b>——日课四柱见主命之禄、驿马、天乙贵人，助旺相主之身，施力。</p>'
    },
    {
      title: '相主的禁忌',
      verse: '事主年支切忌日课四支相冲。如果加上天干克命时，则称之为天克地冲，最凶，更忌。四柱四冲中，太岁冲命最凶，月冲次之，日又次之，时冲为轻。',
      body: '<p>书于相主之忌，条例分明：</p>'
        + '<p><b>一、冲命。</b>四柱四冲之中，「太岁冲命最凶，月冲次之，日又次之，时冲为轻」。故本站分级：日柱、时柱之冲逐日成立，入一票否决；年柱、月柱之冲在本年、本月内恒定，只降分并于详情中提示，另将本年封顶于「吉」，不列上吉。</p>'
        + '<p><b>二、天克地冲。</b>地支相冲而天干又克命干者，最凶。</p>'
        + '<p><b>三、箭刃（羊刃）。</b>「凡事主年命羊刃，日课四柱切忌多见；如果羊刃逢冲，更不可用。」</p>'
        + '<p><b>四、天罡四煞</b>（即岁煞）：「修忌宅长，葬忌化命及祭主，吉不能制。」书曰：寅午戌年生人属火，忌于丑年、月、日、时内作甲、乙、庚、辛四山向；申子辰年生人属水，忌于未年、月、日、时内作甲、乙、庚、辛四山向；巳酉丑年生人属金，忌于辰年、月、日、时内作丙、丁、壬、癸四山向；亥卯未年生人属木，忌于戌年、月、日、时内作丙、丁、壬、癸四山向。本站按「命支见辰戌丑未」并参坐山：坐了所忌之四山向，方以天罡论；未填坐山时从宽照判。</p>'
        + '<p><b>五、十神。</b>入宅「忌选屋主的劫财星、伤官、七杀星」。书相主以年干为主，故本站以<b>屋主年干</b>起十神核对。</p>'
        + '<p class="note">书中又云「若冲主命，则断断不可」，并谓「克龙克山克命，刑龙刑山刑命，冲龙冲山冲命，是受众力之搏击也，凶可知矣」。可见相主非点缀，乃造命法之骨干。</p>'
    },
    {
      title: '造命三大原则',
      verse: '补龙、扶山、相主。',
      body: '<p>择吉之法，无非根据地利与值事之人，再考虑天时。天时者，年、月、日、时也。四柱之中，<b>年柱为君，月为相，日为司，时为吏</b>。</p><p>凡选课，以补龙、扶山、相主为体，年、月、日、时之吉星照临为用。体用兼备，乃为上吉之课。</p>'
    },
    {
      title: '三类择日：风水·民俗·半风水',
      verse: '择日分为风水择日、民俗择日、半风水半民俗择日三大类型。（第9页）',
      body: '<p>这是本书开宗明义的分法，也是「要不要看坐山」的总纲：<b>风水、半风水</b>才以坐山、坐向、来龙为要件；<b>纯民俗</b>以当事人年命（主命）为主，不必然用宅之坐向。</p>'
        + '<p><b>风水择日</b>——竖造、动土、修造、安门、安灶、阳宅放水、安葬、破土；入宅之新建与修整后入宅；开业之新厂新店首次。书云「择日是风水择日，按风水择日的宜忌进行，坐向按《二十四山择日》进行」。</p>'
        + '<p><b>半风水半民俗</b>——搬家入宅（以家主年命为核心，兼顾新宅坐向）、避宅出火、宅内安神位与修方催福（书云「安香偏向风水择日为主」）。</p>'
        + '<p><b>民俗择日</b>——开业之例行与奠基、出行求财、购车、上官赴任、入学拜师、立券交易、嫁娶、订婚、安床、满月、升学宴、一般祈福等。书云开业「也属于民俗择日和风水无关」，原厂例行开业与奠基「不考虑坐山」，以老板年命为主。</p>'
        + '<p class="note">书又云「发福全在龙上，坐山其次，向又更次」——纵是风水择日，龙重于山，山重于向。本站已收来龙入首（可选「补龙」）与分金（度数判定入分），读者当知此限。</p>'
    },
    {
      title: '山头与扶山',
      verse: '但看山头并命位，五行生旺好推寻；二要坐向逢三合；山头有煞怎奈何，贵人禄马喜相过，三奇诸德能降煞。',
      body: '<p><b>山头</b>即来龙入首一节及<b>坐山</b>。宅舍入宅不能只排事主八字：新建宅、第一次入宅、新修整后入宅当按<b>风水择日</b>，搬家入宅为<b>半风水半民俗择日</b>，皆须看宅之坐向。</p>'
        + '<p><b>一、不可硬克、不可冲山。</b>「坐山原不可克制，可克则克倒坐山矣」「山头有杀，只可用化解而不可用制」；「其余各山最忌支冲，灾忌天干克山」。惟<b>辰戌丑未四墓之山「不冲则不开」</b>，一字冲无忌，冲多则破。</p>'
        + '<p><b>二、三合补山。</b>书例：「亥龙作亥山巳向，只用酉丑金局以生亥龙就行，加巳字则冲破亥山」——取同气局或生山局补之，冲山之字不作补。</p>'
        + '<p><b>三、化解。</b>「山头有煞怎奈何，贵人禄马喜相过；三奇诸德能降煞」：乙丙丁三奇、天德月德岁德、天乙贵人、禄、驿马到山，可以降煞；「不犯山家三煞」。</p>'
        + '<p class="note">本站按二十四山正五行逐日判冲山、克山、刑害、三合补山、山家三煞与化解；<b>分金</b>填罗盘度数即判定入分，若已选「来龙入首」则可并参「补龙」。</p>'
    },
    {
      title: '选用年要旨',
      verse: '太岁最宜山、坐向、主命三合六合及禄马贵人年份；太岁最忌岁破。（原文节引）',
      body: '<ul><li>年为主君，是太岁的统制者，所选之课其余三柱切忌冲动太岁。</li><li>用年之法，还忌戊己都天、五黄、阴府、三煞等凶煞。</li><li>原则：太岁叠吉则吉，叠凶则凶；大煞避之，中煞制服之，小煞化用之。</li><li>凶煞制化须得当法，若不得法，不如不用更为安稳。</li></ul>'
    },
    {
      title: '选用月要旨',
      verse: '用月既得山家大利之年，又要宜合山家大利之月。',
      body: '<p>月为提纲，是年的相辅。生月、旺月者已得令之月为利无疑；但墓库之月也应纳入旺月看待才对，因为它是三合补山的缘故。</p><p>五行生旺各有所司：<b>木山旺于春天，火山旺夏天，金山旺于秋天，水山旺于冬天，土山旺于四季</b>。相月也属吉月：木山相于冬天，火山相于春天，水山相于秋天，金山相于四季土月。</p>'
    },
    {
      title: '选用日要旨',
      verse: '日干必须要旺相，切忌休囚。……日支要选取与月建相生、相合，不犯冲刑则吉。',
      body: '<ul><li>日干为日课的元神所在，最为重中之重，切忌休囚无气。</li><li>日支要选取与月建相生、相合，不犯冲刑则吉。</li><li>忌三合死地之日：寅午戌月忌酉日，亥卯未月忌午日，申子辰月忌卯日，巳酉丑月忌子日。</li><li>忌冲破之日：日破大凶，日冲月、日冲岁、日冲时也凶，忌用。</li><li>忌十二建中之凶日：<b>破日最凶，必不可犯；建日吉多可用，成日甚吉，收日吉多无妨</b>。</li><li>忌土煞日：辰戌丑未月修作中宫时，忌戊己日。</li></ul>'
    },
    {
      title: '选用时要旨',
      verse: '时为佐使之吏，皆视乎日而用。',
      body: '<p>书云「时为佐使之吏，皆视乎日而用」，又云「时辰是一般的官吏，它是为日子服务的」，故择时须帮扶日辰：或与日干比合，或与日支三合六合，或取日干之长生、禄马贵人，或依季节取贵登天门时、四大吉时、青龙诀吉时。</p><ul><li>忌冲克之时：时冲月令与冲岁君皆凶，大事（造、葬、嫁娶）忌用。</li><li>时破大凶（日支冲时支），时刑次凶，时干克日干为五不遇，次凶。</li><li>日干不旺时，取禄时来补救，即民间所说「卖时禄（顶硬上）」，如甲日寅时、乙日卯时皆吉。</li><li>时辰能帮助日干和四柱者最佳，此为择时的最高境界。</li></ul>'
    },
    {
      title: '入宅总则',
      verse: '新屋入宅与造同，最要窍马大利方。……月破大退及归忌，横天朱雀往亡空。',
      body: '<p>此为《入宅总则》长歌中首尾两联（原歌中间尚有「旧屋分居及移徙……卧室勿稽利不利」等句）。入宅择日分新建入宅与搬家入宅：新建以坐向与家主年命为核心；搬家以家主年命为核心，兼顾新家坐向。</p><ul><li>所选日子不可与全家人的年命相冲刑，书云「尤忌与日柱相刑冲的日子」。</li><li>不要冲坐山、不犯山家三煞。</li><li>忌四废、四离、破日、平日、收日、闭日、四绝、往亡、天瘟、归忌、天贼、地贼、月厌、月破、大耗、小耗、四耗、大流财、小流财、天火、地火等日。</li><li>能选早上者，一般选早上。</li></ul>'
    },
    {
      title: '嫁娶总则',
      verse: '先将女命定利期，次用男命配选日，女命为主要吉利。',
      body: '<p>嫁娶择日，先根据女方年命确定利月：大利月为吉，小利月次吉。妨翁姑、妨父母、妨夫、妨妇之月不吉，但得课中三德三合化解可用。</p><ul><li>忌月厌、往亡、归忌、受死、八专、红沙、四离四绝、杨公忌日。</li><li>日辰切忌冲干支，尤忌冲新娘新郎年命。</li><li>天德、月德可解诸煞；三奇、二德、太阳到方可解。</li></ul>'
    },
    {
      title: '安床总则',
      verse: '安床条例必先知，有气乾坤益后宜。禄马贵人推拱护，官星食神并重施。',
      body: '<ul><li>忌月破、火星、受死、四离四绝、四废，及冲杀刑刃灭子胎。</li><li>新床大忌冲嫁日，旧榻受胎勿妄移。</li><li>安床之日不可与嫁娶之日逢冲：喜事逢三逢五而庆贺，丧事逢七而哭泣。</li><li>有孕妇者，宜查六甲胎神，看十二月六十甲子所值之方道占碍否。</li></ul>'
    },
    {
      title: '安葬三大原则',
      verse: '一以补龙、助旺来龙入首龙为主；二以扶山、助旺坐山兼山分金为主；三以相主、合仙命、旺仙命为主。',
      body: '<p><b>三大忌：一、重日；二、三丧日；三、复日（重丧日）。</b></p><ul><li>重日：每月的巳日、亥日。</li><li>三丧日：春季辰日，夏季未日，秋季戌日，冬季丑日。</li><li>复日（重丧日）：正七连甲庚，二八乙辛当，五冬丁癸是，四十丙壬妨，三六九腊月，戊己是重丧（依《钦定协纪辨方书》双干判定）。</li><li>忌月建、月破、土府、平日、收日、劫煞、灾煞、月煞、月刑、月厌、土符、四废、四穷、四忌、地囊、复日、重日。</li></ul>'
    },
    {
      title: '鉴定日课之法',
      verse: '一看是否补龙，二看是否扶山，三看是否相主。',
      body: '<p><b>补龙</b>：看日课地支是否为来龙的长生、临官、帝旺或墓库之月令位置，或月柱地支与年月日时中合成六合、三合或三会局上是否补龙。</p><p><b>扶山</b>：日课五行入山家五行即生山格扶山；山家得令值旺相，日课的官格、财格、食神子孙格也可属扶山为吉。</p><p><b>相主</b>：日课地支冲事主年命地支为大凶勿用；日课天干冲年命天干，若事主五行克日课日干，则为财星反冲，反而有利。</p>'
    },
    {
      title: '杨公《千金歌》节要',
      verse: '天机妙诀值千金，不用行年与姓音；但看山头并命位，五行生旺好推寻。',
      body: '<p>一要阴阳不混杂，二要坐向逢三合，三要明星入向来，四要帝星当六甲。四中失一还无妨，若是平分便非法。</p><p>山头有煞怎奈何，贵人禄马喜相过；三奇诸德能降煞，吉制凶神发福多。二位尊星宜值月，一气堆干为第一。</p><p>拱禄拱贵喜到山，飞马临方为愈吉；三元合格最为上，四柱喜见财官旺。用支不可有损伤，取干最宜逢健旺。</p>'
    }
  ];

  function renderEssence() {
    var host = $('#essenceList');
    var toc = host.parentNode.querySelector('.ess-toc');
    if (!toc) {
      toc = document.createElement('nav');
      toc.className = 'ess-toc';
      toc.setAttribute('aria-label', '要诀目录');
      host.parentNode.insertBefore(toc, host);
    }
    var th = '';
    ESSENCE.forEach(function (e, i) {
      th += '<a href="#ess-' + i + '" data-ess="' + i + '">' + e.title + '</a>';
    });
    toc.innerHTML = th;
    toc.onclick = function (ev) {
      var a = ev.target.closest('[data-ess]');
      if (!a) return;
      ev.preventDefault();
      var card = document.getElementById('ess-' + a.dataset.ess);
      if (!card) return;
      window.scrollTo({ top: card.getBoundingClientRect().top + window.pageYOffset - 78, behavior: 'smooth' });
    };
    var html = '';
    ESSENCE.forEach(function (e, i) {
      html += '<div class="ess-card" id="ess-' + i + '"><h3>' + e.title + '</h3>'
        + '<p class="verse">' + e.verse + '</p>' + e.body + '</div>';
    });
    host.innerHTML = html;
  }

  /* ---------------- 地址栏状态 ---------------- */
  var hashLock = false;

  function buildHash() {
    if (state.view !== 'pick') return '#' + state.view;
    var q = ['e=' + encodeURIComponent(state.eventId), 'd=' + fmtInput(state.start), 'n=' + state.days];
    var ev = E.BY_ID[state.eventId];
    var needZs = zsNeed(ev);   // 民俗事项不写坐山/来龙参数，避免分享链接带无关状态
    if (state.zsTouched && ev.scenes) q.push('sc=' + state.zsScene);
    if (needZs && state.zsForce) q.push('fz=1');
    if (needZs && state.zuoshan) {
      q.push('s=' + encodeURIComponent(state.zuoshan));
      if (state.zsj.shan) { q.push('j=' + encodeURIComponent(state.zsj.shan)); q.push('jd=' + state.zsj.deg); }
    }
    if (needZs && state.lailong) q.push('lg=' + encodeURIComponent(state.lailong));
    if (state.marryMode === 'naxu') q.push('mm=naxu');
    if (state.graveMode === 'xianming') q.push('gm=xianming');
    if (state.marryDate) q.push('md=' + encodeURIComponent(state.marryDate));
    if (state.resultView === 'cal') q.push('rv=cal');
    if (state.tsOn && state.region) { q.push('ts=1'); q.push('rg=' + encodeURIComponent(state.region)); }
    if (state.drawerIdx >= 0 && state.lastResults[state.drawerIdx]) {
      q.push('day=' + ymd(state.lastResults[state.drawerIdx].info));
    }
    return '#pick?' + q.join('&');
  }

  function syncHash() {
    if (hashLock) return;
    try { history.replaceState(null, '', buildHash()); } catch (e) { }
  }

  function parseHash(h) {
    h = String(h || '').replace(/^#/, '');
    var i = h.indexOf('?');
    var view = i < 0 ? h : h.slice(0, i);
    var q = {};
    if (i >= 0) {
      h.slice(i + 1).split('&').forEach(function (kv) {
        if (!kv) return;
        var p = kv.split('=');
        try {
          q[decodeURIComponent(p[0])] = decodeURIComponent(p.slice(1).join('=') || '');
        } catch (e) { /* 畸形 % 序列：忽略该参数，不白屏 */ }
      });
    }
    if (/^day=/.test(view)) { q.day = view.slice(4); view = 'pick'; }   // 兼容旧链接 #day=YYYY-MM-DD
    if (!view) view = 'pick';
    return { view: view, q: q };
  }

  function syncDateInputs() {
    var s = $('#startDate'), e = $('#endDate');
    if (s) s.value = fmtInput(state.start);
    if (e) e.value = fmtInput(endDateOf());
    $$('#rangeSeg button').forEach(function (x) {
      x.classList.toggle('on', +x.dataset.days === state.days);
    });
  }

  function applyHash() {
    var o = parseHash(location.hash), q = o.q;
    // 未知 view/锚点（如要诀目录 #ess-0）直接忽略：不重置状态、不重算、不改写 hash
    if (['today', 'pick', 'tables', 'essence', 'about'].indexOf(o.view) < 0) return false;
    hashLock = true;
    try {
      if (q.e && E.BY_ID[q.e] && q.e !== state.eventId) {
        state.eventId = q.e;
        bindBirthsFor(currentKind());
      }
      if (q.d != null) {
        var dt0 = parseDateStr(q.d);
        if (!dt0) {
          showRangeNotice('链接中的起始日期无效，已忽略。');
        } else {
          var cld = clampDate(dt0);
          state.start = cld.date;
          if (cld.clamped) showRangeNotice('链接中的起始日期超出 1900–2100 年范围，已钳制到边界日期。');
        }
      }
      if (q.n != null && isFinite(+q.n) && +q.n >= 1) {
        state.days = Math.min(366, Math.max(1, Math.floor(+q.n)));
        if (+q.n > 366) showRangeNotice('择日范围最长 366 天，已截取前 366 天。');
      }
      if (q.s && Q.WX_OF[q.s]) state.zuoshan = q.s;
      if (q.j && Q.WX_OF[q.j]) state.zsj.shan = q.j;
      if (q.lg && Q.WX_OF[q.lg]) state.lailong = q.lg;
      if (q.mm === 'naxu' || q.mm === 'normal') state.marryMode = q.mm;
      if (q.gm === 'xianming' || q.gm === 'huaming') state.graveMode = q.gm;
      if (q.md != null) {
        var md0 = parseDateStr(q.md);
        if (md0) state.marryDate = fmtInput(clampDate(md0).date);
        // 非法嫁娶日（含 2026-02-31 式滚动日期）直接忽略
      }
      if (q.jd != null && q.jd !== '') state.zsj.deg = Math.max(0, Math.min(15, +q.jd || 0));
      if (q.sc && E.ZS_SCENE[q.sc]) { state.zsScene = q.sc; state.zsTouched = true; }
      // 缺失参数一律保留现值（语义统一），只有链接里写明的才覆盖
      if (q.fz != null) state.zsForce = q.fz === '1';
      if (q.rv === 'cal') state.resultView = 'cal';
      else if (q.rv === 'list') state.resultView = 'list';
      if (q.rg != null && validRegion(q.rg)) state.region = q.rg;
      else if (q.rg === '') state.region = '';
      // 非法地区忽略，保留原地区
      if (q.ts != null) state.tsOn = (q.ts === '1' && !!state.region);
      if (state.tsOn) applyAllClocks(false);   // 打开分享链接不落盘改写本机主命

      buildEvents();
      buildZmForm(E.BY_ID[state.eventId]);
      buildZsForm(E.BY_ID[state.eventId]);
      syncDateInputs();
      $('#tsOn').checked = state.tsOn;
      $('#tsRegion').value = state.region || '';
      calc();
      if (q.day != null) {
        var dd0 = parseDateStr(q.day);
        if (dd0) {
          var ddc = clampDate(dd0).date;
          openDate(ddc.getFullYear(), ddc.getMonth() + 1, ddc.getDate());
        }
      } else {
        closeDrawer();
      }
      if (o.view !== state.view) switchView(o.view);
    } finally { hashLock = false; }
    syncHash();
    return true;
  }

  /* ---------------- 视图切换 ---------------- */
  function switchView(v) {
    state.view = v;
    $$('.view').forEach(function (s) { s.classList.toggle('active', s.id === 'view-' + v); });
    $$('#nav button').forEach(function (b) { b.classList.toggle('active', b.dataset.view === v); });
    if (v === 'today') renderToday();
    if (v === 'tables' && !$('#tableWrap').innerHTML) renderTable('lucky');
    if (v === 'essence' && !$('#essenceList').innerHTML) renderEssence();
    syncHash();
    window.scrollTo(0, 0);
  }

  /* ============================================================
   * v13：今日黄历 / 择日报告 / 跨年扫描
   * ============================================================ */

  /* ---------- 5) 今日黄历 ---------- */
  function renderToday() {
    var host = $('#todayHost');
    if (!host) return;
    var d = clampDate(state.todayDate).date;
    state.todayDate = d;
    var info = C.dayInfo(d);
    if (!info) { host.innerHTML = '<div class="empty-state"><p>此日超出可推演范围。</p></div>'; return; }
    var ss = S.evaluate(info);
    var ds = ymd(info), fav = isFav(ds);
    var ev = E.BY_ID[state.eventId];
    // 宜忌：二十八类逐项评分汇总（不合主命坐山，通例总览）
    var yi = [], ji = [];
    E.EVENTS.forEach(function (e2) {
      try {
        var sc = E.scoreDay(e2, info, ss, null, null, {});
        if (sc.grade >= 4 && !sc.veto.length) yi.push(e2.name);
        else if (sc.veto.length || sc.grade <= 2) ji.push(e2.name);
      } catch (err) { }
    });
    var hourLayer = analyzeHourLayer(info, []);
    var hoursHtml = hourLayer.map(function (hl) {
      return '<div class="hour ' + hourClass(hl.score) + '" title="'
        + escapeHtml(hl.notes.join('；') || '无特殊') + '">'
        + '<div class="h-zhi">' + C.ZHI[hl.zhi] + '时　' + hl.name + '</div>'
        + '<div class="h-range">' + hl.range + '</div>'
        + '<div class="h-level">' + hourLevel(hl.score)
        + ' <span class="h-score">' + hl.score + '分</span></div></div>';
    }).join('');
    host.innerHTML =
      '<div class="today-nav">'
      + '<button type="button" class="btn-cmp" data-td="-1">‹ 前一日</button>'
      + '<button type="button" class="btn-cmp" data-td="0">回到今天</button>'
      + '<button type="button" class="btn-cmp" data-td="1">后一日 ›</button>'
      + '<input type="date" id="todayPick" value="' + ds + '" min="1900-02-01" max="2100-11-30" aria-label="选择日期">'
      + '<button type="button" class="btn-cmp' + (fav ? ' on' : '') + '" data-tdfav="1" aria-pressed="' + fav + '">'
      + (fav ? '★ 已收藏' : '☆ 收藏此日') + '（' + escapeHtml(ev.name) + '）</button>'
      + '</div>'
      + '<div class="today-card">'
      + '<div class="today-date">' + info.y + ' 年 ' + info.m + ' 月 ' + info.d + ' 日<small>星期' + WEEK[info.weekday] + '</small></div>'
      + '<div class="today-lunar">农历 ' + info.lunar.monthName + info.lunar.dayName
      + '　·　' + info.gz.year.name + '年　' + info.gz.month.name + '月　' + info.gz.day.name + '日</div>'
      + '<div class="today-meta"><span>建除 <b>' + info.jianchu.name + '日</b></span>'
      + '<span>' + info.huanghei.name + (info.huanghei.isHuang ? '（黄道吉神）' : '（黑道凶神）') + '</span>'
      + '<span>' + chongShaHtml(info) + '</span>'
      + '<span>旬空 <b>' + info.xunkong.join('') + '</b></span>'
      + '<span>日干' + C.GAN[info.gz.day.gan] + '（' + info.dayWx + '）' + info.dayState + '于' + C.ZHI[info.monthZhi] + '月</span>'
      + '<span>节气 ' + info.solarTerm.name + ' ' + info.solarTerm.m + '/' + info.solarTerm.d
      + ' → ' + info.nextSolarTerm.name + ' ' + info.nextSolarTerm.m + '/' + info.nextSolarTerm.d + '</span>'
      + (termDayNote(info) ? '<span class="term-chip">' + escapeHtml(termDayNote(info)) + '</span>' : '')
      + '</div>'
      + '<div class="today-yiji"><div class="ty yi"><b>宜</b><span>' + (yi.length ? yi.join('、') : '诸事平平') + '</span></div>'
      + '<div class="ty ji"><b>忌</b><span>' + (ji.length ? ji.join('、') : '无大忌') + '</span></div></div>'
      + '<div class="sha-groups">'
      + '<div class="sha-row lucky"><span class="sr-label">吉神</span><span class="sr-items">'
      + (ss.lucky.length ? ss.lucky.map(function (o) { return '<span class="sha-pill l">' + o.name + '</span>'; }).join('') : '<span class="micro">（无）</span>')
      + '</span></div>'
      + '<div class="sha-row bad"><span class="sr-label">凶煞</span><span class="sr-items">'
      + (ss.unlucky.length ? ss.unlucky.map(function (o) { return '<span class="sha-pill b' + o.level + '">' + o.name + '</span>'; }).join('') : '<span class="micro">（无）</span>')
      + '</span></div></div>'
      + '<h4 class="today-h">十 二 时 辰</h4><div class="hours">' + hoursHtml + '</div>'
      + '<p class="micro">宜忌为二十八类用事通例评分汇总，未合主命、坐山；婚嫁、入宅、安葬等大事请到「择日」页填主命坐山推演。收藏归入当前事项「' + escapeHtml(ev.name) + '」候选日。</p>'
      + '</div>';
    host.onclick = function (e) {
      var b = e.target.closest('[data-td]');
      if (b) {
        var n = +b.dataset.td;
        if (n === 0) state.todayDate = new Date(today.getTime());
        else { var nd = new Date(state.todayDate.getTime()); nd.setDate(nd.getDate() + n); state.todayDate = clampDate(nd).date; }
        renderToday(); return;
      }
      if (e.target.closest('[data-tdfav]')) { toggleFav(ds); renderToday(); render(); }
    };
    var pick = $('#todayPick');
    if (pick) pick.addEventListener('change', function () {
      var d0 = parseDateStr(pick.value);
      if (d0) { state.todayDate = clampDate(d0).date; renderToday(); }
    });
  }

  /* ---------- 6) 旧主命档案迁移（v13.1 起恢复手动输入） ----------
     v13 曾有主命档案多套；现已删除。若本机 births 为空而旧档案有数据，
     把当前档案迁回 births/zuoshan/tsolar 后删旧键，不丢数据。 */
  function cleanLegacyData(o) {
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    var births = blankMap();
    if (o.births && typeof o.births === 'object') {
      ['work', 'house', 'grave', 'marry'].forEach(function (k) {
        if (Array.isArray(o.births[k])) births[k] = o.births[k].slice(0, 12).map(cleanBirth).filter(function (b) { return !!b; });
      });
    }
    var zs = { house: {}, grave: {} };
    if (o.zuoshan && typeof o.zuoshan === 'object') {
      ['house', 'grave'].forEach(function (k) {
        var v = o.zuoshan[k];
        if (!v || typeof v !== 'object' || Array.isArray(v)) return;
        zs[k] = {
          shan: Q.SHAN24.indexOf(v.shan) >= 0 ? v.shan : '',
          jian: Q.SHAN24.indexOf(v.jian) >= 0 ? v.jian : '',
          lailong: Q.SHAN24.indexOf(v.lailong) >= 0 ? v.lailong : '',
          scene: (v.scene && E.ZS_SCENE[v.scene]) ? v.scene : null,
          deg: (typeof v.deg === 'number' && isFinite(v.deg)) ? Math.max(0, Math.min(15, Math.round(v.deg))) : 7,
          touched: !!v.touched, force: !!v.force,
          fj: (typeof v.fj === 'number' && isFinite(v.fj) && v.fj >= 0 && v.fj <= 360) ? v.fj : null
        };
      });
    }
    var ts = { on: false, region: '', lon: null };
    if (o.tsolar && typeof o.tsolar === 'object') {
      ts.region = validRegion(o.tsolar.region) ? o.tsolar.region : '';
      ts.lon = (typeof o.tsolar.lon === 'number' && isFinite(o.tsolar.lon) && o.tsolar.lon >= 73 && o.tsolar.lon <= 135) ? o.tsolar.lon : null;
      ts.on = !!o.tsolar.on && (!!ts.region || ts.lon != null);
    }
    return { births: births, zuoshan: zs, tsolar: ts };
  }
  function migrateLegacyProfiles() {
    var raw = null;
    try { raw = localStorage.getItem(PROFILE_KEY); } catch (e) { }
    if (!raw) return;
    try {
      var birthsEmpty = true;
      try {
        var bo = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
        if (bo) ['work', 'house', 'grave', 'marry'].forEach(function (k) {
          if (Array.isArray(bo[k]) && bo[k].length) birthsEmpty = false;
        });
      } catch (e) { }
      if (birthsEmpty) {
        var o = JSON.parse(raw);
        var list = (o && Array.isArray(o.list)) ? o.list.filter(function (p) { return p && p.data; }) : [];
        var cur = list.filter(function (p) { return String(p.id) === String(o.active); })[0] || list[0];
        var d = cur ? cleanLegacyData(cur.data) : null;
        if (d) {
          localStorage.setItem(LS_KEY, JSON.stringify(d.births));
          localStorage.setItem(ZS_KEY, JSON.stringify(d.zuoshan));
          localStorage.setItem(TS_KEY, JSON.stringify(d.tsolar));
        }
      }
    } catch (e) { }
    try { localStorage.removeItem(PROFILE_KEY); } catch (e) { }
  }

  /* ---------- 7) 择日报告（新窗口打印/PDF） ---------- */
  function reportHtml() {
    var ev = E.BY_ID[state.eventId];
    var sorted = state.lastResults.slice().sort(function (a, b) { return b.sc.score - a.sc.score; });
    var top = sorted.filter(function (r) { return r.sc.grade >= 4 && !r.sc.veto.length; }).slice(0, 6);
    if (top.length < 6) top = sorted.slice(0, 6);
    var zmTxt = state.lastZmList.length
      ? state.lastZmList.map(function (p) { return p.name + ' ' + p.pillarText + '（' + p.nayin + '，属' + p.animal + '）'; }).join('；')
      : '未填主命（只按日课本身推演）';
    var zsTxt = state.lastZs ? ('坐' + state.lastZs.shan + '向' + state.lastZs.xiang + '，山宫' + state.lastZs.gongName + '，正五行' + state.lastZs.wx) : '未选坐山';
    function dayBlock(r, rank) {
      var info = r.info, sc = r.sc;
      var hl = analyzeHourLayer(info, state.lastZmList);
      var bestH = hl.filter(function (x) { return x.score >= 70; });
      return '<section class="day"><h3>' + rank + '　' + info.y + ' 年 ' + info.m + ' 月 ' + info.d + ' 日 星期' + WEEK[info.weekday]
        + '　<span class="score">' + sc.score + ' 分 · ' + sc.label + '</span></h3>'
        + '<p>农历 ' + info.lunar.monthName + info.lunar.dayName + '　' + info.gz.year.name + '年 ' + info.gz.month.name + '月 ' + info.gz.day.name + '日'
        + '　建除' + info.jianchu.name + '日　' + info.huanghei.name + (info.huanghei.isHuang ? '（黄道）' : '（黑道）')
        + '　冲' + info.chong.chongAnimal + '煞' + info.chong.sha + '　旬空' + info.xunkong.join('') + '</p>'
        + (sc.veto.length ? '<p class="veto">犯忌：' + escapeHtml(sc.veto.join('、')) + '</p>' : '')
        + '<ul>' + sc.reasons.map(function (x) {
            return '<li class="' + (x.t === 'good' ? 'g' : 'b') + '"><b>' + escapeHtml(x.k) + '</b> ' + escapeHtml(x.d || '') + '</li>';
          }).join('') + '</ul>'
        + (bestH.length ? '<p><b>吉时</b>：' + bestH.map(function (x) {
            return C.ZHI[x.zhi] + '时（' + x.name + ' ' + x.score + '分' + (x.notes.length ? '，' + escapeHtml(x.notes.join('；')) : '') + '）';
          }).join('；') + '</p>' : '<p>吉时：无突出吉时，避开冲日、冲命之时即可。</p>')
        + '</section>';
    }
    var ranks = ['首选日', '备选一', '备选二', '备选三', '备选四', '备选五'];
    return '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><title>择日报告 · ' + escapeHtml(ev.name) + '</title>'
      + '<style>body{font-family:"Noto Serif SC","Songti SC","SimSun",serif;color:#3a3428;max-width:820px;margin:24px auto;padding:0 20px;line-height:1.75}'
      + 'h1{color:#8c2b22;font-size:26px;border-bottom:3px double #8c2b22;padding-bottom:10px}'
      + 'h2{font-size:18px;margin-top:26px}h3{font-size:16px;margin:0 0 6px}.score{color:#8c2b22}'
      + '.day{border:1px solid #ddd2ba;border-radius:4px;padding:14px 18px;margin:14px 0;break-inside:avoid}'
      + 'ul{margin:6px 0;padding-left:20px}li.g b{color:#4a6b4f}li.b b{color:#8c2b22}.veto{color:#8c2b22;font-weight:bold}'
      + '.meta{background:#f7f1e3;padding:12px 18px;border-radius:4px}.foot{color:#857d6c;font-size:13px;margin-top:30px;border-top:1px solid #ddd2ba;padding-top:10px}'
      + '.noprint{margin:16px 0}button{font:inherit;padding:8px 22px;background:#8c2b22;color:#fff8ef;border:0;border-radius:3px;cursor:pointer}'
      + '@media print{.noprint{display:none}body{margin:0}}@page{margin:16mm 14mm}</style></head><body>'
      + '<h1>择日报告 · 为「' + escapeHtml(ev.name) + '」择日</h1>'
      + '<div class="noprint"><button onclick="window.print()">打印／存为 PDF</button></div>'
      + '<div class="meta"><p><b>择日范围</b>：' + fmt(state.start) + ' 起 ' + state.days + ' 日内（至 ' + fmt(endDateOf()) + '）</p>'
      + '<p><b>主命</b>：' + escapeHtml(zmTxt) + '</p>'
      + '<p><b>坐山</b>：' + escapeHtml(zsTxt) + (state.lailong ? '　来龙 ' + escapeHtml(state.lailong) + '龙入首' : '') + '</p>'
      + '<p><b>可用吉日</b>：' + state.lastResults.filter(function (r) { return r.sc.grade >= 4; }).length + ' / ' + state.lastResults.length + ' 天</p></div>'
      + '<h2>首选与备选</h2>'
      + (top.length ? top.map(function (r, i) { return dayBlock(r, ranks[i] || ('备选' + i)); }).join('') : '<p>此范围内无可用吉日，建议放宽范围。</p>')
      + '<h2>注意事项</h2><p>' + ev.tip + '</p>'
      + '<p><b>宜</b>：' + escapeHtml(ev.yi.slice(0, 14).join('、')) + '<br><b>忌</b>：' + escapeHtml(ev.ji.slice(0, 14).join('、')) + '</p>'
      + '<div class="foot">口径注：本站依《择吉一本通》正五行择日（补龙、扶山、相主）推演；原书与《钦定协纪辨方书》等权威出入处以权威为准（如杨公忌经《辨讹》驳斥，仅作民俗提示）。'
      + '评分分值与分级为代码量化设定，原书仅有定性原则；补龙、扶山、相主日评分判年月日三柱，时辰另判。节气按交节时刻（北京时间）切换。'
      + '本报告由择吉一本通（wofoshanren.github.io/zeji）生成，' + APP_VERSION + '，仅供参看，不能替代择日师现场推算。</div>'
      + '</body></html>';
  }
  function openReport() {
    if (!state.lastResults.length) { showRangeNotice('暂无结果，先开始择日再生成报告。'); return; }
    var html = reportHtml();
    var w = null;
    try { w = window.open('', '_blank'); } catch (e) { }
    if (w && w.document) {
      w.document.open(); w.document.write(html); w.document.close();
    } else {
      downloadBlob(new Blob(['\ufeff' + html], { type: 'text/html;charset=utf-8' }),
        '择日报告-' + E.BY_ID[state.eventId].name + '-' + todayStr() + '.html');
      showRangeNotice('浏览器拦截了新窗口，报告已下载为 HTML 文件，打开后可打印存 PDF。');
    }
  }

  /* ---------- 8) 跨年扫描（未来三年最佳，分块异步） ---------- */
  function scanPanelHtml() {
    var sc = state.scan;
    if (!sc || sc.eventId !== state.eventId) return '';
    var ev = E.BY_ID[state.eventId];
    var h = '<div class="scan-panel"><div class="scan-head"><b>未来三年最佳 · ' + escapeHtml(ev.name) + '</b>'
      + '<span>' + (sc.done < sc.total ? ('扫描中 ' + sc.done + ' / ' + sc.total + ' 天…') : ('已扫 ' + sc.total + ' 天，Top ' + sc.rows.length)) + '</span></div>';
    if (sc.rows.length) {
      h += '<div class="scan-list">' + sc.rows.map(function (r, i) {
        var info = r.info;
        return '<button type="button" class="scan-row" data-scan-date="' + ymd(info) + '">'
          + '<span class="scan-rank">' + (i + 1) + '</span>'
          + '<span class="scan-date">' + info.y + ' 年 ' + info.m + ' 月 ' + info.d + ' 日<small>周' + WEEK[info.weekday] + '　'
          + info.lunar.monthName + info.lunar.dayName + '　' + info.gz.day.name + '日　' + info.jianchu.name + '日</small></span>'
          + '<span class="scan-tags">' + gmTags(r.sc, 3) + '</span>'
          + gradePill(r.sc.grade, r.sc.label)
          + '<span class="scan-score"><b>' + r.sc.score + '</b> 分</span></button>';
      }).join('') + '</div>';
    } else if (sc.done >= sc.total) {
      h += '<p class="micro">未来三年无可用吉日（上吉／吉且无一票否决），可调整主命或坐山再扫。</p>';
    }
    return h + '</div>';
  }
  function startScan() {
    var ev = E.BY_ID[state.eventId];
    var list = currentZmList();
    var kind = ev.zm ? ev.zm.kind : 'work';
    var start = new Date(today.getTime());
    var total = 1096; // 约三年（含闰日）
    var maxTotal = Math.round((MAX_DATE - start) / 86400000) + 1;
    if (total > maxTotal) total = Math.max(1, maxTotal);
    var scan = { eventId: ev.id, rows: [], done: 0, total: total };
    state.scan = scan;
    render();
    var d = new Date(start.getTime());
    function chunk() {
      if (state.scan !== scan) return; // 已被新扫描/换事项取代
      var n = 0;
      while (scan.done < scan.total && n < 274) { // 每块约九个月，避免卡死
        var r = scoreOneDay(ev, list, kind, d);
        if (r.sc.grade >= 4 && !r.sc.veto.length) {
          scan.rows.push(r);
          scan.rows.sort(function (a, b) { return b.sc.score - a.sc.score; });
          if (scan.rows.length > 10) scan.rows.length = 10;
        }
        d = new Date(d.getTime()); d.setDate(d.getDate() + 1);
        scan.done++; n++;
      }
      if (scan.done < scan.total) {
        var sh = document.querySelector('.scan-head span');
        if (sh) sh.textContent = '扫描中 ' + scan.done + ' / ' + scan.total + ' 天…';
        setTimeout(chunk, 0);
      } else render();
    }
    setTimeout(chunk, 0);
  }

  /* ---------------- 初始化 ---------------- */
  function openDate(y, m, d) {
    var probe = new Date(y, m - 1, d);
    if (probe.getFullYear() !== y || probe.getMonth() !== m - 1 || probe.getDate() !== d) return;
    var cl = clampDate(probe);
    y = cl.date.getFullYear(); m = cl.date.getMonth() + 1; d = cl.date.getDate();
    switchView('pick');
    var idx = -1;
    state.lastResults.forEach(function (r, i) {
      if (r.info.y === y && r.info.m === m && r.info.d === d) idx = i;
    });
    if (idx < 0) {
      state.start = new Date(y, m - 1, d);
      var inp = $('#startDate');
      inp.value = y + '-' + pad(m) + '-' + pad(d);
      var inpEnd = $('#endDate');
      if (inpEnd) inpEnd.value = fmtInput(endDateOf());
      calc();
      state.lastResults.forEach(function (r, i) {
        if (r.info.y === y && r.info.m === m && r.info.d === d) idx = i;
      });
    }
    if (idx >= 0) openDrawer(idx);
  }

  function init() {
    migrateLegacyProfiles();
    state.birthMap = loadBirths();
    bindBirthsFor(currentKind());
    state.zsMap = loadZs();
    bindZsFor(zsBucket());
    state.favs = loadFavs();
    loadTs();
    buildEvents();
    buildZmForm(E.BY_ID[state.eventId]);
    buildZsForm(E.BY_ID[state.eventId]);
    buildDate();
    initTsControls();
    initNoSave();

    $('#nav').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b) switchView(b.dataset.view);
    });

    $('#tblSwitch').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      $$('#tblSwitch button').forEach(function (x) { x.classList.toggle('on', x === b); });
      renderTable(b.dataset.tbl);
    });

    var tblSearch = $('#tblSearch');
    if (tblSearch) tblSearch.addEventListener('input', function () { filterTable(tblSearch.value); });

    /* 抽屉打开时 Ctrl+P 只印抽屉内容 */
    window.addEventListener('beforeprint', function () {
      if ($('#drawer').classList.contains('on')) document.body.classList.add('printing-drawer');
    });
    window.addEventListener('afterprint', function () {
      document.body.classList.remove('printing-drawer');
    });

    /* PWA：注册 service worker（file:// 协议与不支持时跳过）；新版就绪提示刷新 */
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      var swReloaded = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (swReloaded) return; swReloaded = true;
        var bar = document.createElement('div');
        bar.className = 'sw-update'; bar.setAttribute('role', 'status');
        bar.innerHTML = '新版本可用 <button type="button">点击刷新</button>';
        bar.querySelector('button').addEventListener('click', function () { location.reload(); });
        document.body.appendChild(bar);
      });
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').then(function (reg) {
          if (reg && reg.update) reg.update().catch(function () { });
        }).catch(function () { });
      });
    }

    $('#btnCalc').addEventListener('click', function () {
      calc();
      switchView('pick');
    });

    $('#drawerBody').addEventListener('click', function (e) {
      var hb = e.target.closest('[data-hour]');
      if (!hb || state.drawerIdx < 0) return;
      var hz = +hb.dataset.hour;
      openDrawer(state.drawerIdx, state.drawerHour === hz ? -1 : hz);
    });
    $('#drawerClose').addEventListener('click', closeDrawer);
    $('#overlay').addEventListener('click', closeDrawer);
    $('#drawerNav').addEventListener('click', function (e) {
      if (e.target.closest('[data-favdraw]')) {
        var r = state.lastResults[state.drawerIdx];
        if (r) { toggleFav(ymd(r.info)); render(); openDrawer(state.drawerIdx); }
        return;
      }
      if (e.target.closest('[data-dvprint]')) { printDay(); return; }
      var b = e.target.closest('[data-dv]');
      if (!b || b.disabled) return;
      stepDrawer(+b.dataset.dv);
    });
    $('#cmpClose').addEventListener('click', closeCompare);
    $('#cmpOverlay').addEventListener('click', closeCompare);
    $('#cmpBody').addEventListener('click', function (e) {
      if (e.target.closest('[data-ics]')) { exportFavsIcs(); return; }
      var b = e.target.closest('[data-cmp-del]');
      if (!b) return;
      toggleFav(b.getAttribute('data-cmp-del'));
      renderCompare();
      render();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeDrawer(); closeCompare(); return; }
      /* 抽屉焦点陷阱：打开时 Tab 只在抽屉内循环 */
      if (e.key === 'Tab' && $('#drawer').classList.contains('on')) {
        var f = $$('#drawer button, #drawer a[href], #drawer input, #drawer select, #drawer textarea, #drawer [tabindex]')
          .filter(function (el) { return !el.disabled && el.tabIndex >= 0 && el.offsetParent !== null; });
        if (!f.length) { e.preventDefault(); return; }
        var first = f[0], last = f[f.length - 1], act = document.activeElement;
        if (e.shiftKey && (act === first || !$('#drawer').contains(act))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (act === last || !$('#drawer').contains(act))) { e.preventDefault(); first.focus(); }
        return;
      }
      if ($('#cmpPanel').classList.contains('on')) return;
      if (!$('#drawer').classList.contains('on')) return;
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement && document.activeElement.tagName || '')) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepDrawer(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); stepDrawer(1); }
    });

    var clearBtn = $('#btnClearLocal');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!window.confirm('清除本机保存的主命、坐山、候选日与真太阳时地区？此操作不可恢复。')) return;
        [LS_KEY, ZS_KEY, FAV_KEY, TS_KEY, PROFILE_KEY].forEach(function (k) {
          try { localStorage.removeItem(k); } catch (e) { }
        });
        state.birthMap = blankMap();
        bindBirthsFor(currentKind());
        state.zsMap = { house: {}, grave: {} };
        if (state.noSave) {
          state.noSaveSnapshot = { birthMap: blankMap(), zsMap: { house: {}, grave: {} },
            tsOn: false, region: '', longitude: null, lateZi: false };
        }
        bindZsFor(zsBucket());
        state.favs = {};
        state.tsOn = false;
        state.lateZi = false;
        var lzEl = $('#lateZiOn'); if (lzEl) lzEl.checked = false;
        state.region = '';
        state.longitude = null;
        $('#tsOn').checked = false;
        $('#tsRegion').value = '';
        syncLonControls();
        buildZmForm(E.BY_ID[state.eventId]);
        buildZsForm(E.BY_ID[state.eventId]);
        showRangeNotice('已清除本机保存资料。');
        calc();
      });
    }

    if ((location.hash || '').length > 1) { if (!applyHash()) calc(); }
    else calc();

    // 前进/后退与手动改地址栏时同步
    window.addEventListener('hashchange', function () { applyHash(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

