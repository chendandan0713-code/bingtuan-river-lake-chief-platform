import manasImage from '@/assets/rivers/river-manas.jpg'
import tarimImage from '@/assets/rivers/river-tarim.jpg'
import kongqueImage from '@/assets/rivers/river-kongque.jpg'

export type ManagementLevel = '兵团级' | '师级' | '团级' | '连级'

export interface RiverSection {
  id: string
  name: string
  sectionCode: string
  length: string
  chief: string
  division?: string
  managementLevel: ManagementLevel
  note?: string
  image?: string
}

export interface LakeSection {
  id: string
  name: string
  sectionCode: string
  area: string
  chief: string
  division?: string
  managementLevel: ManagementLevel
  note?: string
  image?: string
}

export interface RiverProfile {
  riverName: string
  totalLength: string
  basinArea: string
  deputyChief: string
  status: string
  goal: string
  sections: RiverSection[]
}

export interface LakeProfile {
  nameSource: string
  aliases: string
  crossingType: string
  primaryBasin: string
  waterSystem: string
  nameNote: string
  waterArea: string
  salinity: string
  iceLake: string
  capacity: string
  averageDepth: string
  maxDepth: string
  longitude: string
  latitude: string
  inflowRivers: string
  outflowRivers: string
}

export interface WaterEntry {
  id: string
  name: string
  type: '河流' | '湖泊' | '水库'
  code: string
  sectionCode: string
  sectionName?: string
  length: string
  division: string
  administrativeDivisions?: string[]
  imageName: string
  managementLevel: ManagementLevel
  chief: string
  image?: string
  profile?: RiverProfile
  lakeProfile?: LakeProfile
  lakeSections?: LakeSection[]
}

export const chiefLevels = ['兵团级', '师级', '团级', '连级'] as const

export type ChiefLevel = (typeof chiefLevels)[number]

export const chiefTypes = ['总河湖长', '副总河湖长', '河长', '湖长'] as const

export type ChiefType = (typeof chiefTypes)[number]

export interface ChiefEntry {
  id: string
  name: string
  level: ChiefLevel
  type: ChiefType
  code: string
  managedSections: string
  managedWaterIds: string[]
  region: string
}

export interface ReservoirStatEntry {
  id: string
  name: string
  formerName: string
  type: '大型水库' | '中型水库' | '小型水库'
  reservoirType: '山区水库' | '平原水库' | '地下水库'
  registrationNo: string
  capacity: string
  division: string
  basin: string
  waterSystem: string
  relatedRiver: string
  scale: string
  reservoirGrade: 'Ⅰ' | 'Ⅱ' | 'Ⅲ' | 'Ⅳ' | 'Ⅴ'
  reservoirFunction: string
  floodControlTask: boolean
  waterSupplySource: string
  linkedReservoir: string
  longitude: string
  latitude: string
  note: string
  image?: string
  monitoring: {
    waterLevel: string
    storage: string
    inflow: string
    outflow: string
  }
  topography: '山区' | '平原'
  managementLevel: '师级' | '团级' | '连级'
}

