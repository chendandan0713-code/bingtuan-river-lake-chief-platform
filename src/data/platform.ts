import manasImage from '@/assets/rivers/river-manas.jpg'
import tarimImage from '@/assets/rivers/river-tarim.jpg'
import kongqueImage from '@/assets/rivers/river-kongque.jpg'

export interface RiverSection {
  id: string
  name: string
  sectionCode: string
  length: string
  chief: string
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

export interface WaterEntry {
  id: string
  name: string
  type: '河流' | '湖泊' | '水库'
  code: string
  sectionCode: string
  sectionName?: string
  length: string
  division: string
  imageName: string
  managementLevel: '兵团级' | '师级' | '团级' | '连级'
  chief: string
  image?: string
  profile?: RiverProfile
}

export interface ChiefEntry {
  id: string
  name: string
  position: string
  organization: string
  level: '兵团级' | '师级' | '团级'
  responsibility: string
  phone: string
  objects: string
  patrolRate: string
  lastPatrol: string
}

export interface ReservoirStatEntry {
  id: string
  name: string
  type: '大型水库' | '中型水库' | '小型水库'
  division: string
  floodControlTask: boolean
  managementLevel: '师级' | '团级' | '连级'
}

export const riverEntries: WaterEntry[] = [
  {
    id: 'rv-659001',
    name: '玛纳斯河',
    type: '河流',
    code: 'BT-RV-659001',
    sectionCode: 'BT-RS-659001-01',
    length: '48.6 km',
    division: '第八师 / 143团 / 3连',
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
        { id: 'mns-01', name: '玛纳斯河（红山嘴段）', sectionCode: 'BT-RS-659001-00', length: '54.2 km', chief: '陈志远' },
        { id: 'mns-02', name: '玛纳斯河（石河子段）', sectionCode: 'BT-RS-659001-01', length: '48.6 km', chief: '陈志远' },
        { id: 'mns-03', name: '玛纳斯河（下野地段）', sectionCode: 'BT-RS-659001-02', length: '29.9 km', chief: '周立强' },
      ],
    },
  },
  {
    id: 'rv-659002',
    name: '塔里木河干流',
    type: '河流',
    code: 'BT-RV-659002',
    sectionCode: 'BT-RS-659002-04',
    length: '72.4 km',
    division: '第一师 / 12团 / 8连',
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
        { id: 'tlm-01', name: '塔里木河干流（上游段）', sectionCode: 'BT-RS-659002-02', length: '63.8 km', chief: '李建军' },
        { id: 'tlm-02', name: '塔里木河干流（阿拉尔段）', sectionCode: 'BT-RS-659002-04', length: '72.4 km', chief: '李建军' },
        { id: 'tlm-03', name: '塔里木河干流（下游段）', sectionCode: 'BT-RS-659002-07', length: '58.1 km', chief: '赵刚' },
      ],
    },
  },
  {
    id: 'rv-659005',
    name: '孔雀河',
    type: '河流',
    code: 'BT-RV-659005',
    sectionCode: 'BT-RS-659005-02',
    length: '31.8 km',
    division: '第二师 / 29团 / 5连',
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
        { id: 'kqh-01', name: '孔雀河（铁门关段）', sectionCode: 'BT-RS-659005-00', length: '26.5 km', chief: '王海涛' },
        { id: 'kqh-02', name: '孔雀河（库尔勒垦区段）', sectionCode: 'BT-RS-659005-02', length: '31.8 km', chief: '王海涛' },
        { id: 'kqh-03', name: '孔雀河（普惠段）', sectionCode: 'BT-RS-659005-04', length: '35.6 km', chief: '赵刚' },
      ],
    },
  },
  {
    id: 'rv-659008',
    name: '老龙河',
    type: '河流',
    code: 'BT-RV-659008',
    sectionCode: 'BT-RS-659008-01',
    length: '22.5 km',
    division: '第六师 / 102团 / 2连',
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
        { id: 'llh-01', name: '老龙河（城区段）', sectionCode: 'BT-RS-659008-00', length: '18.7 km', chief: '张晓明' },
        { id: 'llh-02', name: '老龙河（五家渠西段）', sectionCode: 'BT-RS-659008-01', length: '22.5 km', chief: '张晓明' },
        { id: 'llh-03', name: '老龙河（灌区尾段）', sectionCode: 'BT-RS-659008-03', length: '16.3 km', chief: '周立强' },
      ],
    },
  },
  {
    id: 'rv-659014',
    name: '金沟河支渠',
    type: '河流',
    code: 'BT-RV-659014',
    sectionCode: 'BT-RS-659014-03',
    length: '14.2 km',
    division: '第八师 / 142团 / 6连',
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
        { id: 'jgh-01', name: '金沟河支渠（渠首段）', sectionCode: 'BT-RS-659014-01', length: '20.4 km', chief: '周立强' },
        { id: 'jgh-02', name: '金沟河支渠（安集海段）', sectionCode: 'BT-RS-659014-03', length: '14.2 km', chief: '周立强' },
        { id: 'jgh-03', name: '金沟河支渠（灌区尾段）', sectionCode: 'BT-RS-659014-05', length: '18.6 km', chief: '赵刚' },
      ],
    },
  },
  {
    id: 'rv-659021',
    name: '团结排碱沟',
    type: '河流',
    code: 'BT-RV-659021',
    sectionCode: 'BT-RS-659021-01',
    length: '6.9 km',
    division: '第二师 / 22团 / 11连',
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
        { id: 'tjp-01', name: '团结排碱沟（上游段）', sectionCode: 'BT-RS-659021-00', length: '9.8 km', chief: '赵刚' },
        { id: 'tjp-02', name: '团结排碱沟（下游段）', sectionCode: 'BT-RS-659021-01', length: '6.9 km', chief: '赵刚' },
        { id: 'tjp-03', name: '团结排碱沟（汇口段）', sectionCode: 'BT-RS-659021-02', length: '7.2 km', chief: '周立强' },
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
    division: '第二师 / 27团 / 博湖片区',
    imageName: 'BSTH_27T_01L_湖面全景.jpg',
    managementLevel: '兵团级',
    chief: '陈志远',
  },
  {
    id: 'lk-ulungur',
    name: '乌伦古湖',
    type: '湖泊',
    code: 'BT-LK-659102',
    sectionCode: 'BT-LS-659102-01',
    sectionName: '乌伦古湖主湖片',
    length: '水域 827 km²',
    division: '第十师 / 188团 / 北岸片区',
    imageName: 'WLGH_188T_01L_湖滨带.jpg',
    managementLevel: '师级',
    chief: '李建军',
  },
  {
    id: 'lk-taitema',
    name: '台特玛湖',
    type: '湖泊',
    code: 'BT-LK-659103',
    sectionCode: 'BT-LS-659103-02',
    sectionName: '台特玛湖主湖片',
    length: '水域 320 km²',
    division: '第二师 / 36团 / 湖区',
    imageName: 'TTMH_36T_02L_生态补水.jpg',
    managementLevel: '师级',
    chief: '王海涛',
  },
  {
    id: 'lk-ebinur',
    name: '艾比湖',
    type: '湖泊',
    code: 'BT-LK-659104',
    sectionCode: 'BT-LS-659104-01',
    sectionName: '艾比湖主湖片',
    length: '水域 650 km²',
    division: '第五师 / 90团 / 东岸片区',
    imageName: 'ABH_90T_01L_湿地监测.jpg',
    managementLevel: '兵团级',
    chief: '张晓明',
  },
  {
    id: 'lk-qinggeda',
    name: '青格达湖',
    type: '湖泊',
    code: 'BT-LK-659105',
    sectionCode: 'BT-LS-659105-01',
    sectionName: '青格达湖主湖片',
    length: '水域 36 km²',
    division: '第六师 / 101团 / 湖区',
    imageName: 'QGDH_101T_01L_水源地.jpg',
    managementLevel: '师级',
    chief: '周立强',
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
  const division = reservoirDivisions[index % reservoirDivisions.length]

  return {
    id: `reservoir-stat-${String(index + 1).padStart(3, '0')}`,
    name: `${division}${type.replace('水库', '')}水库${index + 1}`,
    type,
    division,
    floodControlTask: index % 4 !== 0,
    managementLevel,
  }
})

