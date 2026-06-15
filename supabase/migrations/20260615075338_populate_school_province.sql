
-- ============================================================
-- Pass 1: Direct province/city keyword matching
-- ============================================================
UPDATE university_reference
SET school_province = CASE
  -- Municipalities
  WHEN university_name LIKE '%北京%' THEN '北京'
  WHEN university_name LIKE '%天津%' THEN '天津'
  WHEN university_name LIKE '%上海%' THEN '上海'
  WHEN university_name LIKE '%重庆%' THEN '重庆'
  -- Special regions
  WHEN university_name LIKE '%香港%' THEN '香港'
  WHEN university_name LIKE '%澳门%' THEN '澳门'
  -- Heilongjiang (before 黑河 which is also HLJ)
  WHEN university_name LIKE '%黑龙江%' OR university_name LIKE '%哈尔滨%'
    OR university_name LIKE '%齐齐哈尔%' OR university_name LIKE '%牡丹江%'
    OR university_name LIKE '%佳木斯%' OR university_name LIKE '%大庆%'
    OR university_name LIKE '%绥化%' OR university_name LIKE '%七台河%'
    OR university_name LIKE '%黑河%' OR university_name LIKE '%伊春%'
    OR university_name LIKE '%双鸭山%' OR university_name LIKE '%鹤岗%'
    OR university_name LIKE '%鸡西%' THEN '黑龙江'
  -- Liaoning
  WHEN university_name LIKE '%辽宁%' OR university_name LIKE '%沈阳%'
    OR university_name LIKE '%大连%' OR university_name LIKE '%鞍山%'
    OR university_name LIKE '%锦州%' OR university_name LIKE '%营口%'
    OR university_name LIKE '%阜新%' OR university_name LIKE '%辽阳%'
    OR university_name LIKE '%盘锦%' OR university_name LIKE '%铁岭%'
    OR university_name LIKE '%抚顺%' OR university_name LIKE '%本溪%'
    OR university_name LIKE '%丹东%' OR university_name LIKE '%葫芦岛%' THEN '辽宁'
  -- Jilin
  WHEN university_name LIKE '%吉林%' OR university_name LIKE '%长春%'
    OR university_name LIKE '%延边%' OR university_name LIKE '%四平%'
    OR university_name LIKE '%通化%' OR university_name LIKE '%白山%'
    OR university_name LIKE '%松原%' OR university_name LIKE '%白城%' THEN '吉林'
  -- Inner Mongolia
  WHEN university_name LIKE '%内蒙古%' OR university_name LIKE '%呼和浩特%'
    OR university_name LIKE '%包头%' OR university_name LIKE '%赤峰%'
    OR university_name LIKE '%通辽%' OR university_name LIKE '%鄂尔多斯%'
    OR university_name LIKE '%呼伦贝尔%' OR university_name LIKE '%锡林%'
    OR university_name LIKE '%兴安%' THEN '内蒙古'
  -- Hebei
  WHEN university_name LIKE '%河北%' OR university_name LIKE '%石家庄%'
    OR university_name LIKE '%保定%' OR university_name LIKE '%唐山%'
    OR university_name LIKE '%廊坊%' OR university_name LIKE '%秦皇岛%'
    OR university_name LIKE '%邯郸%' OR university_name LIKE '%邢台%'
    OR university_name LIKE '%张家口%' OR university_name LIKE '%承德%'
    OR university_name LIKE '%沧州%' OR university_name LIKE '%衡水%'
    OR university_name LIKE '%雄安%' THEN '河北'
  -- Shanxi (山西 — before 陕西 to avoid confusion)
  WHEN university_name LIKE '%山西%' OR university_name LIKE '%太原%'
    OR university_name LIKE '%大同%' OR university_name LIKE '%运城%'
    OR university_name LIKE '%长治%' OR university_name LIKE '%朔州%'
    OR university_name LIKE '%晋中%' OR university_name LIKE '%晋城%'
    OR university_name LIKE '%临汾%' OR university_name LIKE '%忻州%'
    OR university_name LIKE '%吕梁%' OR university_name LIKE '%阳泉%' THEN '山西'
  -- Jiangsu
  WHEN university_name LIKE '%江苏%' OR university_name LIKE '%南京%'
    OR university_name LIKE '%苏州%' OR university_name LIKE '%无锡%'
    OR university_name LIKE '%常州%' OR university_name LIKE '%镇江%'
    OR university_name LIKE '%扬州%' OR university_name LIKE '%南通%'
    OR university_name LIKE '%盐城%' OR university_name LIKE '%徐州%'
    OR university_name LIKE '%淮安%' OR university_name LIKE '%连云港%'
    OR university_name LIKE '%泰州%' OR university_name LIKE '%宿迁%' THEN '江苏'
  -- Zhejiang
  WHEN university_name LIKE '%浙江%' OR university_name LIKE '%杭州%'
    OR university_name LIKE '%宁波%' OR university_name LIKE '%温州%'
    OR university_name LIKE '%绍兴%' OR university_name LIKE '%嘉兴%'
    OR university_name LIKE '%湖州%' OR university_name LIKE '%金华%'
    OR university_name LIKE '%衢州%' OR university_name LIKE '%舟山%'
    OR university_name LIKE '%台州%' OR university_name LIKE '%丽水%' THEN '浙江'
  -- Anhui
  WHEN university_name LIKE '%安徽%' OR university_name LIKE '%合肥%'
    OR university_name LIKE '%芜湖%' OR university_name LIKE '%蚌埠%'
    OR university_name LIKE '%淮南%' OR university_name LIKE '%马鞍山%'
    OR university_name LIKE '%淮北%' OR university_name LIKE '%铜陵%'
    OR university_name LIKE '%安庆%' OR university_name LIKE '%黄山%'
    OR university_name LIKE '%滁州%' OR university_name LIKE '%阜阳%'
    OR university_name LIKE '%宿州%' OR university_name LIKE '%六安%'
    OR university_name LIKE '%亳州%' OR university_name LIKE '%池州%'
    OR university_name LIKE '%宣城%' THEN '安徽'
  -- Fujian
  WHEN university_name LIKE '%福建%' OR university_name LIKE '%福州%'
    OR university_name LIKE '%厦门%' OR university_name LIKE '%泉州%'
    OR university_name LIKE '%莆田%' OR university_name LIKE '%漳州%'
    OR university_name LIKE '%南平%' OR university_name LIKE '%三明%'
    OR university_name LIKE '%龙岩%' OR university_name LIKE '%宁德%' THEN '福建'
  -- Jiangxi
  WHEN university_name LIKE '%江西%' OR university_name LIKE '%南昌%'
    OR university_name LIKE '%赣州%' OR university_name LIKE '%九江%'
    OR university_name LIKE '%上饶%' OR university_name LIKE '%宜春%'
    OR university_name LIKE '%吉安%' OR university_name LIKE '%景德镇%'
    OR university_name LIKE '%萍乡%' OR university_name LIKE '%抚州%'
    OR university_name LIKE '%鹰潭%' OR university_name LIKE '%新余%' THEN '江西'
  -- Shandong
  WHEN university_name LIKE '%山东%' OR university_name LIKE '%济南%'
    OR university_name LIKE '%青岛%' OR university_name LIKE '%淄博%'
    OR university_name LIKE '%枣庄%' OR university_name LIKE '%东营%'
    OR university_name LIKE '%烟台%' OR university_name LIKE '%潍坊%'
    OR university_name LIKE '%济宁%' OR university_name LIKE '%泰安%'
    OR university_name LIKE '%威海%' OR university_name LIKE '%日照%'
    OR university_name LIKE '%临沂%' OR university_name LIKE '%德州%'
    OR university_name LIKE '%聊城%' OR university_name LIKE '%滨州%'
    OR university_name LIKE '%菏泽%' THEN '山东'
  -- Henan
  WHEN university_name LIKE '%河南%' OR university_name LIKE '%郑州%'
    OR university_name LIKE '%洛阳%' OR university_name LIKE '%开封%'
    OR university_name LIKE '%许昌%' OR university_name LIKE '%新乡%'
    OR university_name LIKE '%平顶山%' OR university_name LIKE '%安阳%'
    OR university_name LIKE '%濮阳%' OR university_name LIKE '%焦作%'
    OR university_name LIKE '%鹤壁%' OR university_name LIKE '%三门峡%'
    OR university_name LIKE '%商丘%' OR university_name LIKE '%周口%'
    OR university_name LIKE '%驻马店%' OR university_name LIKE '%南阳%'
    OR university_name LIKE '%信阳%' OR university_name LIKE '%漯河%' THEN '河南'
  -- Hubei
  WHEN university_name LIKE '%湖北%' OR university_name LIKE '%武汉%'
    OR university_name LIKE '%宜昌%' OR university_name LIKE '%荆州%'
    OR university_name LIKE '%荆门%' OR university_name LIKE '%襄阳%'
    OR university_name LIKE '%鄂州%' OR university_name LIKE '%黄冈%'
    OR university_name LIKE '%孝感%' OR university_name LIKE '%黄石%'
    OR university_name LIKE '%咸宁%' OR university_name LIKE '%随州%'
    OR university_name LIKE '%十堰%' OR university_name LIKE '%恩施%'
    OR university_name LIKE '%三峡%' THEN '湖北'
  -- Hunan
  WHEN university_name LIKE '%湖南%' OR university_name LIKE '%长沙%'
    OR university_name LIKE '%株洲%' OR university_name LIKE '%湘潭%'
    OR university_name LIKE '%衡阳%' OR university_name LIKE '%邵阳%'
    OR university_name LIKE '%岳阳%' OR university_name LIKE '%常德%'
    OR university_name LIKE '%张家界%' OR university_name LIKE '%益阳%'
    OR university_name LIKE '%娄底%' OR university_name LIKE '%郴州%'
    OR university_name LIKE '%永州%' OR university_name LIKE '%怀化%'
    OR university_name LIKE '%湘西%' OR university_name LIKE '%湘%' THEN '湖南'
  -- Guangdong
  WHEN university_name LIKE '%广东%' OR university_name LIKE '%广州%'
    OR university_name LIKE '%深圳%' OR university_name LIKE '%珠海%'
    OR university_name LIKE '%佛山%' OR university_name LIKE '%东莞%'
    OR university_name LIKE '%惠州%' OR university_name LIKE '%汕头%'
    OR university_name LIKE '%湛江%' OR university_name LIKE '%茂名%'
    OR university_name LIKE '%肇庆%' OR university_name LIKE '%梅州%'
    OR university_name LIKE '%汕尾%' OR university_name LIKE '%河源%'
    OR university_name LIKE '%阳江%' OR university_name LIKE '%清远%'
    OR university_name LIKE '%潮州%' OR university_name LIKE '%揭阳%'
    OR university_name LIKE '%云浮%' OR university_name LIKE '%江门%' THEN '广东'
  -- Guangxi
  WHEN university_name LIKE '%广西%' OR university_name LIKE '%南宁%'
    OR university_name LIKE '%柳州%' OR university_name LIKE '%桂林%'
    OR university_name LIKE '%梧州%' OR university_name LIKE '%北海%'
    OR university_name LIKE '%防城港%' OR university_name LIKE '%钦州%'
    OR university_name LIKE '%贵港%' OR university_name LIKE '%玉林%'
    OR university_name LIKE '%百色%' OR university_name LIKE '%贺州%'
    OR university_name LIKE '%河池%' OR university_name LIKE '%来宾%'
    OR university_name LIKE '%崇左%' THEN '广西'
  -- Hainan
  WHEN university_name LIKE '%海南%' OR university_name LIKE '%海口%'
    OR university_name LIKE '%三亚%' OR university_name LIKE '%琼%' THEN '海南'
  -- Sichuan
  WHEN university_name LIKE '%四川%' OR university_name LIKE '%成都%'
    OR university_name LIKE '%绵阳%' OR university_name LIKE '%德阳%'
    OR university_name LIKE '%自贡%' OR university_name LIKE '%攀枝花%'
    OR university_name LIKE '%泸州%' OR university_name LIKE '%广元%'
    OR university_name LIKE '%遂宁%' OR university_name LIKE '%内江%'
    OR university_name LIKE '%乐山%' OR university_name LIKE '%南充%'
    OR university_name LIKE '%眉山%' OR university_name LIKE '%宜宾%'
    OR university_name LIKE '%广安%' OR university_name LIKE '%达州%'
    OR university_name LIKE '%雅安%' OR university_name LIKE '%巴中%'
    OR university_name LIKE '%资阳%' OR university_name LIKE '%凉山%' THEN '四川'
  -- Guizhou
  WHEN university_name LIKE '%贵州%' OR university_name LIKE '%贵阳%'
    OR university_name LIKE '%遵义%' OR university_name LIKE '%安顺%'
    OR university_name LIKE '%毕节%' OR university_name LIKE '%铜仁%'
    OR university_name LIKE '%六盘水%' OR university_name LIKE '%黔%' THEN '贵州'
  -- Yunnan
  WHEN university_name LIKE '%云南%' OR university_name LIKE '%昆明%'
    OR university_name LIKE '%曲靖%' OR university_name LIKE '%玉溪%'
    OR university_name LIKE '%保山%' OR university_name LIKE '%昭通%'
    OR university_name LIKE '%临沧%' OR university_name LIKE '%丽江%'
    OR university_name LIKE '%普洱%' OR university_name LIKE '%大理%'
    OR university_name LIKE '%楚雄%' OR university_name LIKE '%红河%'
    OR university_name LIKE '%文山%' OR university_name LIKE '%西双版纳%'
    OR university_name LIKE '%德宏%' THEN '云南'
  -- Tibet
  WHEN university_name LIKE '%西藏%' OR university_name LIKE '%拉萨%' THEN '西藏'
  -- Shaanxi (陕西)
  WHEN university_name LIKE '%陕西%' OR university_name LIKE '%西安%'
    OR university_name LIKE '%咸阳%' OR university_name LIKE '%宝鸡%'
    OR university_name LIKE '%渭南%' OR university_name LIKE '%延安%'
    OR university_name LIKE '%汉中%' OR university_name LIKE '%铜川%'
    OR university_name LIKE '%安康%' OR university_name LIKE '%商洛%'
    OR university_name LIKE '%榆林%' THEN '陕西'
  -- Gansu
  WHEN university_name LIKE '%甘肃%' OR university_name LIKE '%兰州%'
    OR university_name LIKE '%天水%' OR university_name LIKE '%嘉峪关%'
    OR university_name LIKE '%金昌%' OR university_name LIKE '%白银%'
    OR university_name LIKE '%张掖%' OR university_name LIKE '%武威%'
    OR university_name LIKE '%庆阳%' OR university_name LIKE '%平凉%'
    OR university_name LIKE '%酒泉%' OR university_name LIKE '%临夏%'
    OR university_name LIKE '%甘南%' OR university_name LIKE '%定西%'
    OR university_name LIKE '%陇%' THEN '甘肃'
  -- Qinghai
  WHEN university_name LIKE '%青海%' OR university_name LIKE '%西宁%' THEN '青海'
  -- Ningxia
  WHEN university_name LIKE '%宁夏%' OR university_name LIKE '%银川%'
    OR university_name LIKE '%石嘴山%' OR university_name LIKE '%吴忠%'
    OR university_name LIKE '%固原%' THEN '宁夏'
  -- Xinjiang
  WHEN university_name LIKE '%新疆%' OR university_name LIKE '%乌鲁木齐%'
    OR university_name LIKE '%石河子%' OR university_name LIKE '%喀什%'
    OR university_name LIKE '%克拉玛依%' OR university_name LIKE '%伊犁%'
    OR university_name LIKE '%塔里木%' THEN '新疆'
  ELSE NULL