export const riverEntries: WaterEntry[] = [
  {
    id: 'rv-659001',
    name: '玛纳斯河',
    type: '河流',
    code: 'BT-RV-659001',
    sectionCode: 'BT-RS-659001-01',
    sectionName: '石河子段',
    length: '48.6 km',
    division: '第八师 / 143团 / 3连',
    administrativeDivisions: ['第八师', '第六师'],
    imageName: 'MNS_143T_03L_断面实景.jpg',
    managementLevel: '兵团级',
    chief: '陈志远',
    image: manasImage,
    profile: {
      riverName: '玛纳斯河',
      totalLength: '132.7 km',
      basinArea: '5,156 km²',
      deputyChief: '王海涛',
      status: '玛纳斯河是准噶尔盆地南缘重要水系，石河子段承担灌区输水、生态补水和岸线保护等功能。',
      goal: '河畅、水清、岸绿、景美',
      sections: [
        { id: 'mns-01', name: '玛纳斯河（红山嘴段）', sectionCode: 'BT-RS-659001-00', length: '54.2 km', chief: '陈志远', division: '第八师 / 143团 / 3连', managementLevel: '兵团级' },
        { id: 'mns-02', name: '玛纳斯河（石河子段）', sectionCode: 'BT-RS-659001-01', length: '48.6 km', chief: '陈志远', division: '第八师 / 144团 / 4连', managementLevel: '师级' },
        { id: 'mns-03', name: '玛纳斯河（下野地段）', sectionCode: 'BT-RS-659001-02', length: '29.9 km', chief: '周立强', division: '第六师 / 102团 / 2连', managementLevel: '团级' },
      ],
    },
  },
  {
    id: 'rv-659002',
    name: '塔里木河干流',
    type: '河流',
    code: 'BT-RV-659002',
    sectionCode: 'BT-RS-659002-04',
    sectionName: '阿拉尔段',
    length: '72.4 km',
    division: '第一师 / 12团 / 8连',
    administrativeDivisions: ['第一师', '第二师', '第三师'],
    imageName: 'TLM_12T_08L_岸线巡查.jpg',
    managementLevel: '兵团级',
    chief: '李建军',
    image: tarimImage,
    profile: {
      riverName: '塔里木河干流',
      totalLength: '1,321 km',
      basinArea: '10.2 万km²',
      deputyChief: '赵刚',
      status: '阿拉尔段位于塔里木河上游灌区，重点保障农业取水、河道行洪和两岸生态廊道安全。',
      goal: '防洪安澜、水系连通、生态健康',
      sections: [
        { id: 'tlm-01', name: '塔里木河干流（上游段）', sectionCode: 'BT-RS-659002-02', length: '63.8 km', chief: '李建军', division: '第一师 / 1团 / 1连', managementLevel: '兵团级' },
        { id: 'tlm-02', name: '塔里木河干流（阿拉尔段）', sectionCode: 'BT-RS-659002-04', length: '72.4 km', chief: '李建军', division: '第一师 / 12团 / 8连', managementLevel: '师级' },
        { id: 'tlm-03', name: '塔里木河干流（下游段）', sectionCode: 'BT-RS-659002-07', length: '58.1 km', chief: '赵刚', division: '第三师 / 42团 / 6连', managementLevel: '师级' },
      ],
    },
  },
  {
    id: 'rv-659005',
    name: '孔雀河',
    type: '河流',
    code: 'BT-RV-659005',
    sectionCode: 'BT-RS-659005-02',
    sectionName: '库尔勒垦区段',
    length: '31.8 km',
    division: '第二师 / 29团 / 5连',
    administrativeDivisions: ['第二师', '第一师'],
    imageName: 'KQH_29T_05L_生态护岸.jpg',
    managementLevel: '师级',
    chief: '王海涛',
    image: kongqueImage,
    profile: {
      riverName: '孔雀河',
      totalLength: '785 km',
      basinArea: '4.46 万km²',
      deputyChief: '张晓明',
      status: '孔雀河流经库尔勒垦区，兼顾城市生态景观、灌区供水与博斯腾湖水系连通。',
      goal: '水量可控、水质稳定、岸线整洁',
      sections: [
        { id: 'kqh-01', name: '孔雀河（铁门关段）', sectionCode: 'BT-RS-659005-00', length: '26.5 km', chief: '王海涛', division: '第二师 / 29团 / 5连', managementLevel: '师级' },
        { id: 'kqh-02', name: '孔雀河（库尔勒垦区段）', sectionCode: 'BT-RS-659005-02', length: '31.8 km', chief: '王海涛', division: '第二师 / 30团 / 3连', managementLevel: '师级' },
        { id: 'kqh-03', name: '孔雀河（普惠段）', sectionCode: 'BT-RS-659005-04', length: '35.6 km', chief: '赵刚', division: '第一师 / 12团 / 8连', managementLevel: '团级' },
      ],
    },
  },
  {
    id: 'rv-659008',
    name: '老龙河',
    type: '河流',
    code: 'BT-RV-659008',
    sectionCode: 'BT-RS-659008-01',
    sectionName: '五家渠西段',
    length: '22.5 km',
    division: '第六师 / 102团 / 2连',
    administrativeDivisions: ['第六师', '第八师'],
    imageName: 'LLH_102T_02L_河道全景.jpg',
    managementLevel: '师级',
    chief: '张晓明',
    profile: {
      riverName: '老龙河',
      totalLength: '145 km',
      basinArea: '2,860 km²',
      deputyChief: '周立强',
      status: '老龙河承担五家渠灌区排水与生态补水任务，西段岸线以农田防护和湿地修复为重点。',
      goal: '水系畅通、岸线稳固、水质达标',
      sections: [
        { id: 'llh-01', name: '老龙河（城区段）', sectionCode: 'BT-RS-659008-00', length: '18.7 km', chief: '张晓明', division: '第六师 / 101团 / 2连', managementLevel: '师级' },
        { id: 'llh-02', name: '老龙河（五家渠西段）', sectionCode: 'BT-RS-659008-01', length: '22.5 km', chief: '张晓明', division: '第六师 / 102团 / 2连', managementLevel: '师级' },
        { id: 'llh-03', name: '老龙河（灌区尾段）', sectionCode: 'BT-RS-659008-03', length: '16.3 km', chief: '周立强', division: '第八师 / 144团 / 4连', managementLevel: '团级' },
      ],
    },
  },
  {
    id: 'rv-659014',
    name: '金沟河支渠',
    type: '河流',
    code: 'BT-RV-659014',
    sectionCode: 'BT-RS-659014-03',
    sectionName: '安集海段',
    length: '14.2 km',
    division: '第八师 / 142团 / 6连',
    administrativeDivisions: ['第八师', '第七师'],
    imageName: 'JGH_142T_06L_引水闸口.jpg',
    managementLevel: '团级',
    chief: '周立强',
    profile: {
      riverName: '金沟河支渠',
      totalLength: '64 km',
      basinArea: '860 km²',
      deputyChief: '李建军',
      status: '金沟河支渠承担安集海灌区输配水任务，重点河段已开展引水闸口和岸线环境整治。',
      goal: '输配水安全、渠岸整洁、监测覆盖',
      sections: [
        { id: 'jgh-01', name: '金沟河支渠（渠首段）', sectionCode: 'BT-RS-659014-01', length: '20.4 km', chief: '周立强', division: '第八师 / 142团 / 6连', managementLevel: '团级' },
        { id: 'jgh-02', name: '金沟河支渠（安集海段）', sectionCode: 'BT-RS-659014-03', length: '14.2 km', chief: '周立强', division: '第八师 / 142团 / 6连', managementLevel: '团级' },
        { id: 'jgh-03', name: '金沟河支渠（灌区尾段）', sectionCode: 'BT-RS-659014-05', length: '18.6 km', chief: '赵刚', division: '第七师 / 131团 / 4连', managementLevel: '连级' },
      ],
    },
  },
  {
    id: 'rv-659021',
    name: '团结排碱沟',
    type: '河流',
    code: 'BT-RV-659021',
    sectionCode: 'BT-RS-659021-01',
    sectionName: '下游段',
    length: '6.9 km',
    division: '第二师 / 22团 / 11连',
    administrativeDivisions: ['第二师', '第一师'],
    imageName: 'TJP_22T_11L_公示牌.jpg',
    managementLevel: '连级',
    chief: '赵刚',
    profile: {
      riverName: '团结排碱沟',
      totalLength: '28 km',
      basinArea: '326 km²',
      deputyChief: '王海涛',
      status: '团结排碱沟主要承担22团灌区排盐排碱功能，下游段以沟道清淤和岸坡整治为重点。',
      goal: '排水通畅、岸坡安全、沿线无乱堆',
      sections: [
        { id: 'tjp-01', name: '团结排碱沟（上游段）', sectionCode: 'BT-RS-659021-00', length: '9.8 km', chief: '赵刚', division: '第二师 / 22团 / 11连', managementLevel: '连级' },
        { id: 'tjp-02', name: '团结排碱沟（下游段）', sectionCode: 'BT-RS-659021-01', length: '6.9 km', chief: '赵刚', division: '第二师 / 22团 / 11连', managementLevel: '连级' },
        { id: 'tjp-03', name: '团结排碱沟（汇口段）', sectionCode: 'BT-RS-659021-02', length: '7.2 km', chief: '周立强', division: '第一师 / 12团 / 8连', managementLevel: '连级' },
      ],
    },
  },
]

