export const monitoringStationCategories = [
  '省控断面',
  '国控断面',
  '重要湖库',
  '饮用水源地',
  '自动监测站',
] as const

export const monitoringDataSources = ['环保', '水利', '兵团自建'] as const

export type MonitoringStationCategory = (typeof monitoringStationCategories)[number]
export type MonitoringDataSource = (typeof monitoringDataSources)[number]
export type MonitoringStationStatus = '在线' | '离线' | '异常'

export interface MonitoringMetrics {
  waterLevel: string
  flow: string
  ph: string
  dissolvedOxygen: string
  turbidity: string
  temperature: string
}

export interface MonitoringStation {
  id: string
  code: string
  name: string
  region: string
  category: MonitoringStationCategory
  waterName: string
  targetQuality: string
  dataSource: MonitoringDataSource
  longitude: string
  latitude: string
  remark: string
  sort: number
  status: MonitoringStationStatus
  updatedAt: string
  metrics: MonitoringMetrics
}

interface StationSeed {
  name: string
  region: string
  category: MonitoringStationCategory
  waterName: string
  targetQuality: string
  dataSource: MonitoringDataSource
  longitude: string
  latitude: string
}

const stationSeeds: StationSeed[] = [
  {
    name: '盖子河三道桥',
    region: '第三师 / 41团',
    category: '省控断面',
    waterName: '盖孜河',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '75.9683',
    latitude: '39.2845',
  },
  {
    name: '叶尔羌河第三师图木舒克市',
    region: '第三师 / 图木舒克市',
    category: '省控断面',
    waterName: '叶尔羌河',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '79.0732',
    latitude: '39.8701',
  },
  {
    name: '阿拉尔',
    region: '第一师 / 阿拉尔市',
    category: '省控断面',
    waterName: '塔里木河干流',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '81.2782',
    latitude: '40.5480',
  },
  {
    name: '十四团',
    region: '第一师 / 14团',
    category: '省控断面',
    waterName: '塔里木河干流',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '81.6215',
    latitude: '40.4336',
  },
  {
    name: '霍城63团（伊犁河大桥）',
    region: '第四师 / 63团',
    category: '省控断面',
    waterName: '伊犁河',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '80.8741',
    latitude: '43.9824',
  },
  {
    name: '三道河边防连',
    region: '第四师 / 62团',
    category: '省控断面',
    waterName: '霍尔果斯河',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '80.4129',
    latitude: '44.2017',
  },
  {
    name: '中哈会晤处',
    region: '第四师 / 霍尔果斯市',
    category: '省控断面',
    waterName: '霍尔果斯河',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '80.3918',
    latitude: '44.1931',
  },
  {
    name: '82团铁路桥',
    region: '第五师 / 82团',
    category: '省控断面',
    waterName: '精河',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '82.5762',
    latitude: '44.5928',
  },
  {
    name: '老龙口',
    region: '第七师 / 胡杨河市',
    category: '省控断面',
    waterName: '奎屯河',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '84.7218',
    latitude: '44.6216',
  },
  {
    name: '奎屯河大桥',
    region: '第七师 / 奎屯市',
    category: '省控断面',
    waterName: '奎屯河',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '84.9015',
    latitude: '44.4238',
  },
  {
    name: '黄沟二库',
    region: '第七师 / 130团',
    category: '重要湖库',
    waterName: '奎屯河',
    targetQuality: 'Ⅲ类',
    dataSource: '水利',
    longitude: '84.6126',
    latitude: '44.7873',
  },
  {
    name: '肯斯瓦特',
    region: '第八师 / 石河子市',
    category: '省控断面',
    waterName: '玛纳斯河',
    targetQuality: 'Ⅱ类',
    dataSource: '环保',
    longitude: '85.9984',
    latitude: '43.9812',
  },
  {
    name: '玛纳斯电厂',
    region: '第八师 / 玛纳斯县',
    category: '省控断面',
    waterName: '玛纳斯河',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '86.0818',
    latitude: '44.2016',
  },
  {
    name: '62团共荣水库自动水位站#1',
    region: '第四师 / 62团 / 10连',
    category: '重要湖库',
    waterName: '霍尔果斯河',
    targetQuality: 'Ⅱ类',
    dataSource: '水利',
    longitude: '80.5261',
    latitude: '44.1452',
  },
  {
    name: '青格达湖水源地',
    region: '第六师 / 101团 / 1连',
    category: '饮用水源地',
    waterName: '青格达湖',
    targetQuality: 'Ⅲ类',
    dataSource: '水利',
    longitude: '87.5816',
    latitude: '44.1293',
  },
  {
    name: '博斯腾湖大湖区',
    region: '第二师 / 27团 / 1连',
    category: '重要湖库',
    waterName: '博斯腾湖',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '86.7462',
    latitude: '42.0448',
  },
  {
    name: '孔雀河铁门关断面',
    region: '第二师 / 铁门关市',
    category: '省控断面',
    waterName: '孔雀河',
    targetQuality: 'Ⅲ类',
    dataSource: '兵团自建',
    longitude: '86.1665',
    latitude: '41.8275',
  },
  {
    name: '玛纳斯河红山嘴断面',
    region: '第八师 / 143团 / 3连',
    category: '省控断面',
    waterName: '玛纳斯河',
    targetQuality: 'Ⅱ类',
    dataSource: '兵团自建',
    longitude: '86.0811',
    latitude: '43.8717',
  },
  {
    name: '塔里木河阿拉尔大桥',
    region: '第一师 / 阿拉尔市',
    category: '国控断面',
    waterName: '塔里木河干流',
    targetQuality: 'Ⅲ类',
    dataSource: '水利',
    longitude: '81.2907',
    latitude: '40.5324',
  },
  {
    name: '台特玛湖生态断面',
    region: '第二师 / 36团',
    category: '重要湖库',
    waterName: '台特玛湖',
    targetQuality: 'Ⅲ类',
    dataSource: '水利',
    longitude: '87.9514',
    latitude: '39.0682',
  },
  {
    name: '艾比湖东岸站',
    region: '第五师 / 90团 / 1连',
    category: '重要湖库',
    waterName: '艾比湖',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '83.0218',
    latitude: '44.7625',
  },
  {
    name: '乌伦古湖水质站',
    region: '第十师 / 福海县',
    category: '重要湖库',
    waterName: '乌伦古湖',
    targetQuality: 'Ⅲ类',
    dataSource: '水利',
    longitude: '87.2418',
    latitude: '47.3156',
  },
  {
    name: '开都河上游站',
    region: '第二师 / 21团',
    category: '省控断面',
    waterName: '开都河',
    targetQuality: 'Ⅱ类',
    dataSource: '兵团自建',
    longitude: '86.4262',
    latitude: '42.2815',
  },
  {
    name: '乌鲁木齐河青年渠站',
    region: '第十二师 / 104团',
    category: '省控断面',
    waterName: '乌鲁木齐河',
    targetQuality: 'Ⅲ类',
    dataSource: '环保',
    longitude: '87.5146',
    latitude: '43.4928',
  },
  {
    name: '石河子北湖自动站',
    region: '第八师 / 石河子市',
    category: '自动监测站',
    waterName: '玛纳斯河',
    targetQuality: 'Ⅲ类',
    dataSource: '兵团自建',
    longitude: '86.0264',
    latitude: '44.3725',
  },
]

