
-- ============================================================
-- Pass 4: Additional keyword patterns missed in Pass 1
-- ============================================================

-- Xinjiang cities not in Pass 1
UPDATE university_reference SET school_province = '新疆'
WHERE school_province IS NULL AND (
  university_name LIKE '%博尔塔拉%' OR university_name LIKE '%双河%'
  OR university_name LIKE '%可克达拉%' OR university_name LIKE '%吐鲁番%'
  OR university_name LIKE '%和田%' OR university_name LIKE '%哈密%'
  OR university_name LIKE '%图木舒克%' OR university_name LIKE '%塔城%'
  OR university_name LIKE '%巴音郭楞%' OR university_name LIKE '%昆玉%'
  OR university_name LIKE '%昌吉%' OR university_name LIKE '%克孜勒苏%'
  OR university_name LIKE '%阿克苏%' OR university_name LIKE '%阿勒泰%'
  OR university_name LIKE '%铁门关%' OR university_name LIKE '%阜康%'
);

-- Inner Mongolia cities not in Pass 1
UPDATE university_reference SET school_province = '内蒙古'
WHERE school_province IS NULL AND (
  university_name LIKE '%乌兰察布%' OR university_name LIKE '%乌海%'
  OR university_name LIKE '%扎兰屯%' OR university_name LIKE '%满洲里%'
  OR university_name LIKE '%河套%' OR university_name LIKE '%集宁%'
  OR university_name LIKE '%科尔沁%' OR university_name LIKE '%阿拉善%'
);

-- Fujian: 闽 prefix schools
UPDATE university_reference SET school_province = '福建'
WHERE school_province IS NULL AND (
  university_name LIKE '%闽%' OR university_name LIKE '%集美%'
  OR university_name LIKE '%武夷%' OR university_name LIKE '%湄洲湾%'
  OR university_name LIKE '%阳光学院%'
);

-- Jiangxi: 赣 prefix schools
UPDATE university_reference SET school_province = '江西'
WHERE school_province IS NULL AND (
  university_name LIKE '%赣%' OR university_name LIKE '%豫章%'
  OR university_name LIKE '%共青%' OR university_name LIKE '%井冈山%'
);

-- Henan: 豫 prefix and other Henan schools
UPDATE university_reference SET school_province = '河南'
WHERE school_province IS NULL AND (
  university_name LIKE '%豫北%' OR university_name LIKE '%黄河%'
  OR university_name LIKE '%中原%' OR university_name LIKE '%黄淮%'
  OR university_name LIKE '%兰考%' OR university_name LIKE '%永城%'
  OR university_name LIKE '%林州%' OR university_name LIKE '%济源%'
  OR university_name LIKE '%长垣%' OR university_name LIKE '%汝州%'
);

-- Shandong: 齐鲁 prefix, 泰山 prefix, 鲁 prefix
UPDATE university_reference SET school_province = '山东'
WHERE school_province IS NULL AND (
  university_name LIKE '%齐鲁%' OR university_name LIKE '%泰山%'
  OR university_name LIKE '%曲阜%' OR university_name LIKE '%鲁东%'
  OR university_name LIKE '%莱芜%' OR university_name LIKE '%鲁迅美术学院%'
);

-- Anhui: 皖 prefix schools
UPDATE university_reference SET school_province = '安徽'
WHERE school_province IS NULL AND (
  university_name LIKE '%皖%' OR university_name LIKE '%巢湖%'
  OR university_name LIKE '%徽%' OR university_name LIKE '%桐城%'
  OR university_name LIKE '%太湖创意%'
);

-- Hubei: 武昌/汉口/汉江/荆楚/江汉/长江 schools
UPDATE university_reference SET school_province = '湖北'
WHERE school_province IS NULL AND (
  university_name LIKE '%武昌%' OR university_name LIKE '%汉口%'
  OR university_name LIKE '%汉江%' OR university_name LIKE '%荆楚%'
  OR university_name LIKE '%江汉%' OR university_name LIKE '%仙桃%'
  OR university_name LIKE '%天门职业%' OR university_name LIKE '%文华学院%'
  OR university_name LIKE '%长江大学%' OR university_name LIKE '%长江工程%'
  OR university_name LIKE '%长江师范学院%' OR university_name LIKE '%长江职业%'
  OR university_name LIKE '%长江艺术%'
);