export const lakeEntries: WaterEntry[] = [
  {
    id: 'lk-bosten',
    name: '博斯腾湖',
    type: '湖泊',
    code: 'BT-LK-659101',
    sectionCode: 'BT-LS-659101-01',
    sectionName: '博斯腾湖主湖片',
    length: '水域 988 km²',
    division: '第二师 / 27团 / 1连',
    imageName: 'BSTH_27T_01L_湖面全景.jpg',
    managementLevel: '兵团级',
    chief: '陈志远',
    image: kongqueImage,
    lakeProfile: {
      nameSource: '1. 国家地名信息库',
      aliases: '巴格拉什湖',
      crossingType: '5. 县界内',
      primaryBasin: '开都河流域',
      waterSystem: '开都河水系',
      nameNote: '博斯腾湖古称“西海”，是新疆重要的内陆淡水湖。',
      waterArea: '988.00 km²',
      salinity: '1. 淡水湖',
      iceLake: '2. 否',
      capacity: '88,000.00 万 m³',
      averageDepth: '8.90 m',
      maxDepth: '17.00 m',
      longitude: `86°44′52.12″`,
      latitude: `41°58′18.30″`,
      inflowRivers: '开都河、黄水沟、清水河',
      outflowRivers: '孔雀河',
    },
    lakeSections: [
      { id: 'bsth-01', name: '博斯腾湖大湖片区', sectionCode: 'BT-LS-659101-00', area: '968 km²', chief: '陈志远', division: '第二师 / 27团 / 1连', managementLevel: '兵团级' },
      { id: 'bsth-02', name: '博斯腾湖小湖片区', sectionCode: 'BT-LS-659101-02', area: '20 km²', chief: '王海涛', division: '第二师 / 27团 / 3连', managementLevel: '师级' },
    ],
  },
  {
    id: 'lk-ulungur',
    name: '乌伦古湖',
    type: '湖泊',
    code: 'BT-LK-659102',
    sectionCode: 'BT-LS-659102-01',
    sectionName: '乌伦古湖主湖片',
    length: '水域 827 km²',
    division: '第十师 / 188团 / 1连',
    imageName: 'WLGH_188T_01L_湖滨带.jpg',
    managementLevel: '师级',
    chief: '李建军',
    image: kongqueImage,
    lakeProfile: {
      nameSource: '1. 国家地名信息库',
      aliases: '布伦托海',
      crossingType: '4. 跨县',
      primaryBasin: '乌伦古河流域',
      waterSystem: '乌伦古湖水系',
      nameNote: '乌伦古湖由大海子、中海子等湖区组成，是阿勒泰地区重要渔业水域。',
      waterArea: '827.00 km²',
      salinity: '1. 淡水湖',
      iceLake: '2. 否',
      capacity: '59,000.00 万 m³',
      averageDepth: '8.50 m',
      maxDepth: '18.00 m',
      longitude: `87°20′16.80″`,
      latitude: `47°15′42.40″`,
      inflowRivers: '乌伦古河',
      outflowRivers: '乌伦古河',
    },
    lakeSections: [
      { id: 'wlgh-01', name: '乌伦古湖大海子', sectionCode: 'BT-LS-659102-00', area: '711 km²', chief: '李建军', division: '第十师 / 188团 / 1连', managementLevel: '师级' },
      { id: 'wlgh-02', name: '乌伦古湖中海子', sectionCode: 'BT-LS-659102-02', area: '116 km²', chief: '周立强', division: '第十师 / 188团 / 4连', managementLevel: '团级' },
    ],
  },
  {
    id: 'lk-taitema',
    name: '台特玛湖',
    type: '湖泊',
    code: 'BT-LK-659103',
    sectionCode: 'BT-LS-659103-02',
    sectionName: '台特玛湖主湖片',
    length: '水域 320 km²',
    division: '第二师 / 36团 / 2连',
    imageName: 'TTMH_36T_02L_生态补水.jpg',
    managementLevel: '师级',
    chief: '王海涛',
    image: kongqueImage,
    lakeProfile: {
      nameSource: '3. 第一次全国水利普查',
      aliases: '台特马湖',
      crossingType: '5. 县界内',
      primaryBasin: '塔里木河流域',
      waterSystem: '塔里木河水系',
      nameNote: '台特玛湖位于塔里木河尾闾，生态补水后水域面积随来水条件变化。',
      waterArea: '320.00 km²',
      salinity: '2. 咸水湖',
      iceLake: '2. 否',
      capacity: '12,000.00 万 m³',
      averageDepth: '1.50 m',
      maxDepth: '3.20 m',
      longitude: `88°22′08.40″`,
      latitude: `39°27′36.00″`,
      inflowRivers: '塔里木河、车尔臣河',
      outflowRivers: '无',
    },
    lakeSections: [
      { id: 'ttmh-01', name: '台特玛湖主湖区', sectionCode: 'BT-LS-659103-00', area: '286 km²', chief: '王海涛', division: '第二师 / 36团 / 2连', managementLevel: '师级' },
      { id: 'ttmh-02', name: '台特玛湖入湖湿地', sectionCode: 'BT-LS-659103-02', area: '34 km²', chief: '赵刚', division: '第二师 / 36团 / 4连', managementLevel: '团级' },
    ],
  },
  {
    id: 'lk-ebinur',
    name: '艾比湖',
    type: '湖泊',
    code: 'BT-LK-659104',
    sectionCode: 'BT-LS-659104-01',
    sectionName: '艾比湖主湖片',
    length: '水域 650 km²',
    division: '第五师 / 90团 / 1连',
    imageName: 'ABH_90T_01L_湿地监测.jpg',
    managementLevel: '兵团级',
    chief: '张晓明',
    image: kongqueImage,
    lakeProfile: {
      nameSource: '1. 国家地名信息库',
      aliases: '艾比淖尔',
      crossingType: '4. 跨县',
      primaryBasin: '艾比湖流域',
      waterSystem: '艾比湖水系',
      nameNote: '艾比湖是准噶尔盆地西部重要的咸水湖和湿地生态区。',
      waterArea: '650.00 km²',
      salinity: '2. 咸水湖',
      iceLake: '1. 是',
      capacity: '76,000.00 万 m³',
      averageDepth: '2.40 m',
      maxDepth: '3.80 m',
      longitude: `82°52′12.00″`,
      latitude: `44°52′30.00″`,
      inflowRivers: '博尔塔拉河、精河、奎屯河',
      outflowRivers: '无',
    },
    lakeSections: [
      { id: 'abh-01', name: '艾比湖主湖面', sectionCode: 'BT-LS-659104-00', area: '610 km²', chief: '张晓明', division: '第五师 / 90团 / 1连', managementLevel: '兵团级' },
      { id: 'abh-02', name: '艾比湖东岸湖湾', sectionCode: 'BT-LS-659104-02', area: '40 km²', chief: '李建军', division: '第五师 / 90团 / 3连', managementLevel: '师级' },
    ],
  },
  {
    id: 'lk-qinggeda',
    name: '青格达湖',
    type: '湖泊',
    code: 'BT-LK-659105',
    sectionCode: 'BT-LS-659105-01',
    sectionName: '青格达湖主湖片',
    length: '水域 36 km²',
    division: '第六师 / 101团 / 1连',
    imageName: 'QGDH_101T_01L_水源地.jpg',
    managementLevel: '师级',
    chief: '周立强',
    image: kongqueImage,
    lakeProfile: {
      nameSource: '1. 国家地名信息库',
      aliases: '猛进水库',
      crossingType: '5. 县界内',
      primaryBasin: '头屯河流域',
      waterSystem: '头屯河水系',
      nameNote: '青格达湖兼具城市景观、生态调节和供水保障功能。',
      waterArea: '36.00 km²',
      salinity: '1. 淡水湖',
      iceLake: '2. 否',
      capacity: '5,000.00 万 m³',
      averageDepth: '7.50 m',
      maxDepth: '12.00 m',
      longitude: `87°31′48.00″`,
      latitude: `44°05′24.00″`,
      inflowRivers: '头屯河',
      outflowRivers: '猛进干渠',
    },
    lakeSections: [
      { id: 'qgdh-01', name: '青格达湖主湖面', sectionCode: 'BT-LS-659105-00', area: '29 km²', chief: '周立强', division: '第六师 / 101团 / 1连', managementLevel: '师级' },
      { id: 'qgdh-02', name: '青格达湖水源涵养区', sectionCode: 'BT-LS-659105-02', area: '7 km²', chief: '赵刚', division: '第六师 / 101团 / 2连', managementLevel: '团级' },
    ],
  },
]