END
WHERE school_province IS NULL;

-- ============================================================
-- Pass 2: Directional-prefix patterns (华中/华南/华东 are reliable)
-- ============================================================
UPDATE university_reference
SET school_province = CASE
  WHEN university_name LIKE '%华中%' THEN '湖北'
  WHEN university_name LIKE '%华南%' THEN '广东'
  WHEN university_name LIKE '%华东%' THEN '上海'
  WHEN university_name LIKE '%中南%' AND university_name NOT LIKE '%民族%' THEN '湖南'
  WHEN university_name LIKE '%中南民族%' THEN '湖北'
  WHEN university_name LIKE '%西南%' AND (
    university_name LIKE '%交通%' OR university_name LIKE '%财经%'
    OR university_name LIKE '%石油%' OR university_name LIKE '%民族%'
  ) THEN '四川'
  WHEN university_name LIKE '%西南%' AND (
    university_name LIKE '%政法%' OR university_name LIKE '%大学%'
  ) THEN '重庆'
  WHEN university_name LIKE '%西北%' AND university_name LIKE '%民族%' THEN '甘肃'
  WHEN university_name LIKE '%西北%' THEN '陕西'
  WHEN university_name LIKE '%东北%' AND (
    university_name LIKE '%林业%' OR university_name LIKE '%农业%'
    OR university_name LIKE '%石油%'
  ) THEN '黑龙江'
  WHEN university_name LIKE '%东北%' AND university_name LIKE '%师范%' THEN '吉林'
  WHEN university_name LIKE '%东北%' THEN '辽宁'
  WHEN university_name LIKE '%华北%' AND university_name LIKE '%电力%' THEN '河北'
  WHEN university_name LIKE '%华北%' THEN '河北'
  ELSE NULL