-- Sichuan: 川 prefix, 西昌, 甘孜, 阿坝, 天府新区
UPDATE university_reference SET school_province = '四川'
WHERE school_province IS NULL AND (
  university_name LIKE '%川北%' OR university_name LIKE '%川南%'
  OR university_name LIKE '%西昌%' OR university_name LIKE '%甘孜%'
  OR university_name LIKE '%阿坝%' OR university_name LIKE '%天府新区%'
  OR university_name LIKE '%西华大学%' OR university_name LIKE '%西华师范%'
);

-- Yunnan: 滇 prefix
UPDATE university_reference SET school_province = '云南'
WHERE school_province IS NULL AND (
  university_name LIKE '%滇%'
);

-- Jiangsu: 金陵/钟山/淮阴/三江/昆山/沙洲/江阴/江海 schools
UPDATE university_reference SET school_province = '江苏'
WHERE school_province IS NULL AND (
  university_name LIKE '%金陵%' OR university_name LIKE '%钟山职业%'
  OR university_name LIKE '%淮阴%' OR university_name LIKE '%三江学院%'
  OR university_name LIKE '%昆山%' OR university_name LIKE '%沙洲%'
  OR university_name LIKE '%江阴%' OR university_name LIKE '%金肯%'
  OR university_name LIKE '%九州职业%' OR university_name LIKE '%正德职业%'
  OR university_name LIKE '%江南影视%'
);

-- Zhejiang: 西湖大学/浙大城市/硅湖/义乌
UPDATE university_reference SET school_province = '浙江'
WHERE school_province IS NULL AND (
  university_name LIKE '%西湖大学%' OR university_name LIKE '%浙大城市%'
  OR university_name LIKE '%硅湖%' OR university_name LIKE '%义乌%'
  OR university_name LIKE '%太湖%' AND university_name NOT LIKE '%创意%'
);

-- Hebei: 燕山/燕京/冀中/曹妃甸/宣化
UPDATE university_reference SET school_province = '河北'
WHERE school_province IS NULL AND (
  university_name LIKE '%燕山大学%' OR university_name LIKE '%燕京%'
  OR university_name LIKE '%冀中%' OR university_name LIKE '%曹妃甸%'
  OR university_name LIKE '%宣化%' OR university_name LIKE '%北华航天%'
  OR university_name LIKE '%防灾科技%'
);

-- Jilin: 北华大学, 梅河口, 辽源 (Liaoyuan is in Jilin)
UPDATE university_reference SET school_province = '吉林'
WHERE school_province IS NULL AND (
  university_name LIKE '%北华大学%' OR university_name LIKE '%梅河口%'
  OR university_name LIKE '%辽源%'
);

-- Liaoning: 辽东/辽河/渤海船舶/渤海理工/鲁迅美术
UPDATE university_reference SET school_province = '辽宁'
WHERE school_province IS NULL AND (
  university_name LIKE '%辽东%' OR university_name LIKE '%辽河石油%'
  OR university_name LIKE '%渤海船舶%' OR university_name LIKE '%渤海理工%'
  OR university_name LIKE '%朝阳师范%'
);

-- Shanxi: 中北大学, 潞安
UPDATE university_reference SET school_province = '山西'
WHERE school_province IS NULL AND (
  university_name LIKE '%中北大学%' OR university_name LIKE '%潞安%'
);