export const reservoirDivisions = [
  '第一师',
  '第二师',
  '第三师',
  '第四师',
  '第五师',
  '第六师',
  '第七师',
  '第八师',
  '第九师',
  '第十师',
  '第十一师',
  '第十二师',
  '第十三师',
  '第十四师',
]

const reservoirSupplySources = ['玛纳斯河', '开都河', '塔里木河', '孔雀河', '艾比湖', '地下水']
const reservoirSourceMeta: Record<
  string,
  Pick<ReservoirStatEntry, 'basin' | 'waterSystem' | 'relatedRiver'>
> = {
  玛纳斯河: { basin: '玛纳斯河流域', waterSystem: '玛纳斯河水系', relatedRiver: '玛纳斯河' },
  开都河: { basin: '开都河流域', waterSystem: '开都河水系', relatedRiver: '开都河' },
  塔里木河: { basin: '塔里木河流域', waterSystem: '塔里木河水系', relatedRiver: '塔里木河干流' },
  孔雀河: { basin: '塔里木河流域', waterSystem: '塔里木河水系', relatedRiver: '孔雀河' },
  艾比湖: { basin: '艾比湖流域', waterSystem: '艾比湖水系', relatedRiver: '博尔塔拉河' },
  地下水: { basin: '准噶尔盆地南缘流域', waterSystem: '准噶尔盆地地下水系统', relatedRiver: '无' },
}
const reservoirFunctions = [
  '灌溉、防洪、生态补水',
  '灌溉、供水、防洪',
  '供水、灌溉、生态补水',
  '防洪、灌溉',
  '供水、生态补水',
]

