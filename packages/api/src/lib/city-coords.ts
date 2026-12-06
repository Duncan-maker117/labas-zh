export interface GeoCoord {
  lng: number;
  lat: number;
  zhName?: string;
}

/**
 * 中国省级行政区及主要地级市行政中心坐标字典（仅市/省中心点，绝不精确定位个人地址）。
 * 键名采用去后缀归一化名称（如 "北京"、"深圳"、"香港"、"台湾"）。
 */
export const CHINA_CITY_COORDS: Record<string, GeoCoord> = {
  // 直辖市与特别行政区、台湾省
  北京: { lng: 116.4074, lat: 39.9042, zhName: "北京市" },
  上海: { lng: 121.4737, lat: 31.2304, zhName: "上海市" },
  天津: { lng: 117.2009, lat: 39.0842, zhName: "天津市" },
  重庆: { lng: 106.5516, lat: 29.563, zhName: "重庆市" },
  香港: { lng: 114.1694, lat: 22.3193, zhName: "香港" },
  澳门: { lng: 113.5439, lat: 22.1987, zhName: "澳门" },
  台湾: { lng: 121.5654, lat: 25.033, zhName: "台湾省" },
  台北: { lng: 121.5654, lat: 25.033, zhName: "台北市" },
  新北: { lng: 121.4657, lat: 25.0124, zhName: "新北市" },
  桃园: { lng: 121.301, lat: 24.9936, zhName: "桃园市" },
  台中: { lng: 120.6736, lat: 24.1477, zhName: "台中市" },
  台南: { lng: 120.227, lat: 22.9999, zhName: "台南市" },
  高雄: { lng: 120.3014, lat: 22.6273, zhName: "高雄市" },
  新竹: { lng: 120.9675, lat: 24.8138, zhName: "新竹市" },

  // 河北
  石家庄: { lng: 114.5149, lat: 38.0428 },
  唐山: { lng: 118.1802, lat: 39.6309 },
  秦皇岛: { lng: 119.5996, lat: 39.9354 },
  邯郸: { lng: 114.539, lat: 36.6256 },
  保定: { lng: 115.4646, lat: 38.874 },
  张家口: { lng: 114.8875, lat: 40.8244 },
  承德: { lng: 117.9624, lat: 40.9537 },
  沧州: { lng: 116.8388, lat: 38.3044 },
  廊坊: { lng: 116.6838, lat: 39.538 },

  // 山西
  太原: { lng: 112.5489, lat: 37.8706 },
  大同: { lng: 113.3001, lat: 40.0768 },
  运城: { lng: 111.007, lat: 35.0264 },
  长治: { lng: 113.1163, lat: 36.1954 },

  // 内蒙古
  呼和浩特: { lng: 111.7492, lat: 40.8426 },
  包头: { lng: 109.8404, lat: 40.6574 },
  鄂尔多斯: { lng: 109.7813, lat: 39.6083 },
  赤峰: { lng: 118.8869, lat: 42.2578 },

  // 辽宁
  沈阳: { lng: 123.4315, lat: 41.8057 },
  大连: { lng: 121.6147, lat: 38.914 },
  鞍山: { lng: 122.9946, lat: 41.1087 },
  锦州: { lng: 121.127, lat: 41.0951 },

  // 吉林
  长春: { lng: 125.3235, lat: 43.8171 },
  吉林: { lng: 126.5496, lat: 43.8379 },

  // 黑龙江
  哈尔滨: { lng: 126.5349, lat: 45.8038 },
  齐齐哈尔: { lng: 123.9182, lat: 47.3543 },
  大庆: { lng: 125.1038, lat: 46.5893 },
  牡丹江: { lng: 129.6332, lat: 44.5517 },

  // 江苏
  南京: { lng: 118.7969, lat: 32.0603 },
  无锡: { lng: 120.3119, lat: 31.4912 },
  徐州: { lng: 117.2841, lat: 34.2058 },
  常州: { lng: 119.9741, lat: 31.8112 },
  苏州: { lng: 120.5853, lat: 31.299 },
  南通: { lng: 120.8943, lat: 31.9802 },
  连云港: { lng: 119.2216, lat: 34.5967 },
  淮安: { lng: 119.0153, lat: 33.6104 },
  盐城: { lng: 120.1636, lat: 33.3474 },
  扬州: { lng: 119.4129, lat: 32.3942 },
  镇江: { lng: 119.4258, lat: 32.1878 },
  泰州: { lng: 119.9231, lat: 32.4558 },
  宿迁: { lng: 118.2752, lat: 33.963 },

  // 浙江
  杭州: { lng: 120.1551, lat: 30.2741 },
  宁波: { lng: 121.544, lat: 29.8683 },
  温州: { lng: 120.6994, lat: 27.9943 },
  嘉兴: { lng: 120.7555, lat: 30.7461 },
  湖州: { lng: 120.0868, lat: 30.8943 },
  绍兴: { lng: 120.5802, lat: 30.0302 },
  金华: { lng: 119.6474, lat: 29.0791 },
  台州: { lng: 121.4208, lat: 28.6564 },

  // 安徽
  合肥: { lng: 117.2272, lat: 31.8206 },
  芜湖: { lng: 118.4329, lat: 31.3529 },
  蚌埠: { lng: 117.3897, lat: 32.9163 },
  马鞍山: { lng: 118.5061, lat: 31.6707 },
  安庆: { lng: 117.0635, lat: 30.5435 },
  阜阳: { lng: 115.8142, lat: 32.8901 },

  // 福建
  福州: { lng: 119.2965, lat: 26.0745 },
  厦门: { lng: 118.0894, lat: 24.4798 },
  泉州: { lng: 118.6757, lat: 24.8741 },
  漳州: { lng: 117.6471, lat: 24.513 },
  莆田: { lng: 119.0078, lat: 25.4541 },

  // 江西
  南昌: { lng: 115.8582, lat: 28.6829 },
  赣州: { lng: 114.935, lat: 25.8318 },
  九江: { lng: 116.0019, lat: 29.7051 },
  上饶: { lng: 117.9434, lat: 28.4549 },

  // 山东
  济南: { lng: 117.12, lat: 36.6512 },
  青岛: { lng: 120.3826, lat: 36.0671 },
  淄博: { lng: 118.055, lat: 36.8135 },
  烟台: { lng: 121.4479, lat: 37.4638 },
  潍坊: { lng: 119.1618, lat: 36.7068 },
  济宁: { lng: 116.5872, lat: 35.4146 },
  威海: { lng: 122.1204, lat: 37.5131 },
  临沂: { lng: 118.3564, lat: 35.1047 },

  // 河南
  郑州: { lng: 113.6254, lat: 34.7466 },
  洛阳: { lng: 112.454, lat: 34.6197 },
  新乡: { lng: 113.9268, lat: 35.303 },
  南阳: { lng: 112.5283, lat: 32.9908 },
  开封: { lng: 114.3076, lat: 34.7971 },

  // 湖北
  武汉: { lng: 114.3054, lat: 30.5931 },
  宜昌: { lng: 111.2865, lat: 30.692 },
  襄阳: { lng: 112.1224, lat: 32.009 },
  荆州: { lng: 112.2397, lat: 30.3352 },

  // 湖南
  长沙: { lng: 112.9388, lat: 28.2282 },
  株洲: { lng: 113.134, lat: 27.8274 },
  湘潭: { lng: 112.944, lat: 27.8297 },
  衡阳: { lng: 112.572, lat: 26.8932 },
  岳阳: { lng: 113.1289, lat: 29.3571 },
  常德: { lng: 111.6985, lat: 29.0316 },

  // 广东
  广州: { lng: 113.2644, lat: 23.1291 },
  深圳: { lng: 114.0579, lat: 22.5431 },
  珠海: { lng: 113.5767, lat: 22.2707 },
  佛山: { lng: 113.1214, lat: 23.0215 },
  惠州: { lng: 114.4162, lat: 23.1118 },
  东莞: { lng: 113.7518, lat: 23.0207 },
  中山: { lng: 113.3928, lat: 22.5176 },
  江门: { lng: 113.0819, lat: 22.5787 },
  湛江: { lng: 110.3594, lat: 21.2707 },
  汕头: { lng: 116.682, lat: 23.3541 },

  // 广西
  南宁: { lng: 108.3665, lat: 22.817 },
  柳州: { lng: 109.4281, lat: 24.3264 },
  桂林: { lng: 110.2991, lat: 25.2742 },

  // 海南
  海口: { lng: 110.1983, lat: 20.044 },
  三亚: { lng: 109.512, lat: 18.2528 },

  // 四川
  成都: { lng: 104.0665, lat: 30.5723 },
  绵阳: { lng: 104.6791, lat: 31.4675 },
  南充: { lng: 106.1107, lat: 30.8378 },
  宜宾: { lng: 104.6434, lat: 28.7518 },
  乐山: { lng: 103.7656, lat: 29.5521 },

  // 贵州
  贵阳: { lng: 106.6302, lat: 26.6477 },
  遵义: { lng: 106.9274, lat: 27.7257 },

  // 云南
  昆明: { lng: 102.8329, lat: 24.8801 },
  大理: { lng: 100.2257, lat: 25.5894 },
  丽江: { lng: 100.233, lat: 26.8721 },
  曲靖: { lng: 103.7962, lat: 25.49 },

  // 西藏
  拉萨: { lng: 91.1721, lat: 29.6525 },

  // 陕西
  西安: { lng: 108.9398, lat: 34.3416 },
  咸阳: { lng: 108.709, lat: 34.3296 },
  宝鸡: { lng: 107.2375, lat: 34.3619 },

  // 甘肃
  兰州: { lng: 103.8343, lat: 36.0611 },
  天水: { lng: 105.7249, lat: 34.5809 },

  // 青海
  西宁: { lng: 101.7782, lat: 36.6171 },

  // 宁夏
  银川: { lng: 106.2309, lat: 38.4872 },

  // 新疆
  乌鲁木齐: { lng: 87.6168, lat: 43.8256 },
  喀什: { lng: 75.9897, lat: 39.4704 },
};