-- Guangdong: 星海/岭南师范/五邑/嘉应/仲恺/韶关/韩山/顺德/私立华联/罗定/电子科技大学中山
UPDATE university_reference SET school_province = '广东'
WHERE school_province IS NULL AND (
  university_name LIKE '%星海%' OR university_name LIKE '%岭南师范%'
  OR university_name LIKE '%五邑%' OR university_name LIKE '%嘉应%'
  OR university_name LIKE '%仲恺%' OR university_name LIKE '%韶关%'
  OR university_name LIKE '%韩山%' OR university_name LIKE '%顺德%'
  OR university_name LIKE '%私立华联%' OR university_name LIKE '%罗定%'
  OR university_name LIKE '%中山火炬%' OR university_name LIKE '%中山职业技术学院%'
  OR university_name LIKE '%电子科技大学中山学院%' OR university_name LIKE '%南方医科大学%'
  OR university_name LIKE '%南方科技大学%'
);

-- Guangxi: 右江/北部湾
UPDATE university_reference SET school_province = '广西'
WHERE school_province IS NULL AND (
  university_name LIKE '%右江%' OR university_name LIKE '%北部湾%'
);

-- Guizhou: 凯里/兴义/茅台
UPDATE university_reference SET school_province = '贵州'
WHERE school_province IS NULL AND (
  university_name LIKE '%凯里%' OR university_name LIKE '%兴义%'
  OR university_name LIKE '%茅台%'
);

-- Hunan: 南华大学/吉首/保险职业学院(长沙)/炎黄
UPDATE university_reference SET school_province = '湖南'
WHERE school_province IS NULL AND (
  university_name LIKE '%南华大学%' OR university_name LIKE '%吉首%'
  OR university_name LIKE '%保险职业学院%' OR university_name LIKE '%炎黄%'
);

-- Tianjin: 南开大学
UPDATE university_reference SET school_province = '天津'
WHERE school_province IS NULL AND university_name = '南开大学';

-- Shanghai: 东华大学, 复旦大学医学院
UPDATE university_reference SET school_province = '上海'
WHERE school_province IS NULL AND (
  university_name LIKE '%东华大学%' OR university_name LIKE '%复旦大学医学院%'
);

-- Shandong: 海军航空大学 (in Yantai)
UPDATE university_reference SET school_province = '山东'
WHERE school_province IS NULL AND university_name IN ('海军航空大学', '海军潜艇学院', '中国人民解放军海军潜艇学院');

-- Jiangxi: 东华理工大学 (in Nanchang)
UPDATE university_reference SET school_province = '江西'
WHERE school_province IS NULL AND university_name LIKE '%东华理工%';

-- Shaanxi: 空军 schools
UPDATE university_reference SET school_province = '陕西'
WHERE school_province IS NULL AND (
  university_name LIKE '%空军军医大学%' OR university_name LIKE '%空军工程大学%'
  OR university_name IN ('中国人民解放军空军军医大学', '中国人民解放军空军工程大学')
  OR university_name LIKE '%西交利物浦%' -- Suzhou, Jiangsu — handled below
  OR university_name LIKE '%西京学院%' OR university_name LIKE '%神木%'
  OR university_name LIKE '%火箭军工程大学%'
);

-- Jiangsu: 西交利物浦 (Suzhou), 江阳城建
UPDATE university_reference SET school_province = '江苏'
WHERE school_province IS NULL AND (
  university_name LIKE '%西交利物浦%' OR university_name LIKE '%江阳城建%'
  OR university_name LIKE '%明达职业%'
);