export const reservoirEntries: ReservoirStatEntry[] = Array.from({ length: 160 }, (_, index) => {
  const managementLevel: ReservoirStatEntry['managementLevel'] =
    index < 30 ? '师级' : index < 140 ? '团级' : '连级'
  const indexWithinLevel =
    managementLevel === '师级' ? index : managementLevel === '团级' ? index - 30 : index - 140
  const type: ReservoirStatEntry['type'] =
    managementLevel === '师级'
      ? indexWithinLevel < 8
        ? '大型水库'
        : indexWithinLevel < 24
          ? '中型水库'
          : '小型水库'
      : managementLevel === '团级'
        ? indexWithinLevel < 10
          ? '大型水库'
          : indexWithinLevel < 46
            ? '中型水库'
            : '小型水库'
        : '小型水库'
  const divisionName = reservoirDivisions[index % reservoirDivisions.length]
  const division = `${divisionName} / ${(index % 6) + 1}团 / ${(index % 9) + 1}连`
  const capacityWan =
    type === '大型水库'
      ? 8200 + index * 43
      : type === '中型水库'
        ? 860 + index * 27
        : 120 + index * 11
  const storageWan = Math.round(capacityWan * (0.62 + (index % 20) * 0.012))
  const inflow = 7.5 + (index % 19) * 1.15
  const outflow = Math.max(2.4, inflow - (index % 5) * 0.9)
  const topography: ReservoirStatEntry['topography'] = index % 3 === 0 ? '山区' : '平原'
  const waterSupplySource = reservoirSupplySources[index % reservoirSupplySources.length]
  const sourceMeta = reservoirSourceMeta[waterSupplySource] ?? reservoirSourceMeta['玛纳斯河']
  const reservoirType: ReservoirStatEntry['reservoirType'] =
    index % 19 === 18 ? '地下水库' : `${topography}水库`
  const scale =
    type === '大型水库'
      ? index % 2 === 0
        ? '大（2）型'
        : '大（1）型'
      : type === '中型水库'
        ? '中型'
        : index % 2 === 0
          ? '小（1）型'
          : '小（2）型'
  const reservoirGrade: ReservoirStatEntry['reservoirGrade'] =
    scale === '大（1）型'
      ? 'Ⅰ'
      : scale === '大（2）型'
        ? 'Ⅱ'
        : scale === '中型'
          ? 'Ⅲ'
          : scale === '小（1）型'
            ? 'Ⅳ'
            : 'Ⅴ'
  const name = `${divisionName}${type.replace('水库', '')}水库${index + 1}`
  const formerName = `${divisionName}原${topography}${type}`
  const longitude = (
    79.2 +
    (index % 17) * 1.02 +
    ((index * 7) % 9) * 0.018
  ).toFixed(4)
  const latitude = (
    37.4 +
    (index % 13) * 0.88 +
    ((index * 5) % 8) * 0.021
  ).toFixed(4)
  const reservoirFunction = reservoirFunctions[index % reservoirFunctions.length]

  return {
    id: `reservoir-stat-${String(index + 1).padStart(3, '0')}`,
    name,
    formerName,
    type,
    reservoirType,
    registrationNo: `BT-SK-2026-${String(index + 1).padStart(4, '0')}`,
    capacity: `${capacityWan.toLocaleString('zh-CN')} 万m³`,
    division,
    ...sourceMeta,
    scale,
    reservoirGrade,
    reservoirFunction,
    floodControlTask: index % 4 !== 0,
    waterSupplySource,
    linkedReservoir:
      index === 0
        ? `上游：无 / 下游：${division}灌区调节水库`
        : `上游：${division}${String(index).padStart(2, '0')}号水库 / 下游：${division}${String(index + 2).padStart(2, '0')}号水库`,
    longitude,
    latitude,
    note: `已纳入兵团水库工程基础档案管理，承担${reservoirFunction}任务。`,
    image: manasImage,
    monitoring: {
      waterLevel: `${(520 + (index % 180) * 1.7).toFixed(2)} m`,
      storage: `${storageWan.toLocaleString('zh-CN')} 万m³`,
      inflow: `${inflow.toFixed(1)} m³/s`,
      outflow: `${outflow.toFixed(1)} m³/s`,
    },
    topography,
    managementLevel,
  }
})