/** 省级行政区默认省会/中心映射，用于未收录地级市回退 */
export const CHINA_PROVINCE_CAPITAL: Record<string, string> = {
  北京: "北京",
  上海: "上海",
  天津: "天津",
  重庆: "重庆",
  河北: "石家庄",
  山西: "太原",
  内蒙古: "呼和浩特",
  辽宁: "沈阳",
  吉林: "长春",
  黑龙江: "哈尔滨",
  江苏: "南京",
  浙江: "杭州",
  安徽: "合肥",
  福建: "福州",
  江西: "南昌",
  山东: "济南",
  河南: "郑州",
  湖北: "武汉",
  湖南: "长沙",
  广东: "广州",
  广西: "南宁",
  海南: "海口",
  四川: "成都",
  贵州: "贵阳",
  云南: "昆明",
  西藏: "拉萨",
  陕西: "西安",
  甘肃: "兰州",
  青海: "西宁",
  宁夏: "银川",
  新疆: "乌鲁木齐",
  香港: "香港",
  澳门: "澳门",
  台湾: "台湾",
};

/** 海外常见留学与工作城市坐标字典（键名为小写英文或规范中文） */
export const GLOBAL_CITY_COORDS: Record<string, GeoCoord> = {
  // 日本
  tokyo: { lng: 139.6917, lat: 35.6895, zhName: "东京" },
  osaka: { lng: 135.5023, lat: 34.6937, zhName: "大阪" },
  kyoto: { lng: 135.7681, lat: 35.0116, zhName: "京都" },
  yokohama: { lng: 139.638, lat: 35.4437, zhName: "横滨" },
  nagoya: { lng: 136.9066, lat: 35.1815, zhName: "名古屋" },
  fukuoka: { lng: 130.4017, lat: 33.5902, zhName: "福冈" },
  sapporo: { lng: 141.3545, lat: 43.0618, zhName: "札幌" },

  // 韩国
  seoul: { lng: 126.978, lat: 37.5665, zhName: "首尔" },
  busan: { lng: 129.0756, lat: 35.1796, zhName: "釜山" },
  incheon: { lng: 126.7052, lat: 37.4563, zhName: "仁川" },

  // 新加坡 & 东南亚
  singapore: { lng: 103.8198, lat: 1.3521, zhName: "新加坡" },
  "kuala lumpur": { lng: 101.6869, lat: 3.139, zhName: "吉隆坡" },
  bangkok: { lng: 100.5018, lat: 13.7563, zhName: "曼谷" },
  jakarta: { lng: 106.8456, lat: -6.2088, zhName: "雅加达" },
  manila: { lng: 120.9842, lat: 14.5995, zhName: "马尼拉" },
  hanoi: { lng: 105.8342, lat: 21.0278, zhName: "河内" },
  "ho chi minh": { lng: 106.6297, lat: 10.8231, zhName: "胡志明市" },

  // 英国
  london: { lng: -0.1276, lat: 51.5072, zhName: "伦敦" },
  manchester: { lng: -2.2426, lat: 53.4808, zhName: "曼彻斯特" },
  edinburgh: { lng: -3.1883, lat: 55.9533, zhName: "爱丁堡" },
  birmingham: { lng: -1.8904, lat: 52.4862, zhName: "伯明翰" },
  oxford: { lng: -1.2577, lat: 51.752, zhName: "牛津" },
  cambridge: { lng: 0.1218, lat: 52.2053, zhName: "剑桥" },

  // 美国
  "new york": { lng: -74.006, lat: 40.7128, zhName: "纽约" },
  "los angeles": { lng: -118.2437, lat: 34.0522, zhName: "洛杉矶" },
  "san francisco": { lng: -122.4194, lat: 37.7749, zhName: "旧金山" },
  "san jose": { lng: -121.8863, lat: 37.3382, zhName: "圣何塞" },
  seattle: { lng: -122.3321, lat: 47.6062, zhName: "西雅图" },
  boston: { lng: -71.0589, lat: 42.3601, zhName: "波士顿" },
  chicago: { lng: -87.6298, lat: 41.8781, zhName: "芝加哥" },
  washington: { lng: -77.0369, lat: 38.9072, zhName: "华盛顿" },
  houston: { lng: -95.3698, lat: 29.7604, zhName: "休斯顿" },
  ashburn: { lng: -77.4874, lat: 39.0438, zhName: "阿什本" },
  "mountain view": { lng: -122.0839, lat: 37.3861, zhName: "山景城" },

  // 加拿大
  toronto: { lng: -79.3832, lat: 43.6532, zhName: "多伦多" },
  vancouver: { lng: -123.1207, lat: 49.2827, zhName: "温哥华" },
  montreal: { lng: -73.5673, lat: 45.5017, zhName: "蒙特利尔" },
  ottawa: { lng: -75.6972, lat: 45.4215, zhName: "渥太华" },

  // 澳大利亚 & 新西兰
  sydney: { lng: 151.2093, lat: -33.8688, zhName: "悉尼" },
  melbourne: { lng: 144.9631, lat: -37.8136, zhName: "墨尔本" },
  brisbane: { lng: 153.0251, lat: -27.4698, zhName: "布里斯班" },
  perth: { lng: 115.8605, lat: -31.9505, zhName: "珀斯" },
  canberra: { lng: 149.13, lat: -35.2809, zhName: "堪培拉" },
  auckland: { lng: 174.7633, lat: -36.8485, zhName: "奥克兰" },

  // 欧洲
  paris: { lng: 2.3522, lat: 48.8566, zhName: "巴黎" },
  lyon: { lng: 4.8357, lat: 45.764, zhName: "里昂" },
  berlin: { lng: 13.405, lat: 52.52, zhName: "柏林" },
  munich: { lng: 11.582, lat: 48.1351, zhName: "慕尼黑" },
  frankfurt: { lng: 8.6821, lat: 50.1109, zhName: "法兰克福" },
  hamburg: { lng: 9.9937, lat: 53.5511, zhName: "汉堡" },
  madrid: { lng: -3.7038, lat: 40.4168, zhName: "马德里" },
  barcelona: { lng: 2.1734, lat: 41.3851, zhName: "巴塞罗那" },
  rome: { lng: 12.4964, lat: 41.9028, zhName: "罗马" },
  milan: { lng: 9.19, lat: 45.4642, zhName: "米兰" },
  amsterdam: { lng: 4.9041, lat: 52.3676, zhName: "阿姆斯特丹" },
  zurich: { lng: 8.5417, lat: 47.3769, zhName: "苏黎世" },
  stockholm: { lng: 18.0686, lat: 59.3293, zhName: "斯德哥尔摩" },
  moscow: { lng: 37.6173, lat: 55.7558, zhName: "莫斯科" },
  "saint petersburg": { lng: 30.3351, lat: 59.9343, zhName: "圣彼得堡" },

  // 中东 / 南亚 / 拉美
  dubai: { lng: 55.2708, lat: 25.2048, zhName: "迪拜" },
  "new delhi": { lng: 77.209, lat: 28.6139, zhName: "新德里" },
  mumbai: { lng: 72.8777, lat: 19.076, zhName: "孟买" },
  "sao paulo": { lng: -46.6333, lat: -23.5505, zhName: "圣保罗" },
};