END
WHERE school_province IS NULL;

-- ============================================================
-- Pass 3: Explicit overrides for well-known universities
-- without a geographic keyword in their name
-- ============================================================
UPDATE university_reference
SET school_province = '北京'
WHERE school_province IS NULL AND university_name IN (
  '清华大学', '中国人民大学', '中国政法大学', '中国传媒大学', '中国农业大学',
  '对外经济贸易大学', '外交学院', '国际关系学院', '中央民族大学', '中央财经大学',
  '中央戏剧学院', '中央音乐学院', '中央美术学院', '首都师范大学', '首都医科大学',
  '首都经济贸易大学', '北方工业大学', '北京工商大学', '北京第二外国语学院',
  '中国石油大学（北京）', '中国地质大学（北京）', '中国矿业大学（北京）',
  '中国劳动关系学院', '中国社会科学院大学', '北京协和医学院', '北京舞蹈学院',
  '北京电影学院', '北京体育大学', '中国人民公安大学', '国防大学', '军事科学院'
);

UPDATE university_reference
SET school_province = '上海'
WHERE school_province IS NULL AND university_name IN (
  '复旦大学', '同济大学', '上海财经大学', '上海音乐学院'
);

UPDATE university_reference
SET school_province = '湖北'
WHERE school_province IS NULL AND university_name IN (
  '中国地质大学（武汉）'
);

