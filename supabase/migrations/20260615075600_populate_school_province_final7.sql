
UPDATE university_reference
SET school_province = CASE
  WHEN university_name = '中国消防救援学院' THEN '河北'   -- Langfang
  WHEN university_name = '和君职业学院'     THEN '湖南'   -- Changsha
  WHEN university_name = '培黎职业学院'     THEN '甘肃'   -- Lanzhou/Shandan
  WHEN university_name = '康复大学'         THEN '山东'   -- Qingdao
  WHEN university_name = '新星职业技术学院' THEN '新疆'   -- Xinjiang
  WHEN university_name = '日喀则职业技术学院' THEN '西藏' -- Shigatse, Tibet
  WHEN university_name = '河西学院'         THEN '甘肃'   -- Zhangye
END
WHERE school_province IS NULL;
