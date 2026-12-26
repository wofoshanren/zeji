/* ============================================================
 * events.js（注：鸣吠/四忌/时德/四相/吉期/官日/五合/续世/要安 9 星，原书仅列星名、未附起例，依通行本《钦定协纪辨方书》补入）
 * 原注释: — 事项宜忌与日课评分
 * 事项分类与宜忌条目依据《择吉一本通》第二章「各种择日」各节，
 * 评分权重依第三、六章「选课要旨」「鉴定日课」的取舍原则量化。
 * ============================================================ */
(function (global) {
  'use strict';

  var C = global.ZeCalendar;

  var COMMON_YI = ['天德', '月德', '天德合', '月德合', '三合', '六合', '天赦', '天愿', '月恩', '天恩',
    '岁德', '岁德合', '阳贵人', '阴贵人', '岁支德', '天喜'];
  var COMMON_JI = ['月破', '岁破', '四离', '四绝', '四废', '四穷', '杨公忌', '月厌', '月刑', '月害', '受死', '往亡',
    '归忌', '红沙', '月忌', '八专'];

  function merge(a, b) { return a.concat(b.filter(function (x) { return a.indexOf(x) < 0; })); }

  var EVENTS = [
    /* ---------------- 事业财运 ---------------- */
    {
      id: 'kaiye', name: '开业', cat: '事业', glyph: '开',
      desc: '新店开张、新厂开工、公司开幕。首次开业须兼顾坐山与老板年命，年年例行开业只看老板年命。',
      yi: merge(COMMON_YI, ['生气', '天富', '极富', '天财', '八宅天财', '月财', '母仓', '五富', '驿马', '金堂', '圣心', '益后', '阳德', '阴德', '岁禄', '进禄', '进贵']),
      ji: merge(COMMON_JI, ['流财煞', '大耗', '小耗', '四耗', '四穷', '五离', '月劫煞', '月煞', '月灾煞', '五鬼', '大流财', '小流财', '天贼', '地贼', '真灭没', '月建']),
      jcYi: ['成', '开', '满'], jcJi: ['破', '闭', '平', '收'],
      veto: ['月破', '岁破', '四离', '四绝', '月厌', '受死', '流财煞', '大耗'],
      tip: '择天恩、月恩、月财、母仓、生气、天富、极富、天财、五富、天德、月德、天乙贵人等日为吉；以老板年命天财星择日为妙。书又云开业忌「十二建星平收破闭日」，且忌大耗、小耗、岁破、四穷、四离四绝。'
    },
    {
      id: 'qiucai', name: '出行求财', cat: '事业', glyph: '行',
      desc: '远行、出差、谈生意、讨债、赴外地办事。',
      yi: merge(COMMON_YI, ['驿马', '天马', '五富', '天财', '月财', '进禄', '解神']),
      ji: merge(COMMON_JI, ['往亡', '流财煞', '大耗', '真灭没', '天兵', '赤口', '四穷', '旬空']),
      jcYi: ['满', '成', '开'], jcJi: ['破', '收', '闭'],
      veto: ['月破', '岁破', '往亡', '四离', '四绝'],
      special: ['chikou'],
      badGan: ['戊', '己'],
      badLunarDay: [15],
      tip: '宜天德、月德、天德合、月德合、天恩、月恩及建除之满、成、开日；忌赤口、咸池、空亡、三煞、月刑、月害、月厌、四废、四穷及破收闭日，并忌每月十五与戊己日。'
    },
    {
      id: 'gouche', name: '购车提车', cat: '事业', glyph: '车',
      desc: '买车、提车、上牌、新车首次上路。',
      yi: merge(COMMON_YI, ['驿马', '天马', '五富', '金堂', '五合']),
      ji: merge(COMMON_JI, ['受死', '丧车', '五不归']),
      jcYi: ['开', '除', '定', '执', '成'], jcJi: ['破'],
      veto: ['月破', '岁破', '受死', '丧车', '五不归'],
      special: ['sangche', 'wugui'],
      tip: '书云提车「不能用车主的生日提车」，以车主年命为核心；宜天月二德（合）、六合、三合、五合、五富及建除之开、除、定、执、成日。忌丧车日、五不归日、岁破、月破、月忌、受死，及冲车主年命、车主三煞、天罡四煞。'
    },
    {
      id: 'shangguan', name: '上官赴任', cat: '事业', glyph: '仕',
      desc: '就职、上任、升迁报到、赴任履新。',
      yi: merge(COMMON_YI, ['驿马', '天马', '阳德', '圣心', '岁禄', '四相', '时德', '吉期', '官日']),
      ji: merge(COMMON_JI, ['往亡', '天牢', '月厌']),
      jcYi: ['建', '开'], jcJi: ['破', '平', '收', '满', '闭'],
      veto: ['月破', '岁破', '往亡', '天牢'],
      tip: '宜天德、月德、天德合、月德合、天赦、天愿、天恩、月恩、四相、时德、吉期日、官日及建除之建、开日；忌三煞、月刑、月厌、四废、往亡及建除之破、平、收、满、闭日。'
    },
    {
      id: 'licai', name: '立券交易', cat: '事业', glyph: '券',
      desc: '签约、立合同、买卖成交、大宗交易。',
      yi: merge(COMMON_YI, ['五富', '天财', '月财', '金堂', '阳德', '母仓', '进禄', '五合']),
      ji: merge(COMMON_JI, ['大耗', '小耗', '四耗', '流财煞', '天牢', '朱雀', '四穷', '五离', '赤口']),
      jcYi: ['执', '成', '收'], jcJi: ['平', '破', '危'],
      veto: ['月破', '岁破', '大耗', '四耗', '流财煞'],
      special: ['chikou'],
      badGan: ['戊', '己'],
      tip: '书云立券交易宜天愿、三合、六合、五富、五合日，及建除之执、成、收日；忌日破、三煞、月刑、月害、月厌、四废、四穷、戊己日及建除之平、破、危日。'
    },

    /* ---------------- 婚育家庭 ---------------- */
    {
      id: 'jiaqu', name: '嫁娶', cat: '婚育', glyph: '嫁',
      desc: '结婚、迎娶、办喜宴。以女命为主择月，再以男命配日。',
      yi: merge(COMMON_YI, ['天愿', '益后', '阳德', '阴德', '金堂', '圣心', '五富', '进贵']),
      ji: merge(COMMON_JI, ['八专', '五离', '月厌', '往亡', '归忌', '受死', '红沙', '杨公忌', '月建', '真灭没']),
      jcYi: ['定', '成', '开', '满'], jcJi: ['破', '闭', '平', '收'],
      veto: ['月破', '岁破', '月厌', '受死', '八专', '四离', '四绝', '杨公忌'],
      tip: '嫁娶先依女命定利月，次用男命配日；忌月厌、往亡、归忌、受死、八专、红沙、四离四绝及杨公忌日。书又云「男命天干忌与嫁日正冲妻星和正冲天官」「嫁娶日大忌与夫星天嗣相冲」——男命正冲妻星、正冲天官，女命正冲夫星、冲天嗣（偏冲惟寅申巳亥可权用）已按表格判入一票否决。'
    },
    {
      id: 'dinghun', name: '订婚', cat: '婚育', glyph: '聘',
      desc: '定亲、纳采、过礼、下聘。',
      yi: merge(COMMON_YI, ['天愿', '益后', '阳德', '阴德', '五富', '五合']),
      ji: merge(COMMON_JI, ['八专', '五离', '杨公忌', '月厌', '月建', '四穷']),
      jcYi: ['定', '成', '开'], jcJi: ['满', '平', '收', '闭'],
      veto: ['月破', '岁破', '月厌', '八专', '杨公忌'],
      tip: '订婚取天愿、益后、阴阳德及定、成、开日；忌三煞、月破、月建、月刑、月厌、四废、四穷、八专，及建除之满、平、收、闭日。'
    },
    {
      id: 'anchuang', name: '安床', cat: '婚育', glyph: '床',
      desc: '新婚安床、移居安床、求子安床。',
      yi: merge(COMMON_YI, ['母仓', '益后', '金堂', '圣心', '五富', '阳德', '阴德', '解神', '续世', '要安']),
      ji: merge(COMMON_JI, ['受死', '天瘟', '月厌', '红沙', '天贼', '五离', '旬空']),
      jcYi: ['定', '成', '开'], jcJi: ['建', '平', '破', '闭'],
      veto: ['月破', '岁破', '受死', '四离', '四绝'],
      special: ['huoxing'],
      tip: '安床总则：有气乾坤益后宜，禄马贵人推拱护；忌月破、火星、受死、四离四绝、四废；宜建除之定、成、开日，忌建、平、破、闭日；安床之日不可与嫁娶之日逢冲。书云安床「法当以男命生年为主，兼合女命生年」，故不以嫁娶女命利月（妨翁姑妨夫等）论。'
    },
    {
      id: 'manzui', name: '小孩满月', cat: '婚育', glyph: '满',
      desc: '满月酒、剃头礼。',
      yi: merge(COMMON_YI, ['益后', '圣心', '母仓']),
      ji: merge(COMMON_JI, ['受死', '天瘟', '月厌']),
      jcYi: ['成', '开', '定'], jcJi: ['破', '闭'],
      veto: ['月破', '岁破', '受死', '天瘟'],
      tip: '取成、开、定日，配益后、圣心；忌受死、天瘟、月破。'
    },
    {
      id: 'shengxue', name: '升学宴', cat: '婚育', glyph: '宴',
      desc: '升学宴、谢师宴、庆功宴。',
      yi: merge(COMMON_YI, ['益后', '圣心', '阳德', '金堂']),
      ji: merge(COMMON_JI, ['受死', '月厌']),
      jcYi: ['成', '开', '定', '满'], jcJi: ['破', '闭'],
      veto: ['月破', '岁破', '受死'],
      tip: '宴客取成、开、满日，配益后、圣心、阳德；忌破日、受死。'
    },
    {
      id: 'ruxue', name: '入学拜师', cat: '婚育', glyph: '学',
      desc: '入学、拜师、开学、考试报名。',
      yi: merge(COMMON_YI, ['益后', '圣心', '阳德', '解神', '续世', '要安']),
      ji: merge(COMMON_JI, ['受死', '月厌', '天牢']),
      jcYi: ['成', '开'], jcJi: ['破', '平', '收', '闭'],
      veto: ['月破', '岁破', '受死'],
      special: ['chikou'],
      tip: '书云入学拜师宜成日、开日；忌破日、平日、收日、闭日及赤口，配益后、圣心、阳德。'
    },

    /* ---------------- 宅舍营造 ---------------- */
    {
      id: 'ruzai', name: '入宅', cat: '宅舍', glyph: '宅',
      desc: '新屋入宅、搬家迁居。新建以坐向与家主年命为核心，搬家以家主年命为核心。',
      yi: merge(COMMON_YI, ['母仓', '五富', '驿马', '金堂', '圣心', '益后', '阳德', '阴德']),
      ji: merge(COMMON_JI, ['天贼', '地贼', '受死', '往亡', '归忌', '天瘟', '朱雀', '天牢', '红沙',
        '大耗', '小耗', '四耗', '五离', '五鬼', '大流财', '小流财', '天火', '地火', '月建']),
      jcYi: ['除', '危', '定', '执', '成', '开'], jcJi: ['破', '闭', '平', '收'],
      veto: ['月破', '岁破', '四离', '四绝', '受死', '天贼', '地贼', '月厌'],
      special: ['jiuchou'],
      tip: '入宅总则：新屋入宅与造同，最要窍马大利方；月破大退及归忌，横天朱雀往亡空。忌天贼、地贼、受死、天瘟、五鬼、大流财、小流财、天火、地火等日。'
    },
    {
      id: 'shuzhao', name: '竖造', cat: '宅舍', glyph: '造',
      desc: '新建房屋、起造、上梁。',
      yi: merge(COMMON_YI, ['母仓', '金堂', '益后', '岁德']),
      ji: merge(COMMON_JI, ['土符', '月建', '天火', '地火', '受死', '月厌']),
      jcYi: ['开', '成', '定', '满'], jcJi: ['破', '闭', '平'],
      veto: ['月破', '岁破', '四离', '四绝', '土符'],
      special: ['tusha'],
      tip: '竖造以补龙、扶山、相主为三大原则；忌土符、月建、月破、天火、地火；辰戌丑未月修作中宫忌戊己日（土煞日，只轻扣）。'
    },
    {
      id: 'dongtu', name: '动土', cat: '宅舍', glyph: '土',
      desc: '挖基、破土开工、装修拆改（非阴宅）。',
      yi: merge(COMMON_YI, ['母仓', '金堂', '益后']),
      ji: merge(COMMON_JI, ['土符', '月建', '天火', '地火', '月厌', '天瘟', '真灭没', '地囊']),
      jcYi: ['成', '开'], jcJi: ['破', '平'],
      veto: ['月破', '岁破', '四离', '四绝', '土符'],
      special: ['tusha'],
      tip: '书云动土宜天月二德（合）、天恩、月空及建除之成、开日；动土总则忌月建、月破、受死、土符、土府、地囊、天贼、天火、天瘟、正四废、真灭没、戊己土王用事之日；起基尤忌四离四绝、瓦陷瓦碎。'
    },
    {
      id: 'xiuzao', name: '修造', cat: '宅舍', glyph: '修',
      desc: '翻修、改建、室内装修。',
      yi: merge(COMMON_YI, ['母仓', '金堂', '益后', '解神']),
      ji: merge(COMMON_JI, ['土符', '天火', '地火', '受死', '月厌']),
      jcYi: ['开', '成', '定'], jcJi: ['破', '闭'],
      veto: ['月破', '岁破', '土符'],
      special: ['tusha'],
      tip: '修造宜开、成、定日；忌土符、天火、地火、月破；辰戌丑未月修作中宫忌戊己日（土煞日，只轻扣）。'
    },
    {
      id: 'anmen', name: '安门', cat: '宅舍', glyph: '门',
      desc: '安装大门、换门、门楼完工。',
      yi: COMMON_YI.slice(),
      ji: merge(COMMON_JI, ['天瘟', '受死', '红沙', '真灭没', '天火', '地火', '月厌', '月害']),
      jcYi: ['满', '成', '开'], jcJi: ['破', '闭', '平'],
      veto: ['月破', '岁破', '受死'],
      badGZ: ['庚寅', '丙寅', '己巳', '庚午', '丁巳'],
      goodLunar: 'menGuang',
      tip: '书云安门「择日首选门光星吉日」，门光星日固定（大月十五日、小月十四日，见下方宜忌）；忌庚寅日（中门大夫忌日），塞门忌丙寅、己巳、庚午、丁巳四日；又忌月火、天瘟、天火、月破、四绝四离、受死、灭没、红纱，及春不作东门、夏不作南门、秋不作西门、冬不作北门。'
    },
    {
      id: 'anzao', name: '安灶', cat: '宅舍', glyph: '灶',
      desc: '砌灶、安灶、厨房移位、开火。',
      yi: merge(COMMON_YI, ['母仓', '金堂', '益后', '五富', '圣心']),
      ji: merge(COMMON_JI, ['土符', '天火', '地火', '月厌', '天贼', '朱雀', '天瘟']),
      jcYi: ['满', '成', '收', '开'], jcJi: ['破', '闭'],
      veto: ['月破', '岁破', '土符', '天火'],
      badGan: ['丙', '丁'],
      badGZ: ['壬子'],
      special: ['jueyan'],
      tip: '书云安灶忌天火日、地火日、丙丁日（火日易致火灾）、壬子日（水克火）、正副绝烟日、四离四绝与四废。天火、地火已按月建列入神煞；丙丁日、壬子日、正绝烟日（正五九月丁卯、二六十月甲子、三七十一月癸酉、四八十二月庚午）、副绝烟日（正七月辰戌、二八月巳亥、三九月子午、四十月丑未、五十一月寅申、六十二月卯酉）另判。'
    },
    {
      id: 'chuhuo', name: '避宅出火', cat: '宅舍', glyph: '迁',
      desc: '搬离旧宅、出火（神位迁移）。',
      yi: COMMON_YI.slice(),
      ji: merge(COMMON_JI, ['天贼', '受死', '往亡', '归忌']),
      jcYi: ['开', '成', '定'], jcJi: ['破', '闭', '平'],
      veto: ['月破', '岁破', '四离', '四绝', '受死'],
      tip: '书云避宅出火宜天月二德（合）及黄道诸吉日；拆旧另忌天贼、受死、正四废。'
    },
    {
      id: 'fangshui', name: '阳宅放水', cat: '宅舍', glyph: '水',
      desc: '阳宅排水沟、天井放水、化粪池定位。',
      yi: COMMON_YI.slice(),
      ji: COMMON_JI.slice(),
      jcYi: ['开', '成', '定'], jcJi: ['破', '闭'],
      veto: ['月破', '岁破'],
      tip: '书云阳宅放水宜天月二德（合）及黄道诸吉日；放水须「干水、支水」，以坐山五行生旺为要（天干属虚气，地支为有形质，若放地支水，遇太岁冲动之年必生灾祸）。'
    },

    /* ---------------- 阴宅 ---------------- */
    {
      id: 'anzang', name: '安葬', cat: '阴宅', glyph: '葬',
      desc: '下葬、进葬、骨灰安放。以仙命为准，须补龙、扶山、相主。',
      yi: merge(COMMON_YI, ['六合', '鸣吠']),
      ji: merge(COMMON_JI, ['月建', '土符', '归忌', '真灭没', '四穷', '四忌', '月煞', '月劫煞', '月灾煞', '地囊']),
      jcYi: ['除', '定', '执', '成', '闭'], jcJi: ['平', '收', '破', '建', '开', '满'],
      veto: ['月破', '岁破', '四离', '四绝', '月建', '受死'], // 重日、三丧日、复日由 extraBad(level>=2) 直接入否决
      tip: '安葬忌月建、月破、土府、平日、收日、劫煞、灾煞、月煞、月刑、月厌、土符、四废、四穷、四忌、地囊、复日、重日；书又云「十二建除的：建满收开破，埋葬不可用」。三大忌：重日、三丧日、复日。',
      extra: 'anzang'
    },
    {
      id: 'potu', name: '破土', cat: '阴宅', glyph: '破',
      desc: '阴宅开穴、破土动工。',
      yi: merge(COMMON_YI, ['母仓']),
      ji: merge(COMMON_JI, ['土符', '月建', '四穷', '天瘟', '地囊']),
      jcYi: ['成', '开'], jcJi: ['破', '收', '闭'],
      veto: ['月破', '岁破', '土符', '月建'],
      special: ['poshuo'],
      tip: '破土（阴宅开穴）忌重丧日、土符、土府、土瘟、地囊、上朔、岁破、四离四绝、月忌、晦日等煞；上朔日、晦日已按月判入；宜参考本书「每月破土吉日」。'
    },

    /* ---------------- 祈福医病 ---------------- */
    {
      id: 'qifu', name: '求福祈福', cat: '祈福', glyph: '福',
      desc: '祈福、还愿、开光、谢土、祭祀。',
      yi: merge(COMMON_YI, ['母仓', '圣心', '益后', '金堂', '天愿', '进贵']),
      ji: merge(COMMON_JI, ['五鬼', '受死']),
      jcYi: ['除', '成', '开'], jcJi: ['破', '闭'],
      veto: ['月破', '岁破', '受死'],
      special: ['tiangou'],
      tip: '祈福取天德、月德、天赦、天愿、月恩、天恩、母仓、圣心、益后，及建除之除、成、开日；忌天狗寅日、五鬼、受死、破日。'
    },
    {
      id: 'qiuyi', name: '求医问诊', cat: '祈福', glyph: '医',
      desc: '看病、手术、住院、复查。',
      yi: merge(COMMON_YI, ['解神', '圣心', '月空', '天医', '生气']),
      ji: merge(COMMON_JI, ['受死', '天瘟']),
      jcYi: ['除', '开'], jcJi: ['破', '闭'],
      veto: ['月破', '岁破', '受死', '天瘟'],
      tip: '书云求医宜天医日、生气日、日解神、太阳日、太阴日等吉日；忌月破、冲太岁、三煞日、四废、相冲相刑之日。以病人八字喜用为太极点。'
    },
    {
      id: 'manyue', name: '普用吉日', cat: '祈福', glyph: '吉',
      desc: '不确定归类时，取百事皆宜之通用吉日。',
      yi: COMMON_YI.slice(),
      ji: COMMON_JI.slice(),
      jcYi: ['成', '开', '定'], jcJi: ['破', '闭'],
      veto: ['月破', '岁破', '四离', '四绝'],
      tip: '通用取天德、月德、天赦、三合、六合、成开定日；忌月破、岁破、四离四绝、受死。'
    }
  ];

  var CATS = [
    { name: '事业', ids: ['kaiye', 'qiucai', 'gouche', 'shangguan', 'licai'] },
    { name: '婚育', ids: ['jiaqu', 'dinghun', 'anchuang', 'manzui', 'shengxue', 'ruxue'] },
    { name: '宅舍', ids: ['ruzai', 'shuzhao', 'dongtu', 'xiuzao', 'anmen', 'anzao', 'chuhuo', 'fangshui'] },
    { name: '阴宅', ids: ['anzang', 'potu'] },
    { name: '祈福', ids: ['qifu', 'qiuyi', 'manyue'] }
  ];

  /* ---------- 主命要求（依《择吉一本通》各章） ----------
     n    = 需要几位主命（0 表示不必）
     roles= 主命称谓，前者为主、后者为次
     need = 书中有无明确的「相主」条款；true 者不填主命则结果不合造命法
     kind = 判定口径：marry 婚嫁 / house 宅舍 / grave 阴宅 / work 事业祈福
     why  = 书中依据
  */
  var ZM = {
    kaiye:     { n: 1, roles: ['事主'], need: true,  kind: 'work',  why: '书云「其他日子与福主相合、福主贵人禄马日，有利福主等日俱可」' },
    qiucai:    { n: 1, roles: ['事主'], need: true,  kind: 'work',  why: '出行求财须合事主年命，取禄马贵人之日' },
    gouche:    { n: 1, roles: ['车主'], need: true,  kind: 'work',  why: '书第24页明言「以车主年命、八字喜用为核心」，忌冲车主年命、刑车主、天罡四煞、回头贡煞，且不能用车主生日提车' },
    shangguan: { n: 1, roles: ['事主'], need: true,  kind: 'work',  why: '书云「其他日子与福主相合、福主贵人禄马日」' },
    licai:     { n: 1, roles: ['事主'], need: false, kind: 'work',  why: '立券交易以日课吉凶为主，主命可参' },

    jiaqu:     { n: 2, roles: ['女方', '男方'], need: true, kind: 'marry', why: '书云「先将女命定利期，次用男命配选日，女命为主要吉利」' },
    dinghun:   { n: 2, roles: ['女方', '男方'], need: true, kind: 'marry', why: '订婚同嫁娶，以女命利月为纲' },
    anchuang:  { n: 2, roles: ['新人（男）', '新人（女）'], need: true, kind: 'bed', why: '书云安床「法当以男命生年为主，配选吉辰，兼合女命生年」；同参冲妻星、天官、夫星、天嗣，但不以嫁娶女命利月（妨翁姑妨夫等）论' },
    manzui:    { n: 1, roles: ['小孩'], need: true,  kind: 'work',  why: '满月择日以小孩本命为相主' },
    shengxue:  { n: 1, roles: ['学生'], need: true,  kind: 'work',  why: '书第60页明言「升学宴择日以学生八字日干为核心」，并忌学主相冲日、相刑日、三煞日' },
    ruxue:     { n: 1, roles: ['学生'], need: true,  kind: 'work',  why: '入学拜师以学生本命相主，取印绶、临官之课' },

    ruzai:     { n: 2, roles: ['宅长', '主妇'], need: true, kind: 'house', why: '书云「造以宅长本命」「阳宅相主……以宅主及主妇为主」；入宅「所选的日子与所有家人的年命相冲刑，尤忌与日柱相刑冲的日子」' },
    shuzhao:   { n: 2, roles: ['宅长', '主妇'], need: true, kind: 'house', why: '竖造以宅长本命为主，主妇为辅' },
    dongtu:    { n: 2, roles: ['宅长', '主妇'], need: true, kind: 'house', why: '动土属竖造之事，相主同竖造' },
    xiuzao:    { n: 2, roles: ['修主', '主妇'], need: true, kind: 'house', why: '书云「修主，是指修整原有旧阳宅修方值事人中的事主」' },
    anmen:     { n: 2, roles: ['宅长', '主妇'], need: true, kind: 'house', why: '安门属宅舍修作，相主同竖造' },
    anzao:     { n: 2, roles: ['宅长', '主妇'], need: true, kind: 'house', why: '安灶属宅舍修作，相主同竖造' },
    chuhuo:    { n: 2, roles: ['宅长', '主妇'], need: true, kind: 'house', why: '避宅出火属移徙之事，相主同入宅' },
    fangshui:  { n: 2, roles: ['宅长', '主妇'], need: true, kind: 'house', why: '阳宅放水属宅舍修作，相主同竖造' },

    anzang:    { n: 2, roles: ['化命（亡人）', '祭主'], need: true, kind: 'grave',
                 hints: ['填亡人去世之年月日（化命＝去世那年干支）。若去世逾百日或启攒，书改用仙命＝出生年', '填主事者出生年月日时'],
                 death: [true, false],
                 why: '书云「葬以亡人之命为主」「皆以化命为主，祭主次之」；又云化命「是指安葬死者的本身去世那年干支，也称亡命」。惟书又分：去世百日之内以亡命（化命）为太极点，逾百日或启攒类则以仙命（出生年）为太极点，用时须自辨。' },
    potu:      { n: 2, roles: ['化命（亡人）', '祭主'], need: true, kind: 'grave',
                 hints: ['填亡人去世之年月日（化命＝去世那年干支）', '填主事者出生年月日时'],
                 death: [true, false],
                 why: '破土为安葬之前行，相主同安葬，仍以化命为主、祭主为次；若去世逾百日或启攒，书改用仙命。' },

    qifu:      { n: 1, roles: ['福主'], need: true,  kind: 'work',  why: '书云「其他日子与福主相合、福主贵人禄马日」' },
    qiuyi:     { n: 1, roles: ['病人'], need: true,  kind: 'work',  why: '求医以病人本命相主，忌冲命、克命' },
    manyue:    { n: 1, roles: ['事主'], need: false, kind: 'work',  why: '通用吉日，不专主一人' }
  };

  /* 择日性质：书第9页明言「择日分为风水择日、民俗择日、半风水半民俗择日三大类型」。
     并非所有事项都要用宅之坐向：民俗择日以命主为主，风水／半风水才论坐山、坐向、来龙。
     nature：feng 风水 / folk 民俗 / half 半风水半民俗
     scenes：该事项可选的情形，择日性质随情形而变（如开业分首次、例行、奠基）。 */
  var NATURE = {
    kaiye: 'folk',       // 书云开业「属于民俗择日」，唯新建首次开业须看坐山
    qiucai: 'folk', gouche: 'folk', shangguan: 'folk', licai: 'folk',
    jiaqu: 'folk', dinghun: 'folk', anchuang: 'folk', manzui: 'folk', shengxue: 'folk', ruxue: 'folk',
    ruzai: 'feng', shuzhao: 'feng', dongtu: 'feng', xiuzao: 'feng',
    anmen: 'feng', anzao: 'feng', chuhuo: 'half', fangshui: 'feng',
    anzang: 'feng', potu: 'feng',
    qifu: 'folk', qiuyi: 'folk', manyue: 'folk'
  };
  var SCENES = {
    kaiye: ['routine', 'first', 'found'],
    ruzai: ['new', 'fix', 'move'],
    qifu: ['qifu', 'shrine']
  };

  /* 坐山要求：只有风水／半风水事项才需要；民俗事项不必然用宅坐向。
     书云「但看山头并命位，五行生旺好推寻」「补龙扶山相主」；又云「发福全在龙上，坐山其次，向又更次」。 */
  var ZS = {
    kaiye: { why: '书云「新厂、首次开业要考虑坐山（坐山＋老板年命）」；原厂例行开业与奠基仪式不考虑坐山，以老板年命为主。' },
    ruzai: { why: '书云「新建·以新宅坐向和家主的年命为核心」「不要冲坐山、不要犯山家三煞」；搬家入宅以家主年命为核心，兼顾新宅坐向。' },
    shuzhao: { why: '竖造以补龙、扶山、相主为三大原则，坐山不可不参。' },
    dongtu: { why: '动土开基须避冲山、克山，并忌山家三煞。' },
    xiuzao: { why: '修造以扶山为要，忌冲山、克山。' },
    anmen: { why: '安门关乎一方气口，须与坐山相扶，忌冲山；书另重门光星。' },
    anzao: { why: '安灶属宅舍修作，书云「坐凶向吉」，须参坐山方位。' },
    chuhuo: { why: '避宅出火属移徙，书以天月二德、黄道为主；本站按宅舍例作半风水看，坐山可参。' },
    fangshui: { why: '放水以坐山五行生旺为要，须扶山、忌冲山。' },
    anzang: { why: '阴宅以补龙、扶山、相主为三大原则，书云「发福全在龙上，坐山其次，向又更次」，故龙重于山。' },
    potu: { why: '阴宅破土须避冲山、克山与山家三煞。' },
    qifu: { why: '一般祈福以福主年命与吉神吉日为主，不必硬套坐山；若为宅内安神位、修方催福，则须看方位与坐山。' }
  };

  /* 用事情形：定择日性质。strict 为扶山加减分的权重，民俗为 0（不看坐山）。 */
  var ZS_SCENE = {
    routine: { label: '原厂／原店例行开业', mode: '民俗择日', nature: 'folk', strict: 0,
               why: '书云「原厂、店每年例行开业不考虑坐山（老板年命为主）」。' },
    first:   { label: '新厂／新店首次开业', mode: '风水择日', nature: 'feng', strict: 1,
               why: '书云「新厂、首次开业要考虑坐山（坐山＋老板年命）」「新建·风水择日来看，以坐山看，忌冲山、山家三煞」。' },
    found:   { label: '奠基仪式', mode: '民俗择日', nature: 'folk', strict: 0,
               why: '书云「奠基仪式不考虑坐山（年命为主）」。' },
    new:     { label: '新建宅／第一次入宅', mode: '风水择日', nature: 'feng', strict: 1,
               why: '新建之宅与第一次入宅，坐山为纲，须补龙扶山相主并用。' },
    fix:     { label: '新修整后入宅／修造动土', mode: '风水择日', nature: 'feng', strict: 1,
               why: '修整后入宅与修造动土同于竖造，忌冲山、克山、犯三煞。' },
    move:    { label: '搬家入宅（旧宅迁新宅）', mode: '半风水半民俗择日', nature: 'half', strict: 0.7,
               why: '搬家以家主年命为核心，仍须兼顾新宅坐向，扶山之力稍轻而冲山之忌不减。' },
    build:   { label: '竖造／安门／放水／阴宅', mode: '风水择日', nature: 'feng', strict: 1,
               why: '竖造与阴宅以补龙、扶山、相主为三大原则，坐山不可不参。' },
    qifu:    { label: '一般祈福（家宅平安、还愿）', mode: '民俗择日', nature: 'folk', strict: 0,
               why: '书列「求福择日」，未言必用坐山；以福主年命与吉神吉日为主。' },
    shrine:  { label: '宅内安神位／修方催福', mode: '半风水半民俗择日', nature: 'half', strict: 0.7,
               why: '书云「入宅安香火与入宅通用，入宅偏以户主为主；安香偏向风水择日为主」，须看方位与坐山。' }
  };

  EVENTS.forEach(function (e) {
    e.nature = NATURE[e.id] || 'folk';
    if (SCENES[e.id]) e.scenes = SCENES[e.id];
    if (ZS[e.id]) e.zs = ZS[e.id];
  });

  var BY_ID = {};
  EVENTS.forEach(function (e) {
    e.zm = ZM[e.id] || { n: 1, roles: ['事主'], need: false, kind: 'work', why: '' };
    BY_ID[e.id] = e;
  });

  /* ---------- 事项专有凶日（依第二章各节） ---------- */
  var SANG_CHE = [['庚申', '辛酉'], ['壬子', '癸亥'], ['甲寅', '乙卯'], ['丙午', '丁巳']]; // 春 夏 秋 冬
  var WU_BUGUI = ['己卯', '己酉', '辛巳', '辛亥', '丙辰', '丙戌', '壬子', '壬辰', '丙申'];   // 五不归日
  var CHIKOU = { 1: [3, 9, 15, 21, 27], 2: [2, 8, 14, 20, 26], 3: [1, 7, 13, 19, 25], // 依六日递进修正原书第112页「二十二」笔误为 20
    4: [6, 12, 18, 24], 5: [5, 11, 17, 23], 0: [4, 10, 16, 22] };                            // 赤口（小六壬）

  /* 门光星吉日（书 73 页，大月十五日、小月十四日） */
  var MEN_GUANG = {
    30: [1, 2, 3, 7, 8, 12, 13, 14, 18, 19, 20, 24, 25, 29, 30],
    29: [1, 2, 6, 7, 11, 12, 13, 17, 18, 19, 23, 24, 28, 29]
  };

  function extraGood(ev, info) {
    var out = [];
    if (ev.goodLunar === 'menGuang' && info.lunar && !info.lunar.isLeap) {
      var dim = info.lunar.monthDays === 30 ? 30 : 29;
      var arr = MEN_GUANG[dim] || MEN_GUANG[29];
      if (arr.indexOf(info.lunar.day) >= 0) {
        out.push({ name: '门光星', w: 8, desc: '门光星吉日，书云安门「择日首选门光星吉日」。' });
      }
    }
    return out;
  }

  function extraBad(ev, info, ss) {
    var out = [];
    if (!info.lunar) return out;
    var dz = info.gz.day.zhi, dg = info.gz.day.gan;
    var ZHI = C.ZHI, GAN = C.GAN;
    var gz = GAN[dg] + ZHI[dz];
    var season = { 2: 0, 3: 0, 4: 0, 5: 1, 6: 1, 7: 1, 8: 2, 9: 2, 10: 2, 11: 3, 0: 3, 1: 3 }[info.monthZhi];
    var special = ev.special || [];

    // 事项忌天干（安灶忌丙丁、出行立券忌戊己）
    if (ev.badGan && ev.badGan.indexOf(GAN[dg]) >= 0) {
      out.push({ name: '本事项忌' + GAN[dg] + '日', level: 2, desc: '书列' + GAN[dg] + '日为' + ev.name + '所忌。' });
    }
    // 事项忌农历日（出行忌每月十五）
    if (ev.badLunarDay && !info.lunar.isLeap && ev.badLunarDay.indexOf(info.lunar.day) >= 0) {
      out.push({ name: '忌日（' + info.lunar.dayName + '）', level: 2, desc: '书列每月此日为' + ev.name + '所忌。' });
    }
    // 入宅：纳音火日尽量不用
    if (ev.id === 'ruzai' && global.ZeZhuming) {
      var ny = global.ZeZhuming.nayinOf(dg, dz);
      if (/火$/.test(ny)) {
        out.push({ name: '纳音火日', level: 1, desc: '入宅「用火日，纳音火的日子也尽量不用」，今纳音' + ny + '。' });
      }
    }

    // 事项专属固定忌日
    if (ev.badGZ && ev.badGZ.indexOf(gz) >= 0) {
      out.push({ name: '本事项忌日', level: 2, desc: '书列此日为' + ev.name + '所忌。' });
    }
    // 丧车日（提车）
    if (special.indexOf('sangche') >= 0 && SANG_CHE[season].indexOf(gz) >= 0) {
      out.push({ name: '丧车日', level: 3, desc: '提车忌丧车日，书列春庚申辛酉、夏壬子癸亥、秋甲寅乙卯、冬丙午丁巳。' });
    }
    // 五不归日
    if (special.indexOf('wugui') >= 0 && WU_BUGUI.indexOf(gz) >= 0) {
      out.push({ name: '五不归日', level: 2, desc: '提车忌五不归日。' });
    }
    // 赤口（小六壬）
    if (special.indexOf('chikou') >= 0) {
      var lm = info.lunar.month, ldd = info.lunar.day;
      var arr = CHIKOU[lm % 6];
      if (!info.lunar.isLeap && arr && arr.indexOf(ldd) >= 0) {
        out.push({ name: '赤口', level: 2, desc: '赤口日，诸事不宜，主口舌是非、争论败财。' });
      }
    }
    // 绝烟日（安灶，书 77 页）：正绝烟正五九月丁卯、二六十月甲子、三七十一月癸酉、四八十二月庚午；
    // 副绝烟正七月辰戌、二八月巳亥、三九月子午、四十月丑未、五十一月寅申、六十二月卯酉（按月建）
    if (special.indexOf('jueyan') >= 0) {
      var mo = info.monthZhi;                       // 月支（寅=正月 … 丑=十二月）
      var mIdx = C.mod(mo - 2, 12) + 1;             // 正月=1 … 十二月=12
      var ZJ = { 1: '丁卯', 2: '甲子', 3: '癸酉', 4: '庚午', 5: '丁卯', 6: '甲子',
        7: '癸酉', 8: '庚午', 9: '丁卯', 10: '甲子', 11: '癸酉', 12: '庚午' };
      var FJ = { 1: ['辰', '戌'], 2: ['巳', '亥'], 3: ['子', '午'], 4: ['丑', '未'],
        5: ['寅', '申'], 6: ['卯', '酉'], 7: ['辰', '戌'], 8: ['巳', '亥'], 9: ['子', '午'],
        10: ['丑', '未'], 11: ['寅', '申'], 12: ['卯', '酉'] };
      if (ZJ[mIdx] === gz) {
        out.push({ name: '正绝烟日', level: 3, desc: '书云安灶忌正绝烟日（正五九月丁卯、二六十月甲子、三七十一月癸酉、四八十二月庚午）。' });
      }
      if (FJ[mIdx].indexOf(ZHI[dz]) >= 0) {
        out.push({ name: '副绝烟日', level: 3, desc: '书云安灶忌副绝烟日（正七月辰戌、二八月巳亥、三九月子午、四十月丑未、五十一月寅申、六十二月卯酉）。' });
      }
    }

    // 晦日与上朔日（破土，书 96 页「忌……上朔、岁破、四离、四绝、月忌、晦日等煞」）
    if (special.indexOf('poshuo') >= 0) {
      if (!info.lunar.isLeap && info.lunar.day === info.lunar.monthDays) {
        out.push({ name: '晦日', level: 2, desc: '农历月末晦日，书云破土忌之。' });
      }
      var SHANG_SHUO = ['癸亥', '己巳', '乙亥', '辛巳', '丁亥', '癸巳', '己亥', '乙巳', '辛亥', '丁巳'];
      var ss2 = SHANG_SHUO[info.gz.year.gan];
      if (ss2 === gz) {
        out.push({ name: '上朔日', level: 2, desc: '书云上朔日「诸事不宜，尤忌嫁娶、远行、上官赴任、宴会」，破土亦忌。' });
      }
    }

    // 土煞日（竖造、动土、修造，书 101 页「凡辰戌丑未月，修作中宫时，忌用戊己日」）
    if (special.indexOf('tusha') >= 0) {
      if ([4, 10, 1, 7].indexOf(info.monthZhi) >= 0 && (dg === 4 || dg === 5)) {
        out.push({ name: '土煞日', level: 1, desc: '辰戌丑未月逢戊己日，书云修作中宫忌用，因中宫五黄之土，再助四季之土不利。' });
      }
    }

    // 火星日（安床，书 52–53 页「忌火星日」）
    if (special.indexOf('huoxing') >= 0) {
      var hxMod = C.mod(info.monthZhi - 2, 12) % 3;
      var HUOXING = [
        ['乙丑', '甲戌', '癸未', '壬辰', '辛丑', '庚戌', '己未'],
        ['甲子', '癸酉', '壬午', '辛卯', '庚子', '己酉', '戊午'],
        ['壬申', '辛巳', '庚寅', '己亥', '戊申', '丁巳']
      ];
      if (HUOXING[hxMod].indexOf(gz) >= 0) {
        out.push({ name: '火星日', level: 2, desc: '书列本月安床忌火星日（' + gz + '）。' });
      }
    }

    // 九丑日与廿五日（入宅搬家，书 17 页）
    if (special.indexOf('jiuchou') >= 0) {
      var JIU_CHOU = ['戊子', '戊午', '己酉', '己卯', '乙酉', '辛酉', '辛卯', '壬子', '壬午'];
      if (JIU_CHOU.indexOf(gz) >= 0) {
        out.push({ name: '九丑日', level: 1, desc: '书云「避开九丑日子：凡逢下列九丑日不能搬家」（' + gz + '）。' });
      }
      if (!info.lunar.isLeap && info.lunar.day === 25) {
        out.push({ name: '廿五忌迁', level: 1, desc: '书云「忌讳二十五日：不能搬家。红嘴朱雀日歌曰：廿五移徙人财伤」。' });
      }
    }

    // 天狗寅日（求福，书 22 页「忌天狗寅日」）
    if (special.indexOf('tiangou') >= 0 && dz === 2) {
      out.push({ name: '天狗日', level: 1, desc: '书云求福忌天狗寅日。' });
    }

    if (ev.extra !== 'anzang') return out;
    // 重日：巳日、亥日
    if (dz === 5 || dz === 11) out.push({ name: '重日', level: 3, desc: '重丧之日，安葬大忌。' });
    // 三丧日：春辰、夏未、秋戌、冬丑
    var sanSang = [4, 7, 10, 1][season];
    if (dz === sanSang) out.push({ name: '三丧日', level: 3, desc: '三丧日，忌安葬。' });
    // 复日（重丧日）：按节气月建判定；原书 p.88 表格列单干、口诀列双干，代码从严按口诀执行
    var lm2 = C.mod(info.monthZhi - 2, 12) + 1;
    var map = { 1: ['甲', '庚'], 7: ['甲', '庚'], 2: ['乙', '辛'], 8: ['乙', '辛'], 3: ['戊', '己'], 6: ['戊', '己'], 9: ['戊', '己'], 12: ['戊', '己'], 4: ['丙', '壬'], 10: ['丙', '壬'], 5: ['丁', '癸'], 11: ['丁', '癸'] };
    if (map[lm2] && map[lm2].indexOf(GAN[dg]) >= 0) out.push({ name: '复日', level: 3, desc: '复日（重丧日），安葬三大忌之一。' });
    return out;
  }

  /* 全局一票否决：除月破、岁破、四离、四绝外，补入四废、四穷、杨公忌，
     使五大常忌日（杨公忌、四离四绝、月破、四废、四穷）在全部事项中一律严避。受死等仍随事而忌。 */
  var GLOBAL_VETO = ['月破', '岁破', '四离', '四绝', '四废', '四穷', '杨公忌'];

  /* ---------- 评分 ---------- */
  function scoreDay(ev, info, ss, zm, zs, extraOpts) {
    extraOpts = extraOpts || {};
    var reasons = [], vetoHit = [];
    var G = 0, B = 0;

    ss.lucky.forEach(function (o) {
      var w = o.level === 3 ? 10 : o.level === 2 ? 7 : 4;
      if (ev.yi.indexOf(o.name) >= 0) { w *= 1.5; reasons.push({ t: 'good', k: o.name, w: w, d: o.desc }); }
      else { w *= 0.6; }
      G += w;
    });

    // 原书 p.109「月破又称大耗」「月厌又名地火」，同日命中只计一次，避免重复扣分
    var hasYuepo = ss.unlucky.some(function (x) { return x.name === '月破'; });
    var hasYueyan = ss.unlucky.some(function (x) { return x.name === '月厌'; });

    ss.unlucky.forEach(function (o) {
      if (o.name === '大耗' && hasYuepo) return;
      if (o.name === '地火' && hasYueyan) return;
      var w = o.level === 3 ? 16 : o.level === 2 ? 7 : 4;
      var inList = ev.ji.indexOf(o.name) >= 0;
      if (inList) { w *= 1.45; reasons.push({ t: 'bad', k: o.name, w: w, d: o.desc }); }
      else { w *= 0.3; }
      if (ev.veto.indexOf(o.name) >= 0 || GLOBAL_VETO.indexOf(o.name) >= 0) vetoHit.push(o.name);
      B += w;
    });

    /* extraBad 分轻重：level>=2 为书列之忌（大忌入否决、扣 16），
       level 1 为「尽量不用」之次级禁忌（只扣 6 分，不入否决） */
    // 依原书 p.136「大煞避之，中煞制或化之」：仅 lv>=3 大忌入否决，lv===2 中煞扣分不否决
    extraBad(ev, info, ss).forEach(function (o) {
      var lv = o.level || 2;
      var w = lv >= 3 ? 16 : lv === 2 ? 10 : 6;
      B += w;
      if (lv >= 3) vetoHit.push(o.name);
      reasons.push({ t: 'bad', k: o.name, w: w, d: o.desc });
    });

    var good = 36 * (1 - Math.exp(-G / 30));
    var bad = 32 * (1 - Math.exp(-B / 26));
    var s = 57 + good - bad;

    // 事项专有吉日（如安门之门光星）
    extraGood(ev, info).forEach(function (o) {
      s += o.w;
      reasons.push({ t: 'good', k: o.name, w: o.w, d: o.desc });
    });

    // 开业专补（书 p.10–11）：生气/天富/极富/天财可兼查流年与老板年命，另增命主天财（以老板年干查）
    if (ev.id === 'kaiye') {
      var KY_STAR = {
        '生气': [10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
        '天富': [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1],
        '极富': [4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3],
        '天财': [5, 6, 7, 8, 9, 10, 11, 0, 1, 2, 3, 4]
      };
      var KY_MTC = {
        0: [6, 7], 1: [4, 5], 2: [4, 5], 3: [2, 3], 4: [2, 3],
        5: [10, 11], 6: [10, 11], 7: [8, 9], 8: [8, 9], 9: [6, 7]
      };
      var dzNow = info.gz.day.zhi, yzNow = info.gz.year.zhi;
      Object.keys(KY_STAR).forEach(function (stName) {
        if (KY_STAR[stName][yzNow] === dzNow) {
          s += 3;
          reasons.push({ t: 'good', k: '流年' + stName + '星', w: 3, d: '依书 p.10，' + stName + '星可按流年年支' + C.ZHI[yzNow] + '查，今正得之。' });
        }
      });
      if (zm && zm.people && zm.people[0] && zm.people[0].pillars) {
        var bp = zm.people[0].pillars;
        Object.keys(KY_STAR).forEach(function (stName) {
          if (KY_STAR[stName][bp.yearZhi] === dzNow) {
            s += 4;
            reasons.push({ t: 'good', k: '命主' + stName + '星', w: 4, d: '依书 p.10，以老板年支' + C.ZHI[bp.yearZhi] + '查，今为' + stName + '星吉日。' });
          }
        });
        if ((KY_MTC[bp.yearGan] || []).indexOf(dzNow) >= 0) {
          s += 5;
          reasons.push({ t: 'good', k: '命主天财', w: 5, d: '依书 p.11，老板年干' + C.GAN[bp.yearGan] + '见' + C.ZHI[dzNow] + '日为命主天财，开业大吉。' });
        }
      }
    }

    // 建除
    if (ev.jcYi.indexOf(info.jianchu.name) >= 0) { s += 7; reasons.push({ t: 'good', k: '建除' + info.jianchu.name + '日', w: 7, d: '建除十二神中宜用之日。' }); }
    if (ev.jcJi.indexOf(info.jianchu.name) >= 0) { s -= 9; reasons.push({ t: 'bad', k: '建除' + info.jianchu.name + '日', w: 9, d: '建除十二神中忌用之日。' }); }

    // 黄黑道
    if (info.huanghei.isHuang) { s += 6; reasons.push({ t: 'good', k: info.huanghei.name + '（黄道）', w: 6, d: '黄道吉日，百事顺遂。' }); }
    else { s -= 6; reasons.push({ t: 'bad', k: info.huanghei.name + '（黑道）', w: 6, d: '黑道凶日，诸事宜慎。' }); }

    // 日干旺衰
    var st = info.dayState;
    var stAdj = { '旺': 6, '相': 4, '休': -2, '囚': -5, '死': -7 }[st] || 0;
    s += stAdj;
    reasons.push({ t: stAdj >= 0 ? 'good' : 'bad', k: '日干' + C.GAN[info.gz.day.gan] + '（' + info.dayWx + '）' + st, w: Math.abs(stAdj), d: '日干要旺相得令，忌休囚无气。' });

    // 日支与月建
    var mz = info.monthZhi, dz = info.gz.day.zhi;
    // 注：日冲月建（月破）、月刑、月害已由神煞表统一扣分（月破并入 GLOBAL_VETO），此处不再重复扣分

    // 相主：四课与主命相扶（书云「四课俱要相扶，正扶龙相主之谓也」）
    var zmAdj = 0, zmList = (zm && zm.people) ? zm.people : null;
    if (zmList && zmList.length) {
      zmAdj = Math.max(-26, Math.min(16, Math.round(zm.adj * 0.45)));
      s += zmAdj;
      zmList.forEach(function (p) {
        var top = p.hits.slice().sort(function (a, b) { return b.w - a.w; }).slice(0, 2);
        top.forEach(function (h) {
          reasons.push({ t: h.t, k: p.name + '·' + h.k, w: h.w, d: h.d });
        });
      });
      (zm.veto || []).forEach(function (v) { vetoHit.push(v); });
    } else if (ev.zm && ev.zm.need) {
      reasons.push({
        t: 'bad', k: '尚未相主', w: 1,
        d: '此事须以主命相扶（' + ev.zm.why + '）。未填出生资料时只按日课论吉凶，不合造命法。'
      });
    }

    // 太岁冲命在本年恒定：不封杀，但本年不列上吉（书云「太岁冲命最凶」）
    if (zm && zm.yearNote && zm.yearNote.length) {
      s = Math.min(s, 78);
      reasons.push({
        t: 'bad', k: '太岁冲命', w: 1,
        d: zm.yearNote.join('；') + '。书云「太岁冲命最凶」，故本年不列上吉，宜另择年份。'
      });
    }

    // 扶山：日课与宅之坐向（书云「但看山头并命位，五行生旺好推寻」「二要坐向逢三合」）
    var zsAdj = 0;
    if (zs && zs.shan) {
      var cfg = ZS_SCENE[zs.scene] || ZS_SCENE.build;
      // 民俗事项若用户强要看坐山，也按轻权重计，不因 strict=0 而完全失效
      var w = cfg.strict > 0 ? cfg.strict : 0.4;
      zs.strictUsed = w;
      zs.cfgMode = cfg.mode;
      zsAdj = Math.round(zs.adj * 0.6 * w);
      s += zsAdj;
      zs.hits.slice().sort(function (a, b) { return b.w - a.w; }).slice(0, 3).forEach(function (hh) {
        reasons.push({ t: hh.t, k: '扶山·' + hh.k, w: hh.w, d: hh.d });
      });
      (zs.veto || []).forEach(function (v) { vetoHit.push('扶山：' + v); });
      (zs.notes || []).forEach(function (n) {
        reasons.push({ t: 'bad', k: '扶山按语', w: 1, d: n });
      });
    } else if (ev.zs && ev.zs.need) {
      reasons.push({
        t: 'bad', k: '尚未扶山', w: 1,
        d: '此事须看宅之坐向（' + ev.zs.why + '）。书云「但看山头并命位，五行生旺好推寻」；未选坐山时只按日课与主命论吉凶，属民俗择日，不合造命法。'
      });
    }

    // 补龙（书第125页：阴宅以补龙为重，阳宅以扶山为重）
    var longAdj = 0;
    if (extraOpts.longRes) {
      var lg = extraOpts.longRes;
      var lw = (ev.zm && ev.zm.kind === 'grave') ? 0.75 : 0.45;
      longAdj = Math.round(lg.adj * lw);
      s += longAdj;
      lg.hits.slice().sort(function (a, b) { return b.w - a.w; }).slice(0, 2).forEach(function (hh) {
        reasons.push({ t: hh.t, k: '补龙·' + hh.k, w: hh.w, d: hh.d });
      });
      (lg.veto || []).forEach(function (v) { vetoHit.push('补龙：' + v); });
    }

    // 安床避冲嫁娶日（书第48页：新床大忌冲嫁日，安床与嫁娶勿冲为妥）
    if (ev.id === 'anchuang' && extraOpts.marryDate) {
      var mp = String(extraOpts.marryDate).split('-');
      if (mp.length === 3) {
        var md = C.dayGanZhi(C.jdn(+mp[0], +mp[1], +mp[2]));
        if (C.mod(info.gz.day.zhi - md.zhi, 12) === 6) {
          s -= 20;
          vetoHit.push('冲嫁娶日');
          reasons.push({
            t: 'bad', k: '冲嫁娶日', w: 20,
            d: '安床日支' + C.ZHI[info.gz.day.zhi] + '冲已定嫁娶日（' + md.name + '）；书云「新床大忌冲嫁日」「安床之日，切不可与嫁娶之日逢冲」。'
          });
        }
      }
    }

    // 五离日（申、酉）在嫁娶/订婚/开业/安床/立券/入宅等和合聚财事项中主分离离散，最高不列「吉/上吉」
    var hasWuli = ss.unlucky.some(function (o) { return o.name === '五离'; });
    if (hasWuli && ev.ji.indexOf('五离') >= 0) {
      s = Math.min(s, 66);
    }

    if (vetoHit.length) s = Math.min(s, 26);
    s = Math.round(Math.max(4, Math.min(98, s)));

    var grade, label;
    if (s >= 82) { grade = 5; label = '上吉'; }
    else if (s >= 68) { grade = 4; label = '吉'; }
    else if (s >= 54) { grade = 3; label = '平'; }
    else if (s >= 42) { grade = 2; label = '小凶'; }
    else { grade = 1; label = '凶'; }

    reasons.sort(function (a, b) { return b.w - a.w; });

    return {
      score: s, grade: grade, label: label,
      veto: vetoHit, reasons: reasons.slice(0, 8), zmAdj: zmAdj, zsAdj: zsAdj, longAdj: longAdj
    };
  }

  global.ZeEvents = {
    EVENTS: EVENTS, CATS: CATS, BY_ID: BY_ID, ZS_SCENE: ZS_SCENE, scoreDay: scoreDay
  };
})(typeof window !== 'undefined' ? window : globalThis);