UPDATE university_reference
SET school_province = '江苏'
WHERE school_province IS NULL AND university_name IN (
  '中国矿业大学', '河海大学', '江南大学', '南京航空航天大学', '南京理工大学',
  '南京林业大学', '南京信息工程大学', '南京邮电大学', '南京农业大学',
  '南京中医药大学', '南京艺术学院', '南京体育学院', '南京工业大学',
  '东南大学'
);

UPDATE university_reference
SET school_province = '辽宁'
WHERE school_province IS NULL AND university_name IN (
  '大连理工大学', '大连海事大学', '渤海大学'
);

UPDATE university_reference
SET school_province = '四川'
WHERE school_province IS NULL AND university_name IN (
  '电子科技大学', '西南交通大学', '西南财经大学', '西南民族大学',
  '西南石油大学'
);

UPDATE university_reference
SET school_province = '重庆'
WHERE school_province IS NULL AND university_name IN (
  '西南政法大学', '西南大学', '重庆大学', '重庆医科大学', '重庆邮电大学',
  '重庆交通大学', '重庆理工大学', '重庆师范大学', '重庆工商大学',
  '重庆文理学院', '重庆人文科技学院'
);

UPDATE university_reference
SET school_province = '陕西'
WHERE school_province IS NULL AND university_name IN (
  '西北工业大学', '西北农林科技大学', '西北政法大学', '西北大学',
  '长安大学', '陕西科技大学', '陕西师范大学', '西安电子科技大学',
  '西安理工大学', '西安科技大学', '西安工业大学', '西安建筑科技大学',
  '西安交通大学', '西安交通大学城市学院'
);

UPDATE university_reference
SET school_province = '甘肃'
WHERE school_province IS NULL AND university_name IN (
  '西北师范大学', '西北民族大学'
);

UPDATE university_reference
SET school_province = '湖南'
WHERE school_province IS NULL AND university_name IN (
  '中南大学', '国防科技大学'
);

UPDATE university_reference
SET school_province = '广东'
WHERE school_province IS NULL AND university_name IN (
  '中山大学', '暨南大学', '华南理工大学', '华南师范大学', '华南农业大学',
  '广东外语外贸大学'
);

UPDATE university_reference
SET school_province = '宁夏'
WHERE school_province IS NULL AND university_name IN (
  '北方民族大学'
);