export const chiefEntries: ChiefEntry[] = [
  {
    id: 'chief-001',
    name: '陈志远',
    level: '兵团级',
    type: '总河湖长',
    code: 'BT-HLZ-0001',
    managedSections: '玛纳斯河、博斯腾湖重点河湖',
    managedWaterIds: ['rv-659001', 'lk-bosten'],
    region: '兵团直属',
  },
  {
    id: 'chief-002',
    name: '李建军',
    level: '师级',
    type: '副总河湖长',
    code: 'BT-HLZ-0101',
    managedSections: '塔里木河干流阿拉尔段',
    managedWaterIds: ['rv-659002'],
    region: '第一师 / 1团 / 1连',
  },
  {
    id: 'chief-003',
    name: '王海涛',
    level: '师级',
    type: '河长',
    code: 'BT-HLZ-0201',
    managedSections: '孔雀河、台特玛湖责任片区',
    managedWaterIds: ['rv-659005', 'lk-taitema'],
    region: '第二师 / 29团 / 5连',
  },
  {
    id: 'chief-004',
    name: '张晓明',
    level: '师级',
    type: '湖长',
    code: 'BT-HLZ-0501',
    managedSections: '艾比湖东岸、老龙河灌区',
    managedWaterIds: ['lk-ebinur', 'rv-659008'],
    region: '第五师 / 90团 / 1连',
  },
  {
    id: 'chief-005',
    name: '周立强',
    level: '团级',
    type: '河长',
    code: 'BT-HLZ-0801',
    managedSections: '金沟河支渠安集海段',
    managedWaterIds: ['rv-659014'],
    region: '第八师 / 142团 / 6连',
  },
  {
    id: 'chief-006',
    name: '赵刚',
    level: '连级',
    type: '河长',
    code: 'BT-HLZ-2201',
    managedSections: '团结排碱沟下游段',
    managedWaterIds: ['rv-659021'],
    region: '第二师 / 22团 / 11连',
  },
]

export const managementLevels = ['全部管理级别', '兵团级', '师级', '团级', '连级']