-- Fix: 西京学院 is in Shaanxi (Xi'an), not Jiangsu
UPDATE university_reference SET school_province = '陕西'
WHERE school_province = '江苏' AND university_name = '西京学院';

-- Chongqing: 陆军军医大学 (in Chongqing)
UPDATE university_reference SET school_province = '重庆'
WHERE school_province IS NULL AND (
  university_name IN ('陆军军医大学', '中国人民解放军陆军军医大学', '长江师范学院')
);

-- Fix: 长江师范学院 is in Chongqing (Fuling)
UPDATE university_reference SET school_province = '重庆'
WHERE university_name = '长江师范学院';

-- Jilin: 空军航空大学 (Changchun)
UPDATE university_reference SET school_province = '吉林'
WHERE school_province IS NULL AND university_name IN ('空军航空大学', '中国人民解放军空军航空大学');

-- Hubei: 海军工程大学, 空军预警学院
UPDATE university_reference SET school_province = '湖北'
WHERE school_province IS NULL AND (
  university_name IN ('海军工程大学', '空军预警学院', '海军军医大学',
    '中国人民解放军海军工程大学', '联勤保障部队工程大学')
);

-- Shanghai: 海军军医大学
UPDATE university_reference SET school_province = '上海'
WHERE school_province IS NULL AND university_name IN ('海军军医大学', '第二军医大学');

-- Jiangxi: 陆军步兵学院 (Nanchang)
UPDATE university_reference SET school_province = '江西'
WHERE school_province IS NULL AND (
  university_name IN ('陆军步兵学院', '中国人民解放军陆军步兵学院')
);

-- Hebei: 陆军工程大学校区, 武警工程大学, 防灾科技学院(Sanhe)
UPDATE university_reference SET school_province = '河北'
WHERE school_province IS NULL AND (
  university_name IN ('武警工程大学', '首钢工学院', '建东职业技术学院')
);

-- Chongqing: 陆军兵种大学
UPDATE university_reference SET school_province = '重庆'
WHERE school_province IS NULL AND university_name IN ('陆军兵种大学', '陆军防化学院');

-- Beijing: 陆军工程大学 (Nanjing) — actually in Jiangsu
UPDATE university_reference SET school_province = '江苏'
WHERE school_province IS NULL AND university_name IN ('陆军工程大学', '中国人民解放军陆军工程大学');

-- Beijing: national/政治 military schools
UPDATE university_reference SET school_province = '北京'
WHERE school_province IS NULL AND (
  university_name LIKE '%中华女子学院%' OR university_name LIKE '%中国戏曲学院%'
  OR university_name LIKE '%中国音乐学院%' OR university_name LIKE '%中央司法警官学院%'
  OR university_name LIKE '%中国科学院大学%' OR university_name LIKE '%信息支援部队%'
  OR university_name LIKE '%军事航天%' OR university_name LIKE '%网络空间部队%'
  OR university_name LIKE '%中国人民警察大学%' OR university_name LIKE '%民政职业大学%'
  OR university_name LIKE '%首都体育学院%' OR university_name LIKE '%首都师范大学科德%'
  OR university_name LIKE '%首都经济贸易大学密云%' OR university_name LIKE '%武警警官学院%'
);

-- Fix: 中央司法警官学院 is in Baoding, Hebei
UPDATE university_reference SET school_province = '河北'
WHERE university_name = '中央司法警官学院';

-- Fix: 武警警官学院 is in Chengdu, Sichuan
UPDATE university_reference SET school_province = '四川'
WHERE university_name = '武警警官学院';

-- Fix: 中国人民警察大学 is in Langfang, Hebei (already covered)
UPDATE university_reference SET school_province = '河北'
WHERE university_name = '中国人民警察大学';

-- Liaoning: 中国医科大学, 中国刑事警察学院, 鲁迅美术学院
UPDATE university_reference SET school_province = '辽宁'
WHERE school_province IS NULL AND (
  university_name IN ('中国医科大学', '中国刑事警察学院', '鲁迅美术学院')
);

-- Tianjin: 中国民航大学
UPDATE university_reference SET school_province = '天津'
WHERE school_province IS NULL AND university_name IN ('中国民航大学');

-- Sichuan: 中国民用航空飞行学院 (Guanghan), 电子科技大学(沙河校区)
UPDATE university_reference SET school_province = '四川'
WHERE school_province IS NULL AND (
  university_name IN ('中国民用航空飞行学院', '电子科技大学(沙河校区)')
);

-- Shandong: 中国海洋大学
UPDATE university_reference SET school_province = '山东'
WHERE school_province IS NULL AND university_name IN ('中国海洋大学');

-- Anhui: 中国科学技术大学
UPDATE university_reference SET school_province = '安徽'
WHERE school_province IS NULL AND university_name IN ('中国科学技术大学');

-- Zhejiang: 中国美术学院, 中国计量大学
UPDATE university_reference SET school_province = '浙江'
WHERE school_province IS NULL AND (
  university_name LIKE '%中国美术学院%' OR university_name LIKE '%中国计量大学%'
);

-- Jiangsu: 中国药科大学
UPDATE university_reference SET school_province = '江苏'
WHERE school_province IS NULL AND university_name IN ('中国药科大学');

-- Fujian: 华侨大学
UPDATE university_reference SET school_province = '福建'
WHERE school_province IS NULL AND university_name IN ('华侨大学', '仰恩大学', '黎明职业大学');

-- Hunan: 国防科技大学 / 中国人民解放军国防科技大学
UPDATE university_reference SET school_province = '湖南'
WHERE school_province IS NULL AND (
  university_name IN ('国防科技大学', '中国人民解放军国防科技大学')
);

-- Hebei: 燕山大学 (Qinhuangdao)
UPDATE university_reference SET school_province = '河北'
WHERE school_province IS NULL AND university_name IN ('燕山大学');

-- Jiangsu: 河海大学, 东南大学成贤学院
UPDATE university_reference SET school_province = '江苏'
WHERE school_province IS NULL AND (
  university_name LIKE '%东南大学成贤%' OR university_name LIKE '%中国矿业大学徐海%'
  OR university_name LIKE '%淮阴%' OR university_name LIKE '%江海职业%'
);

-- Guangdong: 吉利学院 — actually in Chengdu, Sichuan
UPDATE university_reference SET school_province = '四川'
WHERE school_province IS NULL AND university_name = '吉利学院';

-- Hubei: 江汉艺术职业学院, 民办万博科技职业学院
UPDATE university_reference SET school_province = '湖北'
WHERE school_province IS NULL AND (
  university_name LIKE '%江汉艺术%' OR university_name LIKE '%民办万博%'
);

-- Hunan: 南华大学船山学院
UPDATE university_reference SET school_province = '湖南'
WHERE school_province IS NULL AND university_name LIKE '%南华大学%';

-- Liaoning: 渤海理工, 渤海船舶 are in Huludao/Panjin, Liaoning
UPDATE university_reference SET school_province = '辽宁'
WHERE school_province IS NULL AND (
  university_name LIKE '%渤海理工%' OR university_name LIKE '%渤海船舶%'
  OR university_name LIKE '%辽东学院%' OR university_name LIKE '%辽河石油%'
);

-- Jiangsu: 金山职业技术学院 — Shanghai Jinshan
UPDATE university_reference SET school_province = '上海'
WHERE school_province IS NULL AND university_name = '金山职业技术学院';

-- Jiangsu: 沙洲职业/江阴职业
UPDATE university_reference SET school_province = '江苏'
WHERE school_province IS NULL AND (
  university_name LIKE '%沙洲%' OR university_name LIKE '%江阴%'
  OR university_name LIKE '%金肯职业%' OR university_name LIKE '%金陵科技%'
);

-- Henan: 黄河系列/中原系列
UPDATE university_reference SET school_province = '河南'
WHERE school_province IS NULL AND (
  university_name LIKE '%黄淮%'
);

-- Sichuan: 西昌学院系列
UPDATE university_reference SET school_province = '四川'
WHERE school_province IS NULL AND university_name LIKE '%西昌%';

-- Jiangsu: 正德职业技术学院 (Nanjing)
UPDATE university_reference SET school_province = '江苏'
WHERE school_province IS NULL AND university_name = '正德职业技术学院';

-- Henan: 永城职业学院
UPDATE university_reference SET school_province = '河南'
WHERE school_province IS NULL AND university_name = '永城职业学院';

-- Xinjiang: remaining 新疆 cities
UPDATE university_reference SET school_province = '新疆'
WHERE school_province IS NULL AND (
  university_name LIKE '%阿克苏%' OR university_name LIKE '%阿勒泰%'
  OR university_name LIKE '%阜康%'
);