export const chiefEntries: ChiefEntry[] = [
  {
    id: 'chief-001',
    name: '陈志远',
    position: '兵团级河湖长',
    organization: '兵团河长制办公室',
    level: '兵团级',
    responsibility: '玛纳斯河、博斯腾湖重点河湖',
    phone: '0991-289****',
    objects: '河湖 4 / 河段 6',
    patrolRate: '96.8%',
    lastPatrol: '2026-12-07 16:20',
  },
  {
    id: 'chief-002',
    name: '李建军',
    position: '师级河湖长',
    organization: '第一师阿拉尔市水利局',
    level: '师级',
    responsibility: '塔里木河干流阿拉尔段',
    phone: '0997-461****',
    objects: '河湖 3 / 河段 8',
    patrolRate: '94.2%',
    lastPatrol: '2026-12-07 10:35',
  },
  {
    id: 'chief-003',
    name: '王海涛',
    position: '师级河湖长',
    organization: '第二师铁门关市水利局',
    level: '师级',
    responsibility: '孔雀河、台特玛湖责任片区',
    phone: '0996-203****',
    objects: '河湖 5 / 河段 7',
    patrolRate: '98.1%',
    lastPatrol: '2026-12-08 09:12',
  },
  {
    id: 'chief-004',
    name: '张晓明',
    position: '师级河湖长',
    organization: '第五师双河市河长办',
    level: '师级',
    responsibility: '艾比湖东岸、老龙河灌区',
    phone: '0909-666****',
    objects: '河湖 4 / 河段 5',
    patrolRate: '91.6%',
    lastPatrol: '2026-12-06 18:40',
  },
  {
    id: 'chief-005',
    name: '周立强',
    position: '团级河湖长',
    organization: '第八师142团农业发展服务中心',
    level: '团级',
    responsibility: '金沟河支渠安集海段',
    phone: '0993-52****',
    objects: '河段 3 / 断面 5',
    patrolRate: '89.7%',
    lastPatrol: '2026-12-06 15:08',
  },
  {
    id: 'chief-006',
    name: '赵刚',
    position: '团级河湖长',
    organization: '第二师22团河长制办公室',
    level: '团级',
    responsibility: '团结排碱沟下游段',
    phone: '0996-59****',
    objects: '河段 2 / 断面 3',
    patrolRate: '87.5%',
    lastPatrol: '2026-12-05 11:24',
  },
]

export const managementLevels = ['全部管理级别', '兵团级', '师级', '团级', '连级']