const statusFor = (index: number): MonitoringStationStatus => {
  if (index === 6 || index === 17) return '离线'
  if (index === 22) return '异常'
  return '在线'
}

export const createMonitoringMetrics = (index: number): MonitoringMetrics => ({
  waterLevel: `${(3.2 + (index % 8) * 0.42).toFixed(2)} m`,
  flow: `${(18.4 + (index % 7) * 3.7).toFixed(1)} m³/s`,
  ph: (7.1 + (index % 5) * 0.12).toFixed(1),
  dissolvedOxygen: `${(6.8 + (index % 4) * 0.45).toFixed(1)} mg/L`,
  turbidity: `${(4.2 + (index % 9) * 1.15).toFixed(1)} NTU`,
  temperature: `${(8.4 + (index % 6) * 1.25).toFixed(1)} ℃`,
})

export const monitoringStations: MonitoringStation[] = stationSeeds.map((seed, index) => {
  const minute = String((index * 3 + 8) % 60).padStart(2, '0')
  const status = statusFor(index)

  return {
    ...seed,
    id: `station-${String(index + 1).padStart(3, '0')}`,
    code: `2020061519332${String(index + 1).padStart(5, '0')}`,
    remark:
      seed.category === '重要湖库'
        ? '重点湖库水质与水位联合监测站点。'
        : '纳入兵团河湖长制监测数据汇聚范围。',
    sort: index + 1,
    status,
    updatedAt:
      status === '离线'
        ? `2026-12-15 11:${minute}`
        : `2026-12-15 16:${minute}`,
    metrics: createMonitoringMetrics(index),
  }
})