/** 国家代码到中文名称与首都/中心坐标兜底 */
export const COUNTRY_FALLBACK_COORDS: Record<string, GeoCoord & { countryZh: string }> = {
  CN: { lng: 116.4074, lat: 39.9042, zhName: "北京", countryZh: "中国" },
  US: { lng: -77.0369, lat: 38.9072, zhName: "美国", countryZh: "美国" },
  GB: { lng: -0.1276, lat: 51.5072, zhName: "英国", countryZh: "英国" },
  JP: { lng: 139.6917, lat: 35.6895, zhName: "日本", countryZh: "日本" },
  KR: { lng: 126.978, lat: 37.5665, zhName: "韩国", countryZh: "韩国" },
  SG: { lng: 103.8198, lat: 1.3521, zhName: "新加坡", countryZh: "新加坡" },
  AU: { lng: 151.2093, lat: -33.8688, zhName: "澳大利亚", countryZh: "澳大利亚" },
  CA: { lng: -79.3832, lat: 43.6532, zhName: "加拿大", countryZh: "加拿大" },
  DE: { lng: 13.405, lat: 52.52, zhName: "德国", countryZh: "德国" },
  FR: { lng: 2.3522, lat: 48.8566, zhName: "法国", countryZh: "法国" },
  ES: { lng: -3.7038, lat: 40.4168, zhName: "西班牙", countryZh: "西班牙" },
  IT: { lng: 12.4964, lat: 41.9028, zhName: "意大利", countryZh: "意大利" },
  NL: { lng: 4.9041, lat: 52.3676, zhName: "荷兰", countryZh: "荷兰" },
  CH: { lng: 8.5417, lat: 47.3769, zhName: "瑞士", countryZh: "瑞士" },
  SE: { lng: 18.0686, lat: 59.3293, zhName: "瑞典", countryZh: "瑞典" },
  RU: { lng: 37.6173, lat: 55.7558, zhName: "俄罗斯", countryZh: "俄罗斯" },
  MY: { lng: 101.6869, lat: 3.139, zhName: "马来西亚", countryZh: "马来西亚" },
  TH: { lng: 100.5018, lat: 13.7563, zhName: "泰国", countryZh: "泰国" },
  ID: { lng: 106.8456, lat: -6.2088, zhName: "印度尼西亚", countryZh: "印度尼西亚" },
  VN: { lng: 105.8342, lat: 21.0278, zhName: "越南", countryZh: "越南" },
  PH: { lng: 120.9842, lat: 14.5995, zhName: "菲律宾", countryZh: "菲律宾" },
  IN: { lng: 77.209, lat: 28.6139, zhName: "印度", countryZh: "印度" },
  NZ: { lng: 174.7633, lat: -36.8485, zhName: "新西兰", countryZh: "新西兰" },
  AE: { lng: 55.2708, lat: 25.2048, zhName: "阿联酋", countryZh: "阿联酋" },
  BR: { lng: -46.6333, lat: -23.5505, zhName: "巴西", countryZh: "巴西" },
  IE: { lng: -6.2603, lat: 53.3498, zhName: "爱尔兰", countryZh: "爱尔兰" },
  SA: { lng: 46.6753, lat: 24.7136, zhName: "沙特阿拉伯", countryZh: "沙特阿拉伯" },
  MX: { lng: -99.1332, lat: 19.4326, zhName: "墨西哥", countryZh: "墨西哥" },
};

export function normalizeCnAdminName(raw: string | undefined | null): string {
  if (!raw) return "";
  return raw
    .trim()
    .replace(/(特别行政区|维吾尔自治区|壮族自治区|回族自治区|自治区|省|市)$/u, "")
    .trim();
}
