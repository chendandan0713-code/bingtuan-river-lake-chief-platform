<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ChartBarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  LayersIcon,
  MapIcon,
  SearchIcon,
} from 'tdesign-icons-vue-next'
import lakeMarker from '@/assets/map/lake-marker.png'
import publicNoticeBoardImage from '@/assets/map/public-notice-board.svg'
import reservoirMarker from '@/assets/map/reservoir-marker.png'
import sandMiningMarker from '@/assets/map/sand-mining-marker.png'
import lakeWaterIcon from '@/assets/rivers/lake-water-icon.svg'
import riverWaterIcon from '@/assets/rivers/river-water-icon.svg'
import satelliteImage from '@/assets/xinjiang-satellite.png'
import AdministrativeDivisionTreeSelect from '@/components/AdministrativeDivisionTreeSelect.vue'
import RiverDetailView from '@/views/RiverDetailView.vue'
import {
  chiefEntries,
  lakeEntries,
  reservoirEntries,
  riverEntries,
  type LakeSection,
  type ManagementLevel,
  type ReservoirStatEntry,
  type RiverSection,
  type WaterEntry,
} from '@/data/platform'
import {
  BINGTUAN_CORPS,
  matchesAdministrativeDivision,
  type AdministrativeDivision,
} from '@/utils/administrativeDivision'

type DirectoryWaterType = WaterEntry['type'] | '水库'

const waterVisualIcon = (type: DirectoryWaterType) =>
  type === '湖泊' ? lakeWaterIcon : type === '水库' ? reservoirMarker : riverWaterIcon

const waterImageById = new Map(
  [...riverEntries, ...lakeEntries].map((entry) => [entry.id, entry.image]),
)

const waterEntries: WaterEntry[] = [...riverEntries, ...lakeEntries].map((entry) => ({
  ...entry,
  image: waterVisualIcon(entry.type),
}))

type RightPanel = 'layers' | 'basemap' | 'stats' | null
type DirectoryMode = '河流' | '湖泊' | '水库'
type DirectoryEntry = {
  key: string
  waterId: string
  sectionId?: string
  name: string
  typeLabel: string
  waterType: DirectoryWaterType
  code: string
  division: string
  chief: string
  image?: string
}
type RiverChiefRecord = {
  id: string
  parentId?: string
  level: ManagementLevel
  region: string
  name: string
  type: string
  duty: string
  depth: number
  canDrillDown: boolean
}
type HydroOverviewMetric = {
  label: string
  value: number
  unit: string
}
type MapFeature = {
  id: string
  name: string
  category: string
  subType: string
  x: number
  y: number
  shape?: 'dot' | 'lake' | 'lake-area' | 'marker' | 'mining-area' | 'area' | 'issue'
  areaPath?: string
  managementAreaPath?: string
  detail?: string
  riverId?: string
  waterId?: string
}

type RiverMapFeature = {
  label: string
  x: number
  y: number
  pathClass?: string
  segments: RiverMapSegment[]
}

type RiverMapSegment = {
  id: string
  label: string
  path: string
  x: number
  y: number
}

type RiverBoundaryLine = {
  id: string
  kind: 'management' | 'waterfront'
  path: string
  label?: string
  labelOffset?: string
}

type ShorelineFunctionalZone = {
  id: string
  path: string
}

type PublicNoticeBoard = {
  id: string
  riverId: string
  sectionId: string
  sectionName: string
  title: string
  code: string
  administrativeDivision: string
  location: string
  longitude: string
  latitude: string
  contact: string
  phone: string
  x: number
  y: number
  image: string
}

const router = useRouter()
const route = useRoute()
const currentPage = ref(1)
const pageSize = 3
const administrativeFilter = ref<AdministrativeDivision>({
  corps: BINGTUAN_CORPS,
  division: '',
  regiment: '',
  company: '',
})
const keyword = ref('')
const directoryMode = ref<DirectoryMode>('河流')
const zoom = ref(1)
const basemap = ref<'satellite' | 'traffic'>('satellite')
const rightPanel = ref<RightPanel>('layers')
const selectedFeature = ref<MapFeature | null>(null)
const selectedNoticeBoard = ref<PublicNoticeBoard | null>(null)
const selectedWaterId = ref('')
const selectedWaterSectionId = ref('')
const detailWaterId = ref('')
const detailReservoirId = ref('')
const riverArchiveOpen = ref(false)
const riverRecordOpen = ref(false)
const reservoirDetailOpen = ref(false)
const chiefStatsOpen = ref(false)
const patrolStatsOpen = ref(false)
const patrolStatsPeriod = ref<PatrolStatsPeriod>('今日')
const activeRiverDetailTab = ref('basic')
const riverDetailScroller = ref<HTMLElement | null>(null)
const riverRecordScope = ref<'water' | 'section'>('water')
const patrolRegion = ref('全部地区')
const patrolKeyword = ref('')
const appliedPatrolRegion = ref('全部地区')
const appliedPatrolKeyword = ref('')
const expandedRiverChiefIds = ref<string[]>([])

const riverChiefLevelOrder: ManagementLevel[] = ['兵团级', '师级', '团级', '连级']
const riverChiefLevelClass: Record<ManagementLevel, string> = {
  兵团级: 'corps',
  师级: 'division',
  团级: 'regiment',
  连级: 'company',
}

const layerGroups = [
  { name: '河湖库', items: ['河流', '湖泊', '水库'] },
  { name: '涉河建设项目', items: ['待建设', '建设中', '已建设'] },
  { name: '采砂管理', items: ['可采区', '禁采区', '保留区', '采砂点'] },
  { name: '清四乱', items: ['乱占', '乱堆', '乱建', '乱采'] },
  { name: '河湖管理范围', items: ['管理范围线', '临水边界线', '岸线功能区'] },
  { name: '河湖长制标识', items: ['公示牌'] },
  { name: '遥感图斑', items: ['遥感图斑'] },
] as const

const riverChiefOverview = {
  generalChief: '何忠友',
  deputyChiefs: [
    '薛斌',
    '刘见明',
    '李震国',
    '张文胜',
    '哈增友',
    '李永红',
    '代广鹏',
    '万平',
    '朱雪冰',
    '杨宏斌',
  ],
}

const hydroOverviewMetrics: HydroOverviewMetric[] = [
  { label: '河流', value: 35, unit: '条' },
  { label: '湖泊', value: 1, unit: '个' },
  { label: '水库', value: 160, unit: '个' },
]

const chiefStatsColumns = ['兵团级', '师级', '团级', '连级']

const chiefStatsRows = [
  { label: '总河湖长（人）', values: ['1', '21', '76', '47'] },
  { label: '副总河湖长（人）', values: ['10', '28', '52', '31'] },
  { label: '河长（人）', values: ['8', '35', '143', '749'] },
  { label: '湖长（人）', values: ['-', '2', '11', '23'] },
  { label: '河流（条）', values: ['-', '4', '30', '1'] },
  { label: '湖泊（个）', values: ['-', '-', '-', '2'] },
  { label: '水库（个）', values: ['-', '33', '110', '17'] },
]

const chiefStatsSummary = [
  { label: '河流', value: '35', unit: '条' },
  { label: '湖泊', value: '1', unit: '个' },
  { label: '水库', value: '160', unit: '个' },
  { label: '总河湖长', value: '145', unit: '人' },
  { label: '副总河湖长', value: '121', unit: '人' },
  { label: '河长', value: '935', unit: '人' },
  { label: '湖长', value: '36', unit: '人' },
]

type PatrolStatsPeriod = '今日' | '近7天' | '近15天' | '近一个月'

const patrolStatsPeriods: PatrolStatsPeriod[] = ['今日', '近7天', '近15天', '近一个月']
const patrolStatsDivisionLabels = [
  '兵团',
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

const patrolStatsCounts: Record<PatrolStatsPeriod, number[]> = {
  今日: [4, 11, 8, 10, 3, 9, 5, 3, 3, 4, 2, 3, 4, 1, 3],
  近7天: [22, 46, 38, 51, 29, 44, 35, 19, 28, 32, 26, 31, 24, 18, 30],
  近15天: [48, 91, 82, 106, 61, 94, 77, 53, 68, 71, 64, 69, 58, 49, 73],
  近一个月: [96, 182, 163, 208, 121, 188, 154, 109, 137, 142, 126, 139, 118, 101, 146],
}

const patrolProblemCategories = ['乱建', '乱占', '乱采', '乱堆', '其他']

const patrolProblemCounts: Record<PatrolStatsPeriod, number[]> = {
  今日: [0, 0, 0, 0, 1],
  近7天: [2, 3, 1, 2, 4],
  近15天: [5, 8, 4, 6, 9],
  近一个月: [11, 16, 8, 13, 21],
}

const activePatrolStatsEntries = computed(() =>
  patrolStatsDivisionLabels.map((label, index) => ({
    label,
    count: patrolStatsCounts[patrolStatsPeriod.value][index] ?? 0,
  })),
)

const activePatrolProblemEntries = computed(() =>
  patrolProblemCategories.map((label, index) => ({
    label,
    count: patrolProblemCounts[patrolStatsPeriod.value][index] ?? 0,
  })),
)

const patrolStatsMax = computed(() =>
  Math.max(1, ...activePatrolStatsEntries.value.map((entry) => entry.count)),
)

const patrolBarHeight = (count: number) =>
  `${count === 0 ? 0 : Math.max(9, Math.round((count / patrolStatsMax.value) * 78))}%`

const visibleLayers = reactive<Record<string, boolean>>(
  Object.fromEntries(layerGroups.flatMap((group) => group.items.map((item) => [item, true]))),
)

const mapFeatures: MapFeature[] = [
  { id: 'm1', name: '玛纳斯河', category: '河湖库', subType: '河流', x: 486, y: 345, shape: 'dot', detail: '第八师 · 143团', riverId: 'rv-659001' },
  { id: 'm2', name: '塔里木河', category: '河湖库', subType: '河流', x: 470, y: 680, shape: 'dot', detail: '第一师 · 10团', riverId: 'rv-659002' },
  { id: 'm3', name: '孔雀河', category: '河湖库', subType: '河流', x: 754, y: 590, shape: 'dot', detail: '第二师 · 29团', riverId: 'rv-659005' },
  {
    id: 'm4',
    name: '乌伦古湖',
    category: '河湖库',
    subType: '湖泊',
    x: 865,
    y: 230,
    shape: 'lake-area',
    areaPath: 'M -56 -3 C -48 -24 -29 -31 -8 -25 C 12 -32 33 -24 45 -8 C 56 7 55 24 39 31 C 20 37 5 27 -8 24 C -27 31 -47 22 -54 8 C -58 3 -58 -2 -56 -3 Z',
    managementAreaPath: 'M -72 -7 C -65 -36 -35 -47 -7 -39 C 17 -47 45 -35 60 -12 C 76 10 70 36 47 45 C 20 55 1 40 -14 37 C -39 46 -66 32 -73 10 C -78 3 -77 -2 -72 -7 Z',
    detail: '水域面积 827 km²',
    waterId: 'lk-ulungur',
  },
  { id: 'm5', name: '团结水库', category: '河湖库', subType: '水库', x: 940, y: 435, shape: 'lake', detail: '库容 4,800 万m³' },
  {
    id: 'm6',
    name: '博斯腾湖',
    category: '河湖库',
    subType: '湖泊',
    x: 823,
    y: 620,
    shape: 'lake-area',
    areaPath: 'M -62 -2 C -55 -21 -31 -31 -7 -26 C 17 -34 42 -20 55 -2 C 66 13 58 31 37 34 C 17 39 2 28 -13 31 C -35 38 -58 19 -62 2 C -63 1 -63 0 -62 -2 Z',
    managementAreaPath: 'M -78 -8 C -69 -33 -35 -46 -8 -38 C 20 -50 53 -30 70 -7 C 86 18 75 43 46 49 C 18 58 -2 43 -19 45 C -47 51 -72 30 -79 8 C -81 2 -80 -3 -78 -8 Z',
    detail: '水域面积 988 km²',
    waterId: 'lk-bosten',
  },
  { id: 'm6a', name: '艾比湖', category: '河湖库', subType: '湖泊', x: 302, y: 258, shape: 'lake', detail: '水域面积 650 km²', waterId: 'lk-ebinur' },
  { id: 'm6b', name: '青格达湖', category: '河湖库', subType: '湖泊', x: 681, y: 272, shape: 'lake', detail: '水域面积 36 km²', waterId: 'lk-qinggeda' },
  { id: 'm6c', name: '台特玛湖', category: '河湖库', subType: '湖泊', x: 974, y: 691, shape: 'lake', detail: '水域面积 320 km²', waterId: 'lk-taitema' },
  { id: 'm7', name: '石河子控制断面', category: '监测断面', subType: '河流', x: 611, y: 377, shape: 'dot', detail: 'Ⅱ类 优 · 实时在线' },
  { id: 'm8', name: '阿拉尔04断面', category: '监测断面', subType: '河流', x: 426, y: 682, shape: 'dot', detail: 'Ⅱ类 优 · 实时在线' },
  { id: 'm9', name: '射犁东侧断面', category: '监测断面', subType: '河流', x: 831, y: 701, shape: 'dot', detail: 'Ⅱ类 优 · 实时在线' },
  { id: 'm10', name: '可采区', category: '采砂管理', subType: '可采区', x: 475, y: 386, shape: 'mining-area', detail: '年度许可采量 12 万m³' },
  { id: 'm11', name: '禁采区', category: '采砂管理', subType: '禁采区', x: 654, y: 560, shape: 'mining-area', detail: '禁采边界已落图' },
  { id: 'm12', name: '保留区', category: '采砂管理', subType: '保留区', x: 923, y: 550, shape: 'mining-area', detail: '生态涵养保留区' },
  { id: 'm13', name: '采砂点', category: '采砂管理', subType: '采砂点', x: 579, y: 350, shape: 'marker', detail: '3号合规采砂作业点' },
  { id: 'm14', name: '待建设 · 取水改造', category: '涉河建设项目', subType: '待建设', x: 625, y: 617, shape: 'dot', detail: '计划 2027 年实施' },
  { id: 'm15', name: '建设中 · 跨河桥梁', category: '涉河建设项目', subType: '建设中', x: 773, y: 486, shape: 'area', detail: '计划 2026-12-30 完工' },
  { id: 'm16', name: '已建设 · 生态护岸', category: '涉河建设项目', subType: '已建设', x: 617, y: 440, shape: 'dot', detail: '23.6 km 已完工' },
  { id: 'm17', name: '乱占', category: '清四乱', subType: '乱占', x: 449, y: 493, shape: 'issue', detail: '整改中 · 限期清理 0.8 亩' },
  { id: 'm18', name: '乱堆', category: '清四乱', subType: '乱堆', x: 689, y: 587, shape: 'issue', detail: '待销号 · 渣土清运' },
  { id: 'm19', name: '乱建', category: '清四乱', subType: '乱建', x: 886, y: 610, shape: 'issue', detail: '已立案 · 临河彩钢房' },
  { id: 'm20', name: '乱采', category: '清四乱', subType: '乱采', x: 430, y: 665, shape: 'issue', detail: '重点督办 · 联合执法' },
  { id: 'm21', name: '遥感图斑 #084', category: '遥感监测', subType: '遥感图斑', x: 757, y: 300, shape: 'area', detail: '疑似图斑 · 待外业复核' },
  { id: 'm22', name: '遥感图斑 #109', category: '遥感监测', subType: '遥感图斑', x: 707, y: 650, shape: 'area', detail: '岸线变化图斑 · 已核查' },
]

const riverMapFeatures: Record<string, RiverMapFeature> = {
  'rv-659001': {
    label: '玛纳斯河',
    x: 552,
    y: 350,
    segments: [
      {
        id: 'mns-01',
        label: '红山嘴段',
        path: 'M 385 352 C 412 342, 438 336, 461 334',
        x: 423,
        y: 341,
      },
      {
        id: 'mns-02',
        label: '石河子段',
        path: 'M 461 334 C 500 332, 538 343, 569 357',
        x: 515,
        y: 343,
      },
      {
        id: 'mns-03',
        label: '下野地段',
        path: 'M 569 357 C 610 376, 662 373, 731 353',
        x: 650,
        y: 367,
      },
    ],
  },
  'rv-659002': {
    label: '塔里木河干流',
    x: 627,
    y: 659,
    pathClass: 'main-river',
    segments: [
      {
        id: 'tlm-01',
        label: '上游段',
        path: 'M 335 700 C 410 680, 480 665, 545 658',
        x: 440,
        y: 676,
      },
      {
        id: 'tlm-02',
        label: '阿拉尔段',
        path: 'M 545 658 C 620 654, 690 649, 760 649',
        x: 650,
        y: 652,
      },
      {
        id: 'tlm-03',
        label: '下游段',
        path: 'M 760 649 C 825 652, 880 648, 944 635',
        x: 850,
        y: 646,
      },
    ],
  },
  'rv-659005': {
    label: '孔雀河',
    x: 834,
    y: 526,
    pathClass: 'tributary',
    segments: [
      {
        id: 'kqh-01',
        label: '铁门关段',
        path: 'M 754 590 C 780 568, 802 546, 820 521',
        x: 792,
        y: 552,
      },
      {
        id: 'kqh-02',
        label: '库尔勒垦区段',
        path: 'M 820 521 C 839 489, 861 463, 887 452',
        x: 842,
        y: 487,
      },
      {
        id: 'kqh-03',
        label: '普惠段',
        path: 'M 887 452 C 899 447, 908 445, 916 443',
        x: 901,
        y: 447,
      },
    ],
  },
}

const riverPaths = Object.entries(riverMapFeatures).map(([riverId, feature]) => ({
  riverId,
  ...feature,
}))

const riverBoundaryLines: RiverBoundaryLine[] = [
  {
    id: 'mns-management-north',
    kind: 'management',
    path: 'M 376 338 C 410 326, 443 321, 467 320 C 507 318, 545 329, 576 346 C 615 367, 666 362, 740 340',
  },
  {
    id: 'mns-management-south',
    kind: 'management',
    path: 'M 378 368 C 410 358, 440 352, 464 350 C 502 348, 540 360, 571 374 C 612 392, 662 389, 730 368',
  },
  {
    id: 'tlm-management-north',
    kind: 'management',
    path: 'M 326 687 C 405 665, 480 649, 547 642 C 622 638, 692 633, 764 633 C 829 636, 885 632, 951 618',
    label: '管理范围线',
    labelOffset: '36%',
  },
  {
    id: 'tlm-management-south',
    kind: 'management',
    path: 'M 329 713 C 410 693, 481 679, 549 672 C 622 668, 692 663, 765 663 C 830 666, 886 662, 953 648',
  },
  {
    id: 'kqh-management-west',
    kind: 'management',
    path: 'M 741 601 C 768 578, 790 555, 809 528 C 829 493, 852 465, 880 452 C 896 445, 907 442, 920 439',
  },
  {
    id: 'kqh-management-east',
    kind: 'management',
    path: 'M 768 609 C 794 587, 816 563, 835 537 C 855 505, 874 480, 899 467 C 910 461, 918 458, 925 454',
  },
  {
    id: 'mns-waterfront-north',
    kind: 'waterfront',
    path: 'M 385 345 C 413 337, 440 331, 461 329 C 500 327, 536 338, 566 352 C 607 372, 657 370, 726 350',
    label: '临水边界线',
    labelOffset: '24%',
  },
  {
    id: 'mns-waterfront-south',
    kind: 'waterfront',
    path: 'M 387 359 C 413 351, 439 346, 462 344 C 500 342, 536 353, 567 365 C 607 383, 657 381, 726 361',
  },
  {
    id: 'tlm-waterfront-north',
    kind: 'waterfront',
    path: 'M 335 695 C 410 675, 480 660, 546 653 C 621 649, 690 644, 761 644 C 826 647, 881 643, 945 630',
  },
  {
    id: 'tlm-waterfront-south',
    kind: 'waterfront',
    path: 'M 336 705 C 411 685, 481 670, 547 663 C 622 659, 691 654, 762 654 C 827 657, 882 653, 946 640',
  },
  {
    id: 'kqh-waterfront-west',
    kind: 'waterfront',
    path: 'M 749 592 C 776 570, 798 548, 817 522 C 836 489, 859 462, 885 451 C 899 445, 909 443, 916 441',
  },
  {
    id: 'kqh-waterfront-east',
    kind: 'waterfront',
    path: 'M 760 598 C 786 576, 808 553, 827 527 C 847 494, 868 470, 893 458 C 904 453, 913 450, 919 447',
  },
]

const managementBoundaryLines = riverBoundaryLines.filter(
  (line) => line.kind === 'management',
)
const waterfrontBoundaryLines = riverBoundaryLines.filter(
  (line) => line.kind === 'waterfront',
)

const shorelineFunctionalZones: ShorelineFunctionalZone[] = [
  {
    id: 'mns-north-protection',
    path: 'M 376 338 C 410 326, 443 321, 467 320 L 461 329 C 440 331, 413 337, 385 345 Z',
  },
  {
    id: 'mns-north-controlled',
    path: 'M 467 320 C 507 318, 545 329, 576 346 L 566 352 C 536 338, 500 327, 461 329 Z',
  },
  {
    id: 'mns-north-development',
    path: 'M 576 346 C 615 367, 666 362, 740 340 L 726 350 C 657 370, 607 372, 566 352 Z',
  },
  {
    id: 'mns-south-reserve',
    path: 'M 378 368 C 410 358, 440 352, 464 350 L 462 344 C 439 346, 413 351, 387 359 Z',
  },
  {
    id: 'mns-south-controlled',
    path: 'M 464 350 C 502 348, 540 360, 571 374 L 567 365 C 536 353, 500 342, 462 344 Z',
  },
  {
    id: 'mns-south-protection',
    path: 'M 571 374 C 612 392, 662 389, 730 368 L 726 361 C 657 381, 607 383, 567 365 Z',
  },
  {
    id: 'tlm-north-protection',
    path: 'M 326 687 C 405 665, 480 649, 547 642 L 546 653 C 480 660, 410 675, 335 695 Z',
  },
  {
    id: 'tlm-north-reserve',
    path: 'M 547 642 C 622 638, 692 633, 764 633 L 761 644 C 690 644, 621 649, 546 653 Z',
  },
  {
    id: 'tlm-north-controlled',
    path: 'M 764 633 C 829 636, 885 632, 951 618 L 945 630 C 881 643, 826 647, 761 644 Z',
  },
  {
    id: 'tlm-south-reserve',
    path: 'M 329 713 C 410 693, 481 679, 549 672 L 547 663 C 481 670, 411 685, 336 705 Z',
  },
  {
    id: 'tlm-south-development',
    path: 'M 549 672 C 622 668, 692 663, 765 663 L 762 654 C 691 654, 622 659, 547 663 Z',
  },
  {
    id: 'tlm-south-reserve-east',
    path: 'M 765 663 C 830 666, 886 662, 953 648 L 946 640 C 882 653, 827 657, 762 654 Z',
  },
  {
    id: 'kqh-west-protection',
    path: 'M 741 601 C 768 578, 790 555, 809 528 L 817 522 C 798 548, 776 570, 749 592 Z',
  },
  {
    id: 'kqh-west-controlled',
    path: 'M 809 528 C 829 493, 852 465, 880 452 L 885 451 C 859 462, 836 489, 817 522 Z',
  },
  {
    id: 'kqh-west-development',
    path: 'M 880 452 C 896 445, 907 442, 920 439 L 916 441 C 909 443, 899 445, 885 451 Z',
  },
  {
    id: 'kqh-east-reserve',
    path: 'M 768 609 C 794 587, 816 563, 835 537 L 827 527 C 808 553, 786 576, 760 598 Z',
  },
  {
    id: 'kqh-east-controlled',
    path: 'M 835 537 C 855 505, 874 480, 899 467 L 893 458 C 868 470, 847 494, 827 527 Z',
  },
  {
    id: 'kqh-east-reserve-tip',
    path: 'M 899 467 C 910 461, 918 458, 925 454 L 919 447 C 913 450, 904 453, 893 458 Z',
  },
]

const publicNoticeBoards: PublicNoticeBoard[] = [
  {
    id: 'pb-mns-01',
    riverId: 'rv-659001',
    sectionId: 'mns-01',
    sectionName: '红山嘴段',
    title: '玛纳斯河红山嘴段河湖长制公示牌',
    code: 'BT-HHZ-MNS-001',
    administrativeDivision: '第八师 / 143团 / 3连',
    location: '第八师143团3连红山嘴段左岸',
    longitude: '86.0811',
    latitude: '43.8717',
    contact: '陈志远',
    phone: '0993-2033186',
    x: 480,
    y: 270,
    image: publicNoticeBoardImage,
  },
  {
    id: 'pb-mns-02',
    riverId: 'rv-659001',
    sectionId: 'mns-02',
    sectionName: '石河子段',
    title: '玛纳斯河石河子段河湖长制公示牌',
    code: 'BT-HHZ-MNS-002',
    administrativeDivision: '第八师 / 石河子市 / 城区',
    location: '第八师石河子市北三路滨河步道',
    longitude: '86.0412',
    latitude: '44.3054',
    contact: '陈志远',
    phone: '0993-2033186',
    x: 516,
    y: 319,
    image: publicNoticeBoardImage,
  },
  {
    id: 'pb-mns-03',
    riverId: 'rv-659001',
    sectionId: 'mns-03',
    sectionName: '下野地段',
    title: '玛纳斯河下野地段河湖长制公示牌',
    code: 'BT-HHZ-MNS-003',
    administrativeDivision: '第八师 / 下野地垦区',
    location: '第八师下野地垦区西岸管理站',
    longitude: '85.9468',
    latitude: '44.6418',
    contact: '周立强',
    phone: '0993-5912072',
    x: 625,
    y: 390,
    image: publicNoticeBoardImage,
  },
  {
    id: 'pb-tlm-01',
    riverId: 'rv-659002',
    sectionId: 'tlm-01',
    sectionName: '上游段',
    title: '塔里木河上游段河湖长制公示牌',
    code: 'BT-HHZ-TLM-001',
    administrativeDivision: '第一师 / 阿拉尔市 / 上游段',
    location: '第一师阿拉尔市上游段左岸巡河道',
    longitude: '81.2782',
    latitude: '40.5480',
    contact: '李建军',
    phone: '0997-4612088',
    x: 395,
    y: 646,
    image: publicNoticeBoardImage,
  },
  {
    id: 'pb-tlm-02',
    riverId: 'rv-659002',
    sectionId: 'tlm-02',
    sectionName: '阿拉尔段',
    title: '塔里木河阿拉尔段河湖长制公示牌',
    code: 'BT-HHZ-TLM-002',
    administrativeDivision: '第一师 / 12团 / 8连',
    location: '第一师12团8连阿拉尔段右岸',
    longitude: '81.2718',
    latitude: '40.4932',
    contact: '李建军',
    phone: '0997-4612088',
    x: 625,
    y: 613,
    image: publicNoticeBoardImage,
  },
  {
    id: 'pb-tlm-03',
    riverId: 'rv-659002',
    sectionId: 'tlm-03',
    sectionName: '下游段',
    title: '塔里木河下游段河湖长制公示牌',
    code: 'BT-HHZ-TLM-003',
    administrativeDivision: '第一师 / 下游生态控制区',
    location: '第一师下游生态控制断面管理点',
    longitude: '81.8682',
    latitude: '40.4662',
    contact: '赵刚',
    phone: '0997-4621356',
    x: 846,
    y: 617,
    image: publicNoticeBoardImage,
  },
  {
    id: 'pb-kqh-01',
    riverId: 'rv-659005',
    sectionId: 'kqh-01',
    sectionName: '铁门关段',
    title: '孔雀河铁门关段河湖长制公示牌',
    code: 'BT-HHZ-KQH-001',
    administrativeDivision: '第二师 / 铁门关市 / 城区',
    location: '第二师铁门关市滨河公园东岸',
    longitude: '86.1665',
    latitude: '41.8275',
    contact: '王海涛',
    phone: '0996-2036172',
    x: 775,
    y: 536,
    image: publicNoticeBoardImage,
  },
  {
    id: 'pb-kqh-02',
    riverId: 'rv-659005',
    sectionId: 'kqh-02',
    sectionName: '库尔勒垦区段',
    title: '孔雀河库尔勒垦区段河湖长制公示牌',
    code: 'BT-HHZ-KQH-002',
    administrativeDivision: '第二师 / 29团 / 5连',
    location: '第二师29团5连孔雀河右岸',
    longitude: '86.1108',
    latitude: '41.7092',
    contact: '王海涛',
    phone: '0996-2036172',
    x: 846,
    y: 478,
    image: publicNoticeBoardImage,
  },
  {
    id: 'pb-kqh-03',
    riverId: 'rv-659005',
    sectionId: 'kqh-03',
    sectionName: '普惠段',
    title: '孔雀河普惠段河湖长制公示牌',
    code: 'BT-HHZ-KQH-003',
    administrativeDivision: '第二师 / 普惠农场',
    location: '第二师普惠农场河湖管理站',
    longitude: '85.9632',
    latitude: '41.5868',
    contact: '赵刚',
    phone: '0996-2968031',
    x: 905,
    y: 430,
    image: publicNoticeBoardImage,
  },
]

const directoryModeOptions: DirectoryMode[] = ['河流', '湖泊', '水库']

const reservoirDirectoryEntries = computed<DirectoryEntry[]>(() =>
  reservoirEntries.map((reservoir) => ({
    key: `reservoir:${reservoir.id}`,
    waterId: reservoir.id,
    name: reservoir.name,
    typeLabel: reservoir.type,
    waterType: '水库',
    code: reservoir.registrationNo,
    division: reservoir.division,
    chief: '王海涛',
    image: reservoirMarker,
  })),
)

const directorySourceEntries = computed<DirectoryEntry[]>(() => {
  if (directoryMode.value === '水库') return reservoirDirectoryEntries.value

  return waterEntries
    .filter((entry) => entry.type === directoryMode.value)
    .map((entry) => ({
      key: `water:${entry.id}`,
      waterId: entry.id,
      name: entry.name,
      typeLabel: entry.type,
      waterType: entry.type,
      code: entry.code,
      division: entry.division,
      chief: entry.chief,
      image: entry.image,
    }))
})

const directoryRegions = computed(() => [
  ...new Set(directorySourceEntries.value.map((entry) => entry.division)),
])

const directorySearchPlaceholder = computed(() =>
  directoryMode.value === '水库'
    ? '按水库名称、登记号、类型或行政区划搜索'
    : '按河湖名称、湖片或河湖长搜索',
)

const filteredDirectoryEntries = computed(() => {
  const text = keyword.value.trim().toLowerCase()
  return directorySourceEntries.value.filter((entry) => {
    const matchAdministrative = matchesAdministrativeDivision(
      entry.division,
      administrativeFilter.value,
    )
    const matchText =
      !text ||
      entry.name.toLowerCase().includes(text) ||
      entry.code.toLowerCase().includes(text) ||
      entry.typeLabel.toLowerCase().includes(text) ||
      entry.division.toLowerCase().includes(text) ||
      entry.chief.toLowerCase().includes(text)
    return matchAdministrative && matchText
  })
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredDirectoryEntries.value.length / pageSize)),
)
const pageDirectoryEntries = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredDirectoryEntries.value.slice(start, start + pageSize)
})

const activeWaterDetail = computed(
  () => waterEntries.find((entry) => entry.id === detailWaterId.value) ?? null,
)
const activeReservoirDetail = computed<ReservoirStatEntry | null>(
  () => reservoirEntries.find((entry) => entry.id === detailReservoirId.value) ?? null,
)
const hasDirectoryDetail = computed(
  () => Boolean(activeWaterDetail.value || activeReservoirDetail.value),
)

const riverSectionPage = ref(1)
const riverSectionPageSize = 2
const activeWaterSections = computed<(RiverSection | LakeSection)[]>(() => {
  const water = activeWaterDetail.value
  if (!water) return []
  return water.type === '河流' ? water.profile?.sections ?? [] : water.lakeSections ?? []
})
const activeWaterSection = computed(
  () =>
    activeWaterSections.value.find((section) => section.id === selectedWaterSectionId.value) ??
    activeWaterSections.value[0] ??
    null,
)
const waterSectionDimension = (section: RiverSection | LakeSection) =>
  'length' in section ? section.length : section.area
const riverSectionPageCount = computed(() =>
  Math.max(1, Math.ceil(activeWaterSections.value.length / riverSectionPageSize)),
)
const paginatedRiverSections = computed(() => {
  const start = (riverSectionPage.value - 1) * riverSectionPageSize
  return activeWaterSections.value.slice(start, start + riverSectionPageSize)
})

watch([detailWaterId, selectedWaterSectionId], () => {
  riverSectionPage.value = 1
  expandedRiverChiefIds.value = []
})

const activeRiverNoticeBoards = computed(() =>
  publicNoticeBoards.filter((board) => board.riverId === detailWaterId.value),
)

const riverRecordTabs = [
  { id: 'basic', label: '基础信息' },
  { id: 'chiefs', label: '河长名录' },
  { id: 'patrols', label: '巡河员' },
  { id: 'sand', label: '采砂管理人' },
  { id: 'issues', label: '四乱问题' },
  { id: 'sensing', label: '遥感图斑' },
  { id: 'projects', label: '涉河建设项目' },
] as const

const riverRecordData = computed(() => {
  const water = activeWaterDetail.value
  if (!water) return null

  const profile = water.profile
  const isLake = water.type === '湖泊'
  const deputyChief = profile?.deputyChief ?? water.chief
  const selectedSection = activeWaterSection.value
  const waterArea = water.length.replace(/^水域\s*/, '')

  const patrols = [
    { id: 'p1', region: '第四师 · 66团 · 9连', name: '沈睿斌', duty: '连级巡河员' },
    { id: 'p2', region: '第四师 · 66团 · 10连', name: '张玉杰', duty: '连级巡河员' },
    { id: 'p3', region: '第四师 · 66团 · 16连', name: '张建', duty: '连级巡河员' },
    { id: 'p4', region: '第八师 · 143团 · 3连', name: '马晓东', duty: '河道网格员' },
    { id: 'p5', region: '第八师 · 142团 · 6连', name: '刘帅鹏', duty: '连级巡河员' },
    { id: 'p6', region: '第一师 · 12团 · 8连', name: '姚斌鹏', duty: '连级巡河员' },
  ]

  const chiefStartLevel = selectedSection?.managementLevel ?? water.managementLevel
  const chiefStartLevelIndex = Math.max(0, riverChiefLevelOrder.indexOf(chiefStartLevel))
  const divisionSegments = water.division.split(' / ').map((segment) => segment.trim())
  const divisionRoot = divisionSegments[0] ?? water.division
  const normalizedDivision = divisionSegments.join(' · ')
  const regionalChiefs = chiefEntries.filter(
    (entry) =>
      entry.managedWaterIds.includes(water.id) ||
      entry.region.startsWith(divisionRoot),
  )
  const companyPatrol = patrols.find(
    (entry) =>
      entry.region === normalizedDivision ||
      entry.region.startsWith(divisionRoot),
  )
  const chiefForLevel = (level: ManagementLevel, levelIndex: number) => {
    if (levelIndex === chiefStartLevelIndex) {
      return selectedSection?.chief ?? water.chief
    }
    if (level === '师级') {
      return profile?.deputyChief ?? regionalChiefs.find((entry) => entry.level === level)?.name ?? water.chief
    }
    if (level === '团级') {
      return (
        activeWaterSections.value.find((section) => section.managementLevel === level)?.chief ??
        regionalChiefs.find((entry) => entry.level === level)?.name ??
        companyPatrol?.name ??
        water.chief
      )
    }
    return (
      companyPatrol?.name ??
      regionalChiefs.find((entry) => entry.level === level)?.name ??
      activeWaterSections.value.find((section) => section.managementLevel === level)?.chief ??
      water.chief
    )
  }
  const chiefRegionForLevel = (level: ManagementLevel) => {
    if (level === '兵团级') return '新疆生产建设兵团'
    if (level === '师级') return divisionRoot
    if (level === '团级') return divisionSegments.slice(0, 2).join(' / ') || divisionRoot
    return divisionSegments.join(' / ') || divisionRoot
  }
  const chiefHierarchy = riverChiefLevelOrder
    .map((level, levelIndex) => ({ level, levelIndex }))
    .filter(({ levelIndex }) => levelIndex >= chiefStartLevelIndex)
    .map(({ level, levelIndex }, index, levels): RiverChiefRecord => {
      const name = chiefForLevel(level, levelIndex)
      const isDeputy =
        levelIndex > chiefStartLevelIndex &&
        level === '师级' &&
        name === profile?.deputyChief
      return {
        id: `${water.id}:${selectedSection?.id ?? 'water'}:${level}`,
        parentId: index > 0 ? `${water.id}:${selectedSection?.id ?? 'water'}:${levels[index - 1].level}` : undefined,
        level,
        region: chiefRegionForLevel(level),
        name,
        type: isDeputy
          ? isLake ? '副湖长' : '副河（段）长'
          : isLake ? '湖长' : '河（段）长',
        duty: isDeputy
          ? '河湖长制责任片区副河湖长'
          : `${level}${isLake ? '湖长' : '河长'}`,
        depth: index,
        canDrillDown: index > 0 && index < levels.length - 1,
      }
    })

  return {
    basic: {
      isLakeOverview: isLake && riverRecordScope.value === 'water',
      lakeProfile: water.lakeProfile,
      waterName: water.name,
      sectionName: selectedSection?.name ?? water.sectionName ?? water.name,
      waterType: water.type,
      waterLevel:
        water.managementLevel === '兵团级'
          ? `兵团级重点${isLake ? '湖泊' : '河流'}`
          : `${water.managementLevel}重点${isLake ? '湖泊' : '河流'}`,
      length: isLake ? waterArea : profile?.totalLength ?? water.length,
      sectionDimension: selectedSection ? waterSectionDimension(selectedSection) : waterArea,
      basinArea: isLake ? `${activeWaterSections.value.length} 个湖片` : profile?.basinArea ?? '待复核',
      startPoint: `${water.division.split(' / ')[0]}上游河源控制段`,
      endPoint: `${water.division.split(' / ')[0]}下游生态控制断面`,
      contact: water.chief,
      status: profile?.status ?? '湖泊水域及岸线纳入日常巡查管理。',
      goal: profile?.goal ?? '水域空间完整、岸线稳定、湖片管理责任清晰。',
      note: `已纳入兵团河湖长制“${isLake ? '一湖一档' : '一河一档'}”管理。`,
    },
    chiefs: chiefHierarchy,
    patrols,
    sandManagers: [
      {
        category: isLake ? '湖长责任人' : '河长责任人',
        name: water.chief,
        organization: `${water.managementLevel}河湖长制办公室`,
        duty: `${water.managementLevel}河湖长`,
      },
      {
        category: '行政主管部门责任人',
        name: deputyChief,
        organization: `${water.division.split(' / ')[0]}水利局`,
        duty: '河道采砂管理负责人',
      },
      {
        category: '现场监管责任人',
        name: patrols[0]?.name ?? '待补充',
        organization: `${water.division}河长制办公室`,
        duty: '河道采砂现场网格员',
      },
    ],
    issues: [
      { id: 'i1', type: '乱占', location: '玛纳斯河 143团 3连左岸', status: '整改中', deadline: '2026-12-20', owner: water.chief },
      { id: 'i2', type: '乱堆', location: '玛纳斯河 143团 5连右岸', status: '待销号', deadline: '2026-12-16', owner: deputyChief },
      { id: 'i3', type: '乱建', location: '塔里木河 12团 8连临河区域', status: '已立案', deadline: '2027-01-10', owner: '赵刚' },
      { id: 'i4', type: '乱采', location: '孔雀河 29团 5连下游段', status: '已完成整改', deadline: '2026-12-08', owner: '王海涛' },
    ],
    sensing: [
      { id: 's1', code: 'YGTB-2026-084', location: '玛纳斯河石河子段北岸', type: '岸线变化', status: '待外业复核', verified: '否' },
      { id: 's2', code: 'YGTB-2026-109', location: '塔里木河阿拉尔段右岸', type: '疑似新增构筑物', status: '已核查', verified: '是' },
      { id: 's3', code: 'YGTB-2026-126', location: '孔雀河库尔勒垦区段', type: '水域面积变化', status: '核查中', verified: '否' },
    ],
    projects: [
      { id: 'pr1', name: '阿拉尔段取水口改造', category: '待建设', content: '取水设施改造 2 处', progress: '前期审批', owner: '第一师水利局' },
      { id: 'pr2', name: '跨河桥梁及巡河道路', category: '建设中', content: '桥梁 1 座、巡河道路 6.8 km', progress: '方案设计', owner: '第二师交通局' },
      { id: 'pr3', name: '玛纳斯河生态护岸工程', category: '已建设', content: '岸线治理 23.6 km', progress: '100%', owner: '第八师水利局' },
      { id: 'pr4', name: '灌区生态补水通道', category: '已建设', content: '补水通道 12.4 km', progress: '100%', owner: '第六师水利局' },
    ],
  }
})

const visibleRiverChiefs = computed(() => {
  const chiefs = riverRecordData.value?.chiefs ?? []
  const root = chiefs.find((chief) => !chief.parentId)
  if (!root) return []

  const childrenByParent = new Map<string, RiverChiefRecord[]>()
  chiefs.forEach((chief) => {
    if (!chief.parentId) return
    const children = childrenByParent.get(chief.parentId) ?? []
    children.push(chief)
    childrenByParent.set(chief.parentId, children)
  })

  const expandedIds = new Set(expandedRiverChiefIds.value)
  const rows: RiverChiefRecord[] = [root]
  const appendChildren = (parentId: string) => {
    const children = childrenByParent.get(parentId) ?? []
    children.forEach((chief) => {
      rows.push(chief)
      if (expandedIds.has(chief.id)) appendChildren(chief.id)
    })
  }
  appendChildren(root.id)
  return rows
})

const toggleRiverChief = (chief: RiverChiefRecord) => {
  if (!chief.canDrillDown) return
  expandedRiverChiefIds.value = expandedRiverChiefIds.value.includes(chief.id)
    ? expandedRiverChiefIds.value.filter((id) => id !== chief.id)
    : [...expandedRiverChiefIds.value, chief.id]
}

const patrolRegions = computed(() => [
  '全部地区',
  ...Array.from(new Set(riverRecordData.value?.patrols.map((item) => item.region) ?? [])),
])

const filteredPatrols = computed(() => {
  const data = riverRecordData.value?.patrols ?? []
  const keyword = appliedPatrolKeyword.value.trim().toLowerCase()
  return data.filter((item) => {
    const matchRegion =
      appliedPatrolRegion.value === '全部地区' || item.region === appliedPatrolRegion.value
    const matchKeyword =
      !keyword ||
      item.name.toLowerCase().includes(keyword) ||
      item.region.toLowerCase().includes(keyword)
    return matchRegion && matchKeyword
  })
})

const selectedLakeMapFeature = computed(
  () => mapFeatures.find((feature) => feature.waterId === selectedWaterId.value) ?? null,
)

const selectedRiverMapFeature = computed(() => riverMapFeatures[selectedWaterId.value] ?? null)

const selectedRiverSegmentMapFeature = computed(
  () =>
    selectedRiverMapFeature.value?.segments.find(
      (segment) => segment.id === selectedWaterSectionId.value,
    ) ?? null,
)

const mapFocusFeature = computed(
  () =>
    selectedLakeMapFeature.value ??
    selectedRiverSegmentMapFeature.value ??
    selectedRiverMapFeature.value,
)

const mapTransformStyle = computed(() => {
  const focus = mapFocusFeature.value
  if (!focus) return { transform: `scale(${zoom.value})` }

  const originX = 50
  const originY = 48
  const focusX = (focus.x / 1280) * 100
  const focusY = (focus.y / 820) * 100
  const desiredX = 50 - originX - zoom.value * (focusX - originX)
  const desiredY = 50 - originY - zoom.value * (focusY - originY)
  const minOffsetX = (1 - zoom.value) * (1 - originX)
  const maxOffsetX = (zoom.value - 1) * originX
  const minOffsetY = (1 - zoom.value) * (1 - originY)
  const maxOffsetY = (zoom.value - 1) * originY
  const offsetX = Math.min(maxOffsetX, Math.max(minOffsetX, desiredX))
  const offsetY = Math.min(maxOffsetY, Math.max(minOffsetY, desiredY))

  return {
    transform: `translate(${offsetX.toFixed(2)}%, ${offsetY.toFixed(2)}%) scale(${zoom.value})`,
  }
})

const applyPatrolFilters = () => {
  appliedPatrolRegion.value = patrolRegion.value
  appliedPatrolKeyword.value = patrolKeyword.value.trim()
}

const resetPatrolFilters = () => {
  patrolRegion.value = '全部地区'
  patrolKeyword.value = ''
  applyPatrolFilters()
}

watch(totalPages, (pages) => {
  if (currentPage.value > pages) currentPage.value = pages
})

watch(
  [administrativeFilter, keyword, directoryMode],
  () => {
    currentPage.value = 1
  },
  { deep: true },
)

const updateZoom = (next: number) => {
  zoom.value = Math.min(1.35, Math.max(0.88, Number(next.toFixed(2))))
}

const focusWater = (item: WaterEntry, sectionId = '') => {
  detailReservoirId.value = ''
  reservoirDetailOpen.value = false
  selectedWaterId.value = item.id
  const sections = item.type === '河流' ? item.profile?.sections ?? [] : item.lakeSections ?? []
  selectedWaterSectionId.value =
    sectionId ||
    sections.find((section) => section.sectionCode === item.sectionCode)?.id ||
    sections[0]?.id ||
    ''
  selectedFeature.value = null
  selectedNoticeBoard.value = null
  zoom.value = Math.max(zoom.value, 1.22)
}

const selectWater = (item: WaterEntry) => {
  detailReservoirId.value = ''
  reservoirDetailOpen.value = false
  focusWater(item)
  detailWaterId.value = item.id
}

const selectDirectoryEntry = (entry: DirectoryEntry) => {
  if (entry.waterType === '水库') {
    const reservoir = reservoirEntries.find((item) => item.id === entry.waterId)
    if (!reservoir) return

    closeWaterDetail()
    detailReservoirId.value = reservoir.id
    selectedWaterId.value = reservoir.id
    selectedWaterSectionId.value = ''
    selectedFeature.value = {
      id: reservoir.id,
      name: reservoir.name,
      category: '水库档案',
      subType: '水库',
      x: 940,
      y: 435,
      shape: 'marker',
      detail: `${reservoir.type} · 总库容 ${reservoir.capacity} · ${reservoir.division}`,
    }
    zoom.value = Math.max(zoom.value, 1.22)
    return
  }

  const target = waterEntries.find((item) => item.id === entry.waterId)
  if (!target) return

  selectWater(target)
}

const focusWaterFromMap = (waterId: string) => {
  const target = waterEntries.find((entry) => entry.id === waterId)
  if (target) focusWater(target)
}

const focusWaterSegmentFromMap = (riverId: string, sectionId: string) => {
  const target = riverEntries.find((entry) => entry.id === riverId)
  if (target) focusWater(target, sectionId)
}

const selectWaterSection = (section: RiverSection | LakeSection) => {
  selectedWaterSectionId.value = section.id
}

const closeWaterDetail = () => {
  riverArchiveOpen.value = false
  riverRecordOpen.value = false
  reservoirDetailOpen.value = false
  detailWaterId.value = ''
  detailReservoirId.value = ''
  selectedNoticeBoard.value = null
  expandedRiverChiefIds.value = []
}

const openReservoirDetail = () => {
  if (activeReservoirDetail.value) reservoirDetailOpen.value = true
}

const closeReservoirDetail = () => {
  reservoirDetailOpen.value = false
}

const openRiverRecord = (scope: 'water' | 'section' = 'water') => {
  riverRecordScope.value = scope
  riverRecordOpen.value = true
  activeRiverDetailTab.value = 'basic'
  expandedRiverChiefIds.value = []
  resetPatrolFilters()
  nextTick(() => {
    riverDetailScroller.value?.scrollTo({ top: 0 })
  })
}

const openWaterDetail = () => {
  const water = activeWaterDetail.value
  if (!water) return

  if (water.type === '河流') {
    riverArchiveOpen.value = true
    return
  }

  openRiverRecord('water')
}

const openWaterSectionRecord = (section: RiverSection | LakeSection) => {
  riverArchiveOpen.value = false
  selectedWaterSectionId.value = section.id
  openRiverRecord('section')
}

const closeRiverRecord = () => {
  riverRecordOpen.value = false
}

const closeRiverArchive = () => {
  riverArchiveOpen.value = false
}

const openChiefStats = () => {
  chiefStatsOpen.value = true
}

const closeChiefStats = () => {
  chiefStatsOpen.value = false
}

const openPatrolStats = () => {
  patrolStatsOpen.value = true
}

const closePatrolStats = () => {
  patrolStatsOpen.value = false
}

const scrollToRiverRecordSection = (sectionId: string) => {
  activeRiverDetailTab.value = sectionId
  const scroller = riverDetailScroller.value
  const section = document.getElementById(`river-record-${sectionId}`)
  if (!scroller || !section) return

  const scrollerTop = scroller.getBoundingClientRect().top
  const sectionTop = section.getBoundingClientRect().top
  scroller.scrollTo({
    top: Math.max(0, scroller.scrollTop + sectionTop - scrollerTop - 2),
    behavior: 'smooth',
  })
}

const handleRiverRecordScroll = () => {
  const scroller = riverDetailScroller.value
  if (!scroller) return

  const threshold =
    scroller.getBoundingClientRect().top + Math.min(220, scroller.clientHeight * 0.38)
  let currentSection = 'basic'
  for (const tab of riverRecordTabs) {
    const section = document.getElementById(`river-record-${tab.id}`)
    if (section && section.getBoundingClientRect().top <= threshold) currentSection = tab.id
  }
  activeRiverDetailTab.value = currentSection
}

const selectFeature = (feature: MapFeature) => {
  if (feature.waterId) {
    const target = waterEntries.find((entry) => entry.id === feature.waterId)
    if (target) selectWater(target)
    return
  }
  if (feature.riverId) {
    focusWaterFromMap(feature.riverId)
    return
  }
  selectedFeature.value = feature
}

const openNoticeBoard = (board: PublicNoticeBoard) => {
  selectedFeature.value = null
  selectedNoticeBoard.value = board
}

const closeNoticeBoard = () => {
  selectedNoticeBoard.value = null
}

const visibleCount = computed(() => Object.values(visibleLayers).filter(Boolean).length)
const layerLegendItems = computed(() =>
  layerGroups.flatMap((group) =>
    group.items.flatMap((item) =>
      visibleLayers[item] ? [{ group: group.name, label: item }] : [],
    ),
  ),
)

const legendSymbolClass = (group: string, item: string) => {
  if (group === '河湖库') return `is-${item}`
  if (group === '涉河建设项目') {
    if (item === '待建设') return 'is-project-pending'
    if (item === '建设中') return 'is-project-building'
    return 'is-project-complete'
  }
  if (group === '采砂管理') return 'is-sand'
  if (group === '清四乱') return 'is-issue'
  if (group === '河湖管理范围') return 'is-boundary'
  if (group === '河湖长制标识') return 'is-notice'
  return 'is-sensing'
}

const chiefStatsRowClass = (label: string) => {
  if (label.startsWith('河流')) return 'chief-stats-river'
  if (label.startsWith('湖泊')) return 'chief-stats-lake'
  if (label.startsWith('水库')) return 'chief-stats-reservoir'
  return ''
}

const fitMap = () => {
  zoom.value = 1
  selectedWaterId.value = ''
  selectedWaterSectionId.value = ''
  selectedFeature.value = null
  detailWaterId.value = ''
  detailReservoirId.value = ''
  selectedNoticeBoard.value = null
}

const toggleRightPanel = (panel: Exclude<RightPanel, null>) => {
  rightPanel.value = rightPanel.value === panel ? null : panel
}

watch(
  () => visibleLayers['公示牌'],
  (visible) => {
    if (!visible) selectedNoticeBoard.value = null
  },
)

onMounted(() => {
  const focusId = String(route.query.focus ?? '')
  const target = waterEntries.find((entry) => entry.id === focusId)
  if (target) focusWater(target)
})
</script>

<template>
  <section class="overview-view" aria-label="兵团河湖长制一张图">
    <div class="map-viewport">
      <div
        class="map-transform"
        :style="mapTransformStyle"
      >
        <div v-if="basemap === 'satellite'" class="map-basemap satellite-basemap">
          <img :src="satelliteImage" alt="新疆生产建设兵团三维地形卫星底图" />
        </div>
        <div v-else class="map-basemap traffic-basemap">
          <div class="traffic-grid"></div>
          <div class="traffic-axis horizontal"></div>
          <div class="traffic-axis vertical"></div>
          <span class="traffic-label label-a">准噶尔盆地</span>
          <span class="traffic-label label-b">塔里木盆地</span>
          <span class="traffic-label label-c">天山山脉</span>
        </div>

        <svg class="hydro-overlay" viewBox="0 0 1280 820" preserveAspectRatio="xMidYMid slice" aria-label="河湖水系与专题要素">
          <g
            v-show="visibleLayers['岸线功能区']"
            class="shoreline-functional-layer"
            aria-label="岸线功能区面矢量"
          >
            <path
              v-for="zone in shorelineFunctionalZones"
              :key="zone.id"
              :d="zone.path"
              class="shoreline-zone"
            >
              <title>岸线功能区</title>
            </path>
          </g>

          <g v-show="visibleLayers['河流']" class="river-network">
            <g
              v-for="riverPath in riverPaths"
              :key="riverPath.riverId"
              class="river-segment-group"
            >
              <path
                v-for="segment in riverPath.segments"
                :key="segment.id"
                :d="segment.path"
                :class="[
                  riverPath.pathClass,
                  {
                    'is-river-selected': selectedWaterId === riverPath.riverId,
                    'is-highlighted':
                      selectedWaterId === riverPath.riverId &&
                      selectedWaterSectionId === segment.id,
                  },
                ]"
                tabindex="0"
                role="button"
                :aria-label="`${riverPath.label} ${segment.label}${
                  selectedWaterId === riverPath.riverId &&
                  selectedWaterSectionId === segment.id
                    ? '，已定位'
                    : '，点击定位'
                }`"
                @click.stop="focusWaterSegmentFromMap(riverPath.riverId, segment.id)"
                @keydown.enter.stop="focusWaterSegmentFromMap(riverPath.riverId, segment.id)"
                @keydown.space.prevent.stop="focusWaterSegmentFromMap(riverPath.riverId, segment.id)"
              />
            </g>
          </g>

          <g
            v-show="visibleLayers['管理范围线']"
            class="river-boundary-layer management-boundary-layer"
            aria-label="河湖管理范围线"
          >
            <path
              v-for="line in managementBoundaryLines"
              :id="line.id"
              :key="line.id"
              :d="line.path"
            />
            <text
              v-for="line in managementBoundaryLines.filter((item) => item.label)"
              :key="`${line.id}-label`"
              class="boundary-label"
            >
              <textPath :href="`#${line.id}`" :startOffset="line.labelOffset">
                {{ line.label }}
              </textPath>
            </text>
          </g>

          <g
            v-show="visibleLayers['临水边界线']"
            class="river-boundary-layer waterfront-boundary-layer"
            aria-label="临水边界线"
          >
            <path
              v-for="line in waterfrontBoundaryLines"
              :id="line.id"
              :key="line.id"
              :d="line.path"
            />
            <text
              v-for="line in waterfrontBoundaryLines.filter((item) => item.label)"
              :key="`${line.id}-label`"
              class="boundary-label"
            >
              <textPath :href="`#${line.id}`" :startOffset="line.labelOffset">
                {{ line.label }}
              </textPath>
            </text>
          </g>

          <g
            v-show="activeWaterDetail?.type === '河流' && visibleLayers['公示牌']"
            class="notice-board-layer"
            aria-label="河湖长制公示牌"
          >
            <g
              v-for="board in activeRiverNoticeBoards"
              :key="board.id"
              class="notice-board-marker"
              :class="{ selected: selectedNoticeBoard?.id === board.id }"
              :transform="`translate(${board.x} ${board.y})`"
              tabindex="0"
              role="button"
              :aria-label="`${board.title}，点击查看公示牌图片`"
              @click.stop="openNoticeBoard(board)"
              @keydown.enter.stop="openNoticeBoard(board)"
              @keydown.space.prevent.stop="openNoticeBoard(board)"
            >
              <title>{{ board.title }}</title>
              <g class="notice-board-marker-visual">
                <path class="notice-board-pin" d="M0 19 C-4 13 -13 5 -13 -5 A13 13 0 1 1 13 -5 C13 5 4 13 0 19 Z" />
                <rect class="notice-board-sign" x="-7" y="-11" width="14" height="10" rx="1.5" />
                <line class="notice-board-pole" x1="0" y1="-1" x2="0" y2="5" />
              </g>
            </g>
          </g>

          <g
            v-if="mapFocusFeature"
            class="selected-river-marker"
            :transform="`translate(${mapFocusFeature.x} ${mapFocusFeature.y})`"
            aria-hidden="true"
          >
            <circle class="marker-halo" r="19" />
            <circle class="marker-core" r="7" />
          </g>

          <g
            v-for="feature in mapFeatures"
            v-show="visibleLayers[feature.subType]"
            :key="feature.id"
            class="map-feature"
            :class="[
              `feature-${feature.shape ?? 'dot'}`,
              `category-${feature.category}`,
              `type-${feature.subType}`,
              { 'is-water-selected': feature.waterId && selectedWaterId === feature.waterId },
            ]"
            :transform="`translate(${feature.x} ${feature.y})`"
            tabindex="0"
            role="button"
            :aria-label="feature.name"
            @click.stop="selectFeature(feature)"
            @keydown.enter="selectFeature(feature)"
          >
            <template v-if="feature.shape === 'lake'">
              <image
                :href="feature.subType === '水库' ? reservoirMarker : lakeMarker"
                x="-18"
                y="-36"
                width="36"
                height="36"
                preserveAspectRatio="xMidYMax meet"
              />
              <text y="13" text-anchor="middle">{{ feature.name }}</text>
            </template>
            <template v-else-if="feature.shape === 'lake-area'">
              <path
                v-if="visibleLayers['管理范围线']"
                class="lake-management-boundary"
                :d="feature.managementAreaPath"
              />
              <path class="lake-area-shape" :d="feature.areaPath" />
              <path
                v-if="visibleLayers['临水边界线']"
                class="lake-waterfront-boundary"
                :d="feature.areaPath"
              />
              <text x="0" y="5" text-anchor="middle">{{ feature.name }}</text>
            </template>
            <template v-else-if="feature.shape === 'marker'">
              <image
                :href="sandMiningMarker"
                x="-17"
                y="-34"
                width="34"
                height="34"
                preserveAspectRatio="xMidYMax meet"
              />
              <text x="20" y="5">{{ feature.name }}</text>
            </template>
            <template v-else-if="feature.shape === 'issue'">
              <circle r="7" />
              <text x="13" y="5">{{ feature.name }}</text>
            </template>
            <template v-else-if="feature.shape === 'mining-area'">
              <rect class="mining-zone" x="-43" y="-18" width="86" height="36" rx="4" />
              <text y="4" text-anchor="middle">{{ feature.name }}</text>
            </template>
            <template v-else-if="feature.shape === 'area'">
              <rect x="-10" y="-10" width="20" height="20" rx="3" />
              <rect
                x="18"
                y="-12"
                :width="feature.name.length * 13 + 22"
                height="24"
                rx="4"
                class="label-box"
              />
              <text x="29" y="4">{{ feature.name }}</text>
            </template>
            <template v-else>
              <circle r="7" />
              <rect
                x="12"
                y="-11"
                :width="feature.name.length * 13 + 20"
                height="22"
                rx="4"
                class="label-box"
              />
              <text x="21" y="4">{{ feature.name }}</text>
            </template>
          </g>

          <g class="coordinate-marks" aria-hidden="true">
            <rect x="555" y="10" width="66" height="19" rx="3" />
            <text x="564" y="23">84°00'E</text>
            <rect x="925" y="10" width="66" height="19" rx="3" />
            <text x="934" y="23">88°00'E</text>
          </g>
        </svg>
      </div>
    </div>

    <div
      class="river-directory-stack"
      :class="{ 'is-detail': hasDirectoryDetail }"
    >
      <section
        v-if="!hasDirectoryDetail"
        class="hydro-overview-card floating-panel"
        aria-label="河湖长制综合概览"
      >
        <header class="hydro-overview-head">
          <div class="hydro-overview-heading">
            <span class="hydro-overview-icon">
              <ChartBarIcon />
            </span>
            <div>
              <small>兵团河湖总览</small>
              <h2>河湖长制综合概览</h2>
            </div>
          </div>
          <span class="hydro-overview-badge">统计数据</span>
        </header>

        <dl class="hydro-leader-list">
          <div>
            <dt>总河（湖）长</dt>
            <dd>{{ riverChiefOverview.generalChief }}</dd>
          </div>
          <div>
            <dt>副总河（湖）长</dt>
            <dd>{{ riverChiefOverview.deputyChiefs.join('、') }}</dd>
          </div>
        </dl>

        <div class="hydro-resource-grid">
          <div v-for="metric in hydroOverviewMetrics" :key="metric.label">
            <span>{{ metric.label }}</span>
            <strong>{{ metric.value }}</strong>
            <em>{{ metric.unit }}</em>
          </div>
        </div>

        <div class="hydro-overview-actions">
          <button type="button" class="hydro-stats-link" @click="openChiefStats">
            <ChartBarIcon />
            <span>查看河（湖）长总览</span>
            <ChevronRightIcon />
          </button>
          <button type="button" class="hydro-stats-link" @click="openPatrolStats">
            <MapIcon />
            <span>查看巡河统计</span>
            <ChevronRightIcon />
          </button>
        </div>
      </section>

      <aside
        class="river-panel floating-panel"
        :class="{ 'detail-mode': hasDirectoryDetail }"
        :aria-label="activeReservoirDetail ? '水库档案' : activeWaterDetail ? `${activeWaterDetail.type}档案` : '河湖名录'"
      >
      <div v-if="activeReservoirDetail" class="river-detail reservoir-detail">
        <header class="river-detail-head">
          <button type="button" class="river-detail-back" aria-label="返回水库列表" @click="closeWaterDetail">
            <ChevronLeftIcon />
          </button>
          <div>
            <span>水库档案</span>
            <h2>{{ activeReservoirDetail.name }}</h2>
          </div>
          <em>{{ activeReservoirDetail.managementLevel }}</em>
        </header>

        <div class="river-detail-scroll">
          <div class="river-detail-hero">
            <img :src="reservoirMarker" :alt="activeReservoirDetail.name" />
            <div>
              <strong>{{ activeReservoirDetail.name }}</strong>
              <span class="river-detail-code">{{ activeReservoirDetail.registrationNo }}</span>
            </div>
            <button type="button" class="river-detail-more" @click="openReservoirDetail">
              水库详情
              <ChevronRightIcon />
            </button>
          </div>

          <dl class="river-detail-facts">
            <div class="wide">
              <dt>行政区划</dt>
              <dd>{{ activeReservoirDetail.division }}</dd>
            </div>
            <div>
              <dt>水库类型</dt>
              <dd>{{ activeReservoirDetail.type }}</dd>
            </div>
            <div>
              <dt>工程规模</dt>
              <dd>{{ activeReservoirDetail.type }}</dd>
            </div>
            <div>
              <dt>总库容</dt>
              <dd>{{ activeReservoirDetail.capacity }}</dd>
            </div>
            <div>
              <dt>地形地貌</dt>
              <dd>{{ activeReservoirDetail.topography }}</dd>
            </div>
            <div>
              <dt>防洪任务</dt>
              <dd>{{ activeReservoirDetail.floodControlTask ? '是' : '否' }}</dd>
            </div>
            <div>
              <dt>管理级别</dt>
              <dd>{{ activeReservoirDetail.managementLevel }}</dd>
            </div>
          </dl>

          <section class="reservoir-monitor-section" aria-labelledby="reservoir-monitor-title">
            <div class="river-detail-section-title">
              <h3 id="reservoir-monitor-title">监测信息</h3>
              <span>实时监测</span>
            </div>
            <div class="reservoir-monitor-grid">
              <div>
                <span>当前水位</span>
                <strong>{{ activeReservoirDetail.monitoring.waterLevel }}</strong>
              </div>
              <div>
                <span>当前蓄量</span>
                <strong>{{ activeReservoirDetail.monitoring.storage }}</strong>
              </div>
              <div>
                <span>入库流量</span>
                <strong>{{ activeReservoirDetail.monitoring.inflow }}</strong>
              </div>
              <div>
                <span>出库流量</span>
                <strong>{{ activeReservoirDetail.monitoring.outflow }}</strong>
              </div>
            </div>
          </section>

          <dl class="river-detail-facts reservoir-detail-links">
            <div class="wide">
              <dt>水源</dt>
              <dd>{{ activeReservoirDetail.waterSupplySource }}</dd>
            </div>
            <div class="wide">
              <dt>上下游关系</dt>
              <dd>{{ activeReservoirDetail.linkedReservoir }}</dd>
            </div>
          </dl>

          <footer class="river-detail-source">数据来源：兵团河湖长制基础信息库</footer>
        </div>
      </div>

      <div v-else-if="activeWaterDetail" class="river-detail">
        <header class="river-detail-head">
          <button type="button" class="river-detail-back" aria-label="返回河湖列表" @click="closeWaterDetail">
            <ChevronLeftIcon />
          </button>
          <div>
            <span>{{ activeWaterDetail.type }}档案</span>
            <h2>{{ activeWaterDetail.name }}</h2>
          </div>
          <em>{{ activeWaterDetail.managementLevel }}</em>
        </header>

        <div class="river-detail-scroll">
          <div class="river-detail-hero">
            <img :src="activeWaterDetail.image || waterVisualIcon(activeWaterDetail.type)" :alt="activeWaterDetail.name" />
            <div>
              <strong>{{ activeWaterDetail.name }}</strong>
              <span class="river-detail-code">{{ activeWaterDetail.code }}</span>
            </div>
            <button type="button" class="river-detail-more" @click="openWaterDetail">
              {{ activeWaterDetail.type }}详情
              <ChevronRightIcon />
            </button>
          </div>

          <dl class="river-detail-facts">
            <div>
              <dt>流经行政区</dt>
              <dd>{{ activeWaterDetail.division }}</dd>
            </div>
            <div>
              <dt>{{ activeWaterDetail.type === '湖泊' ? '水域面积' : '河流长度' }}</dt>
              <dd>
                {{
                  activeWaterDetail.type === '湖泊'
                    ? activeWaterDetail.length.replace(/^水域\s*/, '')
                    : activeWaterDetail.profile?.totalLength ?? activeWaterDetail.length
                }}
              </dd>
            </div>
            <div>
              <dt>{{ activeWaterDetail.type === '湖泊' ? '湖片数量' : '流域面积' }}</dt>
              <dd>
                {{
                  activeWaterDetail.type === '湖泊'
                    ? `${activeWaterSections.length} 个`
                    : activeWaterDetail.profile?.basinArea ?? '待复核'
                }}
              </dd>
            </div>
          </dl>

          <section class="river-section-list" aria-labelledby="river-section-title">
            <div class="river-detail-section-title">
              <h3 id="river-section-title">
                {{ activeWaterDetail.type === '湖泊' ? '湖片名称' : '河段名称' }}
              </h3>
              <span>
                共 {{ activeWaterSections.length }} 个{{
                  activeWaterDetail.type === '湖泊' ? '湖片' : '河段'
                }}
              </span>
            </div>
            <div
              v-for="section in paginatedRiverSections"
              :key="section.id"
              class="river-section-item"
              :class="{ selected: selectedWaterSectionId === section.id }"
            >
              <button
                type="button"
                class="river-section-main"
                @click="selectWaterSection(section)"
              >
                <img
                  :src="waterImageById.get(activeWaterDetail.id) || satelliteImage"
                  :alt="`${section.name}${activeWaterDetail.type === '湖泊' ? '湖片' : '河段'}图片`"
                />
                <span class="river-section-copy">
                  <span class="river-section-title">
                    <span class="section-dot"></span>
                    <strong>{{ section.name }}</strong>
                  </span>
                  <small>
                    {{ section.sectionCode }} ·
                    {{ activeWaterDetail.type === '湖泊' ? '湖片长' : '河段长' }}
                    {{ section.chief }}
                  </small>
                </span>
              </button>
              <span class="river-section-actions">
                <em>{{ waterSectionDimension(section) }}</em>
                <button
                  type="button"
                  class="river-section-detail"
                  :aria-label="`查看${section.name}详情`"
                  @click="openWaterSectionRecord(section)"
                >
                  详情
                  <ChevronRightIcon />
                </button>
              </span>
            </div>

            <div v-if="riverSectionPageCount > 1" class="river-section-pagination">
              <button
                type="button"
                :aria-label="`上一页${activeWaterDetail.type === '湖泊' ? '湖片' : '河段'}`"
                :disabled="riverSectionPage <= 1"
                @click="riverSectionPage -= 1"
              >
                <ChevronLeftIcon />
              </button>
              <span>第 {{ riverSectionPage }} / {{ riverSectionPageCount }} 页</span>
              <button
                type="button"
                :aria-label="`下一页${activeWaterDetail.type === '湖泊' ? '湖片' : '河段'}`"
                :disabled="riverSectionPage >= riverSectionPageCount"
                @click="riverSectionPage += 1"
              >
                <ChevronRightIcon />
              </button>
            </div>
          </section>

          <footer class="river-detail-source">数据来源：兵团河湖长制基础信息库</footer>
        </div>
      </div>

      <template v-else>
        <div class="panel-heading">
          <div>
            <span class="heading-icon river-symbol" aria-hidden="true">≈</span>
            <h2>河湖名录</h2>
          </div>
          <span class="count-label">共 {{ filteredDirectoryEntries.length }} 条</span>
        </div>

        <div class="directory-type-switch" role="tablist" aria-label="河湖名录类型">
          <button
            v-for="mode in directoryModeOptions"
            :key="mode"
            type="button"
            role="tab"
            :aria-selected="directoryMode === mode"
            :class="{ active: directoryMode === mode }"
            @click="directoryMode = mode"
          >
            {{ mode }}
          </button>
        </div>

        <div class="river-filters">
          <AdministrativeDivisionTreeSelect
            v-model="administrativeFilter"
            :regions="directoryRegions"
            placeholder="行政区划"
            class="overview-division-select"
          />
          <label class="search-box">
            <SearchIcon />
            <input
              v-model="keyword"
              type="search"
              :placeholder="directorySearchPlaceholder"
              aria-label="搜索河湖"
            />
          </label>
        </div>

        <div v-if="pageDirectoryEntries.length" class="river-list">
          <button
            v-for="item in pageDirectoryEntries"
            :key="item.key"
            type="button"
            class="river-card"
            :class="{
              selected: selectedWaterId === item.waterId,
            }"
            @click="selectDirectoryEntry(item)"
          >
            <img :src="item.image || waterVisualIcon(item.waterType)" :alt="item.name" />
            <span class="river-card-copy">
              <strong>{{ item.name }}</strong>
              <span class="river-card-code">{{ item.typeLabel }} · {{ item.code }}</span>
            </span>
            <ChevronRightIcon class="river-card-arrow" />
          </button>
        </div>
        <div v-else class="empty-state">未找到匹配的{{ directoryMode }}名录</div>

        <div class="pagination-row">
          <button type="button" :disabled="currentPage <= 1" @click="currentPage -= 1">
            <ChevronLeftIcon />
            上一页
          </button>
          <span>{{ currentPage }} / {{ totalPages }}</span>
          <button type="button" :disabled="currentPage >= totalPages" @click="currentPage += 1">
            下一页
            <ChevronRightIcon />
          </button>
        </div>

      </template>
      </aside>
    </div>

    <aside
      v-if="layerLegendItems.length"
      class="map-legend-panel floating-panel"
      aria-label="当前图层图例"
    >
      <header>
        <strong>图例</strong>
        <span>{{ layerLegendItems.length }} 项</span>
      </header>
      <div class="map-legend-grid">
        <div v-for="item in layerLegendItems" :key="`${item.group}-${item.label}`">
          <i class="legend-symbol" :class="legendSymbolClass(item.group, item.label)"></i>
          <span>{{ item.label }}</span>
        </div>
      </div>
    </aside>

    <div class="right-dock">
      <aside v-if="rightPanel === 'layers'" class="layer-panel floating-panel" aria-label="专题图层展示">
        <div class="panel-heading compact">
          <div>
            <LayersIcon class="heading-svg" />
            <h2>专题图层展示</h2>
          </div>
          <span class="count-label">{{ layerGroups.length }} 类图层</span>
        </div>
        <div class="layer-groups">
          <section v-for="group in layerGroups" :key="group.name" class="layer-group">
            <strong>{{ group.name }}</strong>
            <div class="layer-options">
              <label v-for="item in group.items" :key="item">
                <input v-model="visibleLayers[item]" type="checkbox" />
                <span>{{ item }}</span>
              </label>
            </div>
          </section>
        </div>
        <p class="layer-summary">当前显示 {{ visibleCount }} 项专题要素</p>
      </aside>

      <aside v-else-if="rightPanel === 'basemap'" class="basemap-panel floating-panel">
        <div class="panel-heading compact">
          <div>
            <MapIcon class="heading-svg" />
            <h2>地图底图切换</h2>
          </div>
          <span class="count-label">{{ basemap === 'satellite' ? '卫星图' : '交通图' }}</span>
        </div>
        <div class="basemap-options">
          <button type="button" :class="{ active: basemap === 'satellite' }" @click="basemap = 'satellite'">
            <span class="basemap-preview satellite-mini"></span>
            <strong>卫星影像图</strong>
          </button>
          <button type="button" :class="{ active: basemap === 'traffic' }" @click="basemap = 'traffic'">
            <span class="basemap-preview traffic-mini"></span>
            <strong>电子交通图</strong>
          </button>
        </div>
        <p class="panel-note">卫星影像用于河湖岸线识别，电子交通图用于现场巡查与路径定位。</p>
      </aside>

      <aside v-else-if="rightPanel === 'stats'" class="stats-panel floating-panel">
        <div class="panel-heading compact">
          <div>
            <ChartBarIcon class="heading-svg" />
            <h2>统计分析</h2>
          </div>
          <span class="count-label">实时汇总</span>
        </div>
        <div class="stats-grid">
          <div>
            <span>河湖库总量</span>
            <strong>19 处</strong>
            <small>14河 / 3湖 / 2库</small>
          </div>
          <div>
            <span>涉河项目</span>
            <strong>20 项</strong>
            <small>已建12 · 在建5</small>
          </div>
        </div>
        <div class="stat-progress">
          <div><span>清四乱整改销号率</span><b>86.4%</b></div>
          <span class="progress-track"><i></i></span>
        </div>
        <div class="stat-row"><span>遥感图斑核查</span><b>已核 42 / 待核 6</b></div>
      </aside>

      <nav class="right-toolbar" aria-label="右侧功能切换">
        <button
          type="button"
          :class="{ active: rightPanel === 'basemap' }"
          title="切换地图底图"
          @click="toggleRightPanel('basemap')"
        >
          <MapIcon />
          <span>地图切换</span>
        </button>
        <button
          type="button"
          :class="{ active: rightPanel === 'layers' }"
          title="控制专题图层"
          @click="toggleRightPanel('layers')"
        >
          <LayersIcon />
          <span>图层控制</span>
        </button>
      </nav>
    </div>

    <div class="zoom-tools" aria-label="地图缩放控制">
      <button type="button" title="放大地图" @click="updateZoom(zoom + 0.1)">+</button>
      <button type="button" title="缩小地图" @click="updateZoom(zoom - 0.1)">−</button>
      <button type="button" title="复位地图" @click="fitMap">
        <span class="focus-symbol"></span>
      </button>
    </div>

    <div v-if="selectedFeature" class="feature-inspector">
      <div>
        <span>{{ selectedFeature.category }}</span>
        <strong>{{ selectedFeature.name }}</strong>
        <small>{{ selectedFeature.detail }}</small>
      </div>
      <button type="button" aria-label="关闭要素信息" @click="selectedFeature = null">×</button>
    </div>

    <div
      v-if="chiefStatsOpen"
      class="chief-stats-overlay"
      @click.self="closeChiefStats"
    >
      <section
        class="chief-stats-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="chief-stats-title"
      >
        <header class="chief-stats-head">
          <div>
            <span class="chief-stats-head-icon">
              <ChartBarIcon />
            </span>
            <div>
              <small>兵团统计数据</small>
              <h2 id="chief-stats-title">河（湖）长总览</h2>
            </div>
          </div>
          <button type="button" aria-label="关闭河（湖）长总览" @click="closeChiefStats">
            <CloseIcon />
          </button>
        </header>

        <div class="chief-stats-body">
          <section class="chief-stats-leadership" aria-label="兵团河湖长总览">
            <div class="chief-stats-section-title">
              <span></span>
              <strong>河（湖）长总览</strong>
            </div>
            <dl>
              <div>
                <dt>总河（湖）长</dt>
                <dd>{{ riverChiefOverview.generalChief }}</dd>
              </div>
              <div>
                <dt>副总河（湖）长</dt>
                <dd>{{ riverChiefOverview.deputyChiefs.join('、') }}</dd>
              </div>
            </dl>
          </section>

          <div class="chief-stats-table-wrap">
            <table class="chief-stats-table">
              <thead>
                <tr>
                  <th scope="col">统计类别</th>
                  <th v-for="column in chiefStatsColumns" :key="column" scope="col">
                    {{ column }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in chiefStatsRows"
                  :key="row.label"
                  :class="chiefStatsRowClass(row.label)"
                >
                  <th scope="row">{{ row.label }}</th>
                  <td v-for="(value, index) in row.values" :key="index">{{ value }}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <section class="chief-stats-summary" aria-label="河湖长数据汇总">
            <div v-for="item in chiefStatsSummary" :key="item.label">
              <span>{{ item.label }}</span>
              <strong>{{ item.value }}</strong>
              <em>{{ item.unit }}</em>
            </div>
          </section>
        </div>
      </section>
    </div>

    <div
      v-if="patrolStatsOpen"
      class="chief-stats-overlay"
      @click.self="closePatrolStats"
    >
      <section
        class="chief-stats-modal patrol-stats-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="patrol-stats-title"
      >
        <header class="chief-stats-head">
          <div>
            <span class="chief-stats-head-icon">
              <ChartBarIcon />
            </span>
            <div>
              <small>兵团统计数据</small>
              <h2 id="patrol-stats-title">巡河（湖）统计</h2>
            </div>
          </div>
          <button type="button" aria-label="关闭巡河统计" @click="closePatrolStats">
            <CloseIcon />
          </button>
        </header>

        <div class="chief-stats-body">
          <section class="patrol-stats-chart-card" aria-labelledby="patrol-count-title">
            <header class="patrol-stats-toolbar">
              <div class="chief-stats-section-title">
                <span></span>
                <strong id="patrol-count-title">巡河（湖）次数统计</strong>
              </div>
              <div class="patrol-period-tabs" role="tablist" aria-label="巡河统计时间范围">
                <button
                  v-for="period in patrolStatsPeriods"
                  :key="period"
                  type="button"
                  role="tab"
                  :aria-selected="patrolStatsPeriod === period"
                  :class="{ active: patrolStatsPeriod === period }"
                  @click="patrolStatsPeriod = period"
                >
                  {{ period }}
                </button>
              </div>
            </header>

            <div class="patrol-chart-scroll">
              <div class="patrol-chart">
                <div class="patrol-chart-grid" aria-hidden="true">
                  <i v-for="line in 5" :key="line"></i>
                </div>
                <div class="patrol-bars">
                  <div
                    v-for="item in activePatrolStatsEntries"
                    :key="item.label"
                    class="patrol-bar-column"
                  >
                    <div class="patrol-bar-canvas">
                      <span>{{ item.count }}</span>
                      <i :style="{ height: patrolBarHeight(item.count) }"></i>
                    </div>
                    <small>{{ item.label }}</small>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section class="patrol-problem-card" aria-labelledby="patrol-problem-title">
            <div class="chief-stats-section-title">
              <span></span>
              <strong id="patrol-problem-title">巡河（湖）问题统计</strong>
            </div>
            <div class="patrol-problem-grid">
              <div v-for="item in activePatrolProblemEntries" :key="item.label">
                <span>{{ item.label }}</span>
                <strong>{{ item.count }}</strong>
              </div>
            </div>
          </section>
        </div>
      </section>
    </div>

    <div
      v-if="selectedNoticeBoard"
      class="notice-board-overlay"
      @click.self="closeNoticeBoard"
    >
      <section
        class="notice-board-modal app-dialog"
        role="dialog"
        aria-modal="true"
        :aria-label="selectedNoticeBoard.title"
      >
        <header class="notice-board-head">
          <div>
            <span>河湖长制公示牌</span>
            <h2>{{ selectedNoticeBoard.title }}</h2>
          </div>
          <button type="button" aria-label="关闭公示牌图片" @click="closeNoticeBoard">×</button>
        </header>
        <div class="notice-board-photo">
          <img :src="selectedNoticeBoard.image" :alt="selectedNoticeBoard.title" />
        </div>
        <footer class="notice-board-meta">
          <div>
            <span>公示牌编码</span>
            <strong>{{ selectedNoticeBoard.code }}</strong>
          </div>
          <div>
            <span>公示牌名称</span>
            <strong>{{ selectedNoticeBoard.title }}</strong>
          </div>
          <div>
            <span>经纬度</span>
            <strong>{{ selectedNoticeBoard.longitude }}°E · {{ selectedNoticeBoard.latitude }}°N</strong>
          </div>
          <div>
            <span>行政区划</span>
            <strong>{{ selectedNoticeBoard.administrativeDivision }}</strong>
          </div>
          <div>
            <span>所属河段</span>
            <strong>{{ selectedNoticeBoard.sectionName }}</strong>
          </div>
          <div>
            <span>设置位置</span>
            <strong>{{ selectedNoticeBoard.location }}</strong>
          </div>
          <div>
            <span>联系人</span>
            <strong>{{ selectedNoticeBoard.contact }}</strong>
          </div>
          <div>
            <span>联系方式</span>
            <strong>{{ selectedNoticeBoard.phone }}</strong>
          </div>
        </footer>
      </section>
    </div>

    <div
      v-if="riverArchiveOpen && activeWaterDetail?.type === '河流'"
      class="river-archive-overlay"
      @click.self="closeRiverArchive"
    >
      <section
        class="river-archive-modal"
        role="dialog"
        aria-modal="true"
        :aria-label="`${activeWaterDetail.name}河流详情`"
      >
        <RiverDetailView
          :river-id="activeWaterDetail.id"
          modal
          @close="closeRiverArchive"
        />
      </section>
    </div>

    <div
      v-if="reservoirDetailOpen && activeReservoirDetail"
      class="river-archive-overlay"
      @click.self="closeReservoirDetail"
    >
      <section
        class="reservoir-detail-modal app-dialog"
        role="dialog"
        aria-modal="true"
        :aria-label="`${activeReservoirDetail.name}水库详情`"
      >
        <header class="reservoir-detail-head">
          <div>
            <small>水库基础档案</small>
            <h2>{{ activeReservoirDetail.name }}</h2>
          </div>
          <button type="button" aria-label="关闭水库详情" @click="closeReservoirDetail">
            <CloseIcon />
          </button>
        </header>
        <div class="reservoir-detail-body">
          <section>
            <h3>基础信息</h3>
            <dl>
              <div><dt>水库名称</dt><dd>{{ activeReservoirDetail.name }}</dd></div>
              <div><dt>注册登记号</dt><dd>{{ activeReservoirDetail.registrationNo }}</dd></div>
              <div><dt>行政区划</dt><dd>{{ activeReservoirDetail.division }}</dd></div>
              <div><dt>水库类型</dt><dd>{{ activeReservoirDetail.type }}</dd></div>
              <div><dt>地形地貌</dt><dd>{{ activeReservoirDetail.topography }}</dd></div>
              <div><dt>管理级别</dt><dd>{{ activeReservoirDetail.managementLevel }}</dd></div>
            </dl>
          </section>
          <section>
            <h3>工程与调度</h3>
            <dl>
              <div><dt>总库容</dt><dd>{{ activeReservoirDetail.capacity }}</dd></div>
              <div><dt>防洪任务</dt><dd>{{ activeReservoirDetail.floodControlTask ? '是' : '否' }}</dd></div>
              <div class="wide"><dt>水源</dt><dd>{{ activeReservoirDetail.waterSupplySource }}</dd></div>
              <div class="wide"><dt>上下游关系</dt><dd>{{ activeReservoirDetail.linkedReservoir }}</dd></div>
            </dl>
          </section>
          <section>
            <h3>监测信息</h3>
            <dl>
              <div><dt>当前水位</dt><dd>{{ activeReservoirDetail.monitoring.waterLevel }}</dd></div>
              <div><dt>当前蓄量</dt><dd>{{ activeReservoirDetail.monitoring.storage }}</dd></div>
              <div><dt>入库流量</dt><dd>{{ activeReservoirDetail.monitoring.inflow }}</dd></div>
              <div><dt>出库流量</dt><dd>{{ activeReservoirDetail.monitoring.outflow }}</dd></div>
            </dl>
          </section>
        </div>
      </section>
    </div>

    <div
      v-if="riverRecordOpen && riverRecordData && activeWaterDetail"
      class="river-record-overlay"
      @click.self="closeRiverRecord"
    >
      <section
        class="river-record-modal app-dialog"
        :class="{ 'is-single-section': riverRecordData.basic.isLakeOverview }"
        role="dialog"
        aria-modal="true"
        :aria-label="`${riverRecordData.basic.waterName}基础档案`"
      >
        <header class="river-record-head">
          <div>
            <h2>{{ riverRecordData.basic.waterName }}基础档案</h2>
          </div>
          <button
            type="button"
            class="river-record-close"
            :aria-label="`关闭${riverRecordData.basic.waterType}基础档案`"
            @click="closeRiverRecord"
          >
            ×
          </button>
        </header>

        <nav
          v-if="!riverRecordData.basic.isLakeOverview"
          class="river-record-tabs"
          aria-label="档案章节"
        >
          <button
            v-for="tab in riverRecordTabs"
            :key="tab.id"
            type="button"
            :class="{ active: activeRiverDetailTab === tab.id }"
            @click="scrollToRiverRecordSection(tab.id)"
          >
            {{ tab.label }}
          </button>
        </nav>

        <div
          ref="riverDetailScroller"
          class="river-record-scroll"
          @scroll.passive="handleRiverRecordScroll"
        >
          <section id="river-record-basic" class="river-record-section">
            <div class="river-record-section-title">
              <span></span>
              <h3>基础信息</h3>
            </div>
            <template v-if="riverRecordData.basic.isLakeOverview && riverRecordData.basic.lakeProfile">
              <dl class="river-record-basic-grid lake-profile-grid">
                <div><dt>湖泊名称</dt><dd>{{ riverRecordData.basic.waterName }}</dd></div>
                <div><dt>湖泊编码</dt><dd>{{ activeWaterDetail.code }}</dd></div>
                <div><dt>名称来源</dt><dd>{{ riverRecordData.basic.lakeProfile.nameSource }}</dd></div>
                <div><dt>其他名称</dt><dd>{{ riverRecordData.basic.lakeProfile.aliases }}</dd></div>
                <div><dt>跨界类型</dt><dd>{{ riverRecordData.basic.lakeProfile.crossingType }}</dd></div>
                <div><dt>所属行政区</dt><dd>{{ activeWaterDetail.division }}</dd></div>
                <div><dt>所在一级流域</dt><dd>{{ riverRecordData.basic.lakeProfile.primaryBasin }}</dd></div>
                <div><dt>所在水系</dt><dd>{{ riverRecordData.basic.lakeProfile.waterSystem }}</dd></div>
                <div class="wide">
                  <dt>名称备注</dt>
                  <dd>{{ riverRecordData.basic.lakeProfile.nameNote }}</dd>
                </div>
              </dl>
              <div class="river-record-section-title lake-hydrology-title">
                <span></span>
                <h3>水文与河湖特征</h3>
              </div>
              <dl class="river-record-basic-grid lake-profile-grid">
                <div><dt>常年水面面积</dt><dd>{{ riverRecordData.basic.lakeProfile.waterArea }}</dd></div>
                <div><dt>咸淡水属性</dt><dd>{{ riverRecordData.basic.lakeProfile.salinity }}</dd></div>
                <div><dt>是否为冰湖</dt><dd>{{ riverRecordData.basic.lakeProfile.iceLake }}</dd></div>
                <div><dt>湖泊容积</dt><dd>{{ riverRecordData.basic.lakeProfile.capacity }}</dd></div>
                <div><dt>平均水深</dt><dd>{{ riverRecordData.basic.lakeProfile.averageDepth }}</dd></div>
                <div><dt>最大水深</dt><dd>{{ riverRecordData.basic.lakeProfile.maxDepth }}</dd></div>
                <div><dt>特征经度</dt><dd>{{ riverRecordData.basic.lakeProfile.longitude }}</dd></div>
                <div><dt>特征纬度</dt><dd>{{ riverRecordData.basic.lakeProfile.latitude }}</dd></div>
                <div><dt>入湖河流</dt><dd>{{ riverRecordData.basic.lakeProfile.inflowRivers }}</dd></div>
                <div><dt>出湖河流</dt><dd>{{ riverRecordData.basic.lakeProfile.outflowRivers }}</dd></div>
              </dl>
            </template>
            <dl v-else class="river-record-basic-grid">
              <div>
                <dt>{{ riverRecordData.basic.waterType === '湖泊' ? '湖片名称' : '河段名称' }}</dt>
                <dd>{{ riverRecordData.basic.sectionName }}</dd>
              </div>
              <div>
                <dt>{{ riverRecordData.basic.waterType === '湖泊' ? '所属湖泊' : '所属河流' }}</dt>
                <dd>{{ riverRecordData.basic.waterName }}</dd>
              </div>
              <div>
                <dt>{{ riverRecordData.basic.waterType }}等级</dt>
                <dd>{{ riverRecordData.basic.waterLevel }}</dd>
              </div>
              <div>
                <dt>{{ riverRecordData.basic.waterType === '湖泊' ? '湖片面积' : '河道长度' }}</dt>
                <dd>
                  {{
                    riverRecordData.basic.waterType === '湖泊'
                      ? riverRecordData.basic.sectionDimension
                      : riverRecordData.basic.length
                  }}
                </dd>
              </div>
              <div>
                <dt>{{ riverRecordData.basic.waterType === '湖泊' ? '湖片数量' : '流域面积' }}</dt>
                <dd>{{ riverRecordData.basic.basinArea }}</dd>
              </div>
              <div v-if="riverRecordData.basic.waterType === '河流'">
                <dt>河道起点</dt><dd>{{ riverRecordData.basic.startPoint }}</dd>
              </div>
              <div v-if="riverRecordData.basic.waterType === '河流'">
                <dt>河道终点</dt><dd>{{ riverRecordData.basic.endPoint }}</dd>
              </div>
              <div><dt>联系人</dt><dd>{{ riverRecordData.basic.contact }}</dd></div>
              <div class="wide"><dt>备注</dt><dd>{{ riverRecordData.basic.note }}</dd></div>
            </dl>
          </section>

          <section
            v-if="!riverRecordData.basic.isLakeOverview"
            id="river-record-chiefs"
            class="river-record-section"
          >
            <div class="river-record-section-title">
              <span></span>
              <h3>{{ riverRecordData.basic.waterType === '湖泊' ? '湖长名录' : '河长名录' }}</h3>
            </div>
            <div class="river-record-table-wrap">
              <table class="river-record-table river-chief-table">
                <thead>
                  <tr><th>管理级别</th><th>地区</th><th>姓名</th><th>类型</th><th>职务</th></tr>
                </thead>
                <tbody>
                  <tr
                    v-for="chief in visibleRiverChiefs"
                    :key="chief.id"
                    class="river-chief-row"
                    :class="`level-${riverChiefLevelClass[chief.level]}`"
                  >
                    <td>
                      <span
                        class="river-chief-level-badge"
                        :class="`level-${riverChiefLevelClass[chief.level]}`"
                      >
                        {{ chief.level }}
                      </span>
                    </td>
                    <td>
                      <span
                        class="river-chief-region"
                        :style="{ paddingLeft: `${chief.depth * 16}px` }"
                      >
                        <i v-if="chief.depth">└</i>
                        {{ chief.region }}
                      </span>
                    </td>
                    <td>
                      <button
                        v-if="chief.canDrillDown"
                        type="button"
                        class="river-chief-name-button"
                        :aria-expanded="expandedRiverChiefIds.includes(chief.id)"
                        title="下钻查看下一级河长"
                        @click="toggleRiverChief(chief)"
                      >
                        {{ chief.name }}
                        <ChevronRightIcon
                          :class="{ expanded: expandedRiverChiefIds.includes(chief.id) }"
                        />
                      </button>
                      <span v-else class="river-chief-leaf-name">{{ chief.name }}</span>
                    </td>
                    <td>{{ chief.type }}</td>
                    <td>{{ chief.duty }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section
            v-if="!riverRecordData.basic.isLakeOverview"
            id="river-record-patrols"
            class="river-record-section"
          >
            <div class="river-record-section-title with-tools">
              <div><span></span><h3>巡河员</h3></div>
              <div class="river-record-filters">
                <select v-model="patrolRegion" aria-label="按地区筛选巡河员">
                  <option v-for="item in patrolRegions" :key="item" :value="item">{{ item }}</option>
                </select>
                <label>
                  <SearchIcon />
                  <input v-model="patrolKeyword" type="search" placeholder="姓名或地区" aria-label="搜索巡河员" />
                </label>
                <button type="button" class="record-filter-query" @click="applyPatrolFilters">
                  查询
                </button>
                <button type="button" class="record-filter-reset" @click="resetPatrolFilters">
                  重置
                </button>
              </div>
            </div>
            <div class="river-record-table-wrap">
              <table class="river-record-table">
                <thead>
                  <tr><th>地区</th><th>姓名</th><th>职务</th></tr>
                </thead>
                <tbody>
                  <tr v-for="patrol in filteredPatrols" :key="patrol.id">
                    <td>{{ patrol.region }}</td>
                    <td class="link-text">{{ patrol.name }}</td>
                    <td>{{ patrol.duty }}</td>
                  </tr>
                  <tr v-if="!filteredPatrols.length">
                    <td colspan="3" class="empty-cell">未找到匹配的巡河员</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section
            v-if="!riverRecordData.basic.isLakeOverview"
            id="river-record-sand"
            class="river-record-section"
          >
            <div class="river-record-section-title">
              <span></span>
              <h3>采砂管理责任人</h3>
            </div>
            <div class="river-manager-grid">
              <div v-for="manager in riverRecordData.sandManagers" :key="manager.category">
                <h4>{{ manager.category }}</h4>
                <dl>
                  <div><dt>姓名</dt><dd>{{ manager.name }}</dd></div>
                  <div><dt>单位</dt><dd>{{ manager.organization }}</dd></div>
                  <div><dt>职务</dt><dd>{{ manager.duty }}</dd></div>
                </dl>
              </div>
            </div>
          </section>

          <section
            v-if="!riverRecordData.basic.isLakeOverview"
            id="river-record-issues"
            class="river-record-section"
          >
            <div class="river-record-section-title">
              <span></span>
              <h3>四乱问题</h3>
            </div>
            <div class="river-record-table-wrap">
              <table class="river-record-table">
                <thead>
                  <tr><th>问题类型</th><th>位置</th><th>整改状态</th><th>整改时限</th><th>责任人</th></tr>
                </thead>
                <tbody>
                  <tr v-for="issue in riverRecordData.issues" :key="issue.id">
                    <td><span class="record-chip danger">{{ issue.type }}</span></td>
                    <td>{{ issue.location }}</td>
                    <td>{{ issue.status }}</td>
                    <td>{{ issue.deadline }}</td>
                    <td>{{ issue.owner }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section
            v-if="!riverRecordData.basic.isLakeOverview"
            id="river-record-sensing"
            class="river-record-section"
          >
            <div class="river-record-section-title">
              <span></span>
              <h3>遥感图斑</h3>
            </div>
            <div class="river-record-table-wrap">
              <table class="river-record-table">
                <thead>
                  <tr><th>图斑编号</th><th>位置</th><th>变化类型</th><th>核查状态</th><th>是否核实</th></tr>
                </thead>
                <tbody>
                  <tr v-for="patch in riverRecordData.sensing" :key="patch.id">
                    <td class="mono">{{ patch.code }}</td>
                    <td>{{ patch.location }}</td>
                    <td>{{ patch.type }}</td>
                    <td>{{ patch.status }}</td>
                    <td>{{ patch.verified }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section
            v-if="!riverRecordData.basic.isLakeOverview"
            id="river-record-projects"
            class="river-record-section"
          >
            <div class="river-record-section-title">
              <span></span>
              <h3>涉河建设项目</h3>
            </div>
            <div class="river-record-table-wrap">
              <table class="river-record-table">
                <thead>
                  <tr><th>项目名称</th><th>建设状态</th><th>建设内容</th><th>进度</th><th>责任单位</th></tr>
                </thead>
                <tbody>
                  <tr v-for="project in riverRecordData.projects" :key="project.id">
                    <td>{{ project.name }}</td>
                    <td><span class="record-chip">{{ project.category }}</span></td>
                    <td>{{ project.content }}</td>
                    <td>{{ project.progress }}</td>
                    <td>{{ project.owner }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </section>
    </div>
  </section>
</template>

<style scoped>
.overview-view {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 620px;
  overflow: clip;
  background: #edf3f4;
}

.map-viewport,
.map-transform {
  position: absolute;
  inset: 0;
}

.map-transform {
  transform-origin: 50% 48%;
  will-change: transform;
  transition: transform 520ms cubic-bezier(0.2, 0.75, 0.2, 1);
}

.hydro-overview-card {
  padding: 13px;
  color: #2c444b;
  background: #fff;
}

.hydro-overview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e3edef;
}

.hydro-overview-heading {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
}

.hydro-overview-icon {
  display: grid;
  width: 30px;
  height: 30px;
  flex: 0 0 30px;
  place-items: center;
  border-radius: 4px;
  color: var(--water-primary);
  background: #e8f4f6;
}

.hydro-overview-icon svg {
  width: 15px;
  height: 15px;
}

.hydro-overview-heading > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1px;
}

.hydro-overview-heading small {
  color: #789097;
  font-size: 8px;
  line-height: 12px;
}

.hydro-overview-heading h2 {
  margin: 0;
  color: #263f47;
  font-size: 13px;
  font-weight: 700;
  line-height: 18px;
}

.hydro-overview-badge {
  flex: 0 0 auto;
  padding: 2px 7px;
  border: 1px solid #cbe1e5;
  border-radius: 3px;
  color: var(--water-primary);
  background: #f2f9fa;
  font-size: 8px;
  white-space: nowrap;
}

.hydro-leader-list {
  display: grid;
  gap: 5px;
  margin: 10px 0;
}

.hydro-leader-list > div {
  display: grid;
  grid-template-columns: 88px minmax(0, 1fr);
  gap: 7px;
  align-items: start;
  font-size: 9px;
  line-height: 15px;
}

.hydro-leader-list dt {
  margin: 0;
  color: #75888e;
}

.hydro-leader-list dd {
  margin: 0;
  color: #314b52;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.hydro-resource-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 5px;
  padding: 6px;
  border-radius: 4px;
  background: #f2f8f9;
}

.hydro-resource-grid > div {
  display: flex;
  min-width: 0;
  align-items: baseline;
  gap: 4px;
  padding: 3px 5px;
  border-left: 1px solid #d8e7ea;
}

.hydro-resource-grid > div:first-child {
  border-left: 0;
}

.hydro-resource-grid span {
  color: #60747b;
  font-size: 9px;
}

.hydro-resource-grid strong {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 14px;
  font-weight: 700;
  line-height: 18px;
}

.hydro-resource-grid em {
  color: #788b91;
  font-size: 8px;
  font-style: normal;
}

.hydro-overview-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  margin-top: 8px;
}

.hydro-stats-link {
  display: grid;
  width: 100%;
  min-height: 34px;
  grid-template-columns: 14px minmax(0, 1fr) 12px;
  align-items: center;
  gap: 5px;
  padding: 5px 7px;
  border: 1px solid #cbe1e5;
  border-radius: 4px;
  color: var(--water-primary);
  background: #f8fcfc;
  text-align: left;
  transition: border-color 160ms ease, background-color 160ms ease;
}

.hydro-stats-link:hover {
  border-color: var(--water-primary);
  background: #eef8fa;
}

.hydro-stats-link > svg {
  width: 14px;
  height: 14px;
}

.hydro-stats-link > span {
  min-width: 0;
  color: #245661;
  font-size: 9px;
  font-weight: 650;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.map-basemap {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.satellite-basemap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  filter: saturate(0.92) contrast(0.98);
}

.satellite-basemap::after {
  position: absolute;
  inset: 0;
  content: "";
  background:
    linear-gradient(90deg, rgba(245, 250, 255, 0.24), transparent 20%, transparent 80%, rgba(245, 250, 255, 0.25)),
    linear-gradient(0deg, rgba(245, 250, 255, 0.2), transparent 20%);
  pointer-events: none;
}

.traffic-basemap {
  background:
    radial-gradient(circle at 68% 47%, rgba(40, 164, 194, 0.13), transparent 26%),
    linear-gradient(135deg, #f1f6ef, #f8f5e9 68%, #eef5f5);
}

.traffic-grid {
  position: absolute;
  inset: 0;
  opacity: 0.75;
  background-image:
    linear-gradient(rgba(89, 119, 111, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(89, 119, 111, 0.08) 1px, transparent 1px);
  background-size: 38px 38px;
}

.traffic-axis {
  position: absolute;
  opacity: 0.18;
  background: #4a7e83;
}

.traffic-axis.horizontal {
  top: 48%;
  left: 5%;
  width: 90%;
  height: 18px;
  border-radius: 50%;
  transform: rotate(-8deg);
}

.traffic-axis.vertical {
  top: 10%;
  left: 55%;
  width: 18px;
  height: 80%;
  border-radius: 50%;
  transform: rotate(30deg);
}

.traffic-label {
  position: absolute;
  color: rgba(53, 85, 83, 0.42);
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 0.1em;
}

.traffic-label.label-a {
  top: 22%;
  left: 43%;
}

.traffic-label.label-b {
  right: 27%;
  bottom: 22%;
}

.traffic-label.label-c {
  top: 53%;
  left: 23%;
  transform: rotate(-8deg);
}

.hydro-overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.shoreline-functional-layer {
  pointer-events: none;
}

.shoreline-zone {
  fill: rgba(22, 143, 129, 0.38);
  stroke: rgba(13, 116, 105, 0.72);
  stroke-width: 1;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
  transition: opacity 180ms ease;
}

.river-network path {
  fill: none;
  stroke: #16a3c6;
  stroke-width: 4;
  stroke-linecap: round;
  filter: drop-shadow(0 1px 1px rgba(255, 255, 255, 0.8));
  cursor: pointer;
  outline: none;
  transition: stroke 180ms ease, stroke-width 180ms ease, filter 180ms ease;
}

.river-network path.main-river {
  stroke: #168fa5;
  stroke-width: 5;
}

.river-network path.tributary {
  stroke-width: 2.8;
}

.river-network path:hover,
.river-network path:focus-visible {
  stroke: #22bfd5;
  stroke-width: 5;
}

.river-network path.is-river-selected {
  stroke: #ffca55;
  stroke-width: 6;
  filter: drop-shadow(0 0 4px rgba(255, 214, 102, 0.76));
}

.river-network path.is-highlighted {
  stroke: #ff8a3d;
  stroke-width: 8;
  filter:
    drop-shadow(0 0 3px rgba(255, 190, 133, 0.95))
    drop-shadow(0 0 9px rgba(255, 121, 45, 0.8));
  animation: river-highlight-pulse 1.8s ease-in-out infinite;
}

.river-boundary-layer {
  pointer-events: none;
}

.river-boundary-layer path {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  filter:
    drop-shadow(0 0 1.5px rgba(255, 255, 255, 0.95))
    drop-shadow(0 1px 1px rgba(24, 50, 56, 0.28));
}

.management-boundary-layer path {
  stroke: #f3b544;
  stroke-width: 1.8;
  stroke-dasharray: 9 5;
}

.waterfront-boundary-layer path {
  stroke: #36d0ad;
  stroke-width: 1.7;
  stroke-dasharray: 3 4;
}

.river-boundary-layer .boundary-label {
  fill: #745009;
  font-family: "Microsoft YaHei", sans-serif;
  font-size: 10px;
  font-weight: 700;
  paint-order: stroke;
  stroke: rgba(255, 255, 255, 0.96);
  stroke-width: 4px;
  stroke-linejoin: round;
}

.waterfront-boundary-layer .boundary-label {
  fill: #116f5e;
}

.notice-board-layer {
  pointer-events: none;
}

.notice-board-marker {
  pointer-events: auto;
  cursor: pointer;
  outline: none;
}

.notice-board-marker-visual {
  transform-box: fill-box;
  transform-origin: center bottom;
  transition: transform 180ms ease, filter 180ms ease;
}

.notice-board-pin {
  fill: #e99c2d;
  stroke: #ffffff;
  stroke-width: 2.4;
  filter:
    drop-shadow(0 2px 2px rgba(40, 52, 36, 0.34))
    drop-shadow(0 0 2px rgba(255, 255, 255, 0.9));
}

.notice-board-sign {
  fill: #ffffff;
  stroke: #087989;
  stroke-width: 1.2;
}

.notice-board-pole {
  stroke: #087989;
  stroke-width: 1.4;
  stroke-linecap: round;
}

.notice-board-marker:hover .notice-board-marker-visual,
.notice-board-marker:focus-visible .notice-board-marker-visual,
.notice-board-marker.selected .notice-board-marker-visual {
  filter: drop-shadow(0 0 5px rgba(255, 196, 73, 0.95));
  transform: translateY(-3px) scale(1.12);
}

.notice-board-marker.selected .notice-board-pin {
  fill: #df6627;
  animation: notice-board-pulse 1.8s ease-in-out infinite;
}

@keyframes notice-board-pulse {
  0%,
  100% {
    stroke-width: 2.4;
  }

  50% {
    stroke-width: 4;
  }
}

.selected-river-marker {
  pointer-events: none;
}

.selected-river-marker .marker-halo {
  fill: rgba(255, 202, 85, 0.12);
  stroke: #ffca55;
  stroke-width: 1.5;
  animation: river-marker-pulse 1.8s ease-out infinite;
}

.selected-river-marker .marker-core {
  fill: #ffca55;
  stroke: #fff;
  stroke-width: 3;
  filter: drop-shadow(0 2px 3px rgba(112, 68, 0, 0.35));
}

@keyframes river-highlight-pulse {
  0%,
  100% {
    filter:
      drop-shadow(0 0 3px rgba(255, 226, 131, 0.88))
      drop-shadow(0 0 7px rgba(255, 181, 41, 0.58));
  }

  50% {
    filter:
      drop-shadow(0 0 5px rgba(255, 238, 180, 1))
      drop-shadow(0 0 12px rgba(255, 181, 41, 0.9));
  }
}

@keyframes river-marker-pulse {
  0% {
    opacity: 0.85;
    transform: scale(0.65);
  }

  80%,
  100% {
    opacity: 0;
    transform: scale(1.35);
  }
}

.map-feature {
  cursor: pointer;
  outline: none;
}

.map-feature circle {
  fill: #00677d;
  stroke: #fff;
  stroke-width: 3;
}

.map-feature text {
  fill: #17282f;
  font-family: "Microsoft YaHei", sans-serif;
  font-size: 12px;
  font-weight: 600;
  paint-order: stroke;
  stroke: #fff;
  stroke-width: 3px;
  stroke-linejoin: round;
}

.map-feature .lake-management-boundary {
  fill: none;
  stroke: #f3b544;
  stroke-width: 1.8;
  stroke-dasharray: 8 5;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
  filter:
    drop-shadow(0 0 1.5px rgba(255, 255, 255, 0.95))
    drop-shadow(0 1px 1px rgba(24, 50, 56, 0.28));
}

.map-feature .lake-area-shape {
  fill: rgba(35, 153, 182, 0.58);
  stroke: rgba(12, 105, 132, 0.8);
  stroke-width: 1.2;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
  filter:
    drop-shadow(0 0 3px rgba(255, 255, 255, 0.35))
    drop-shadow(0 2px 2px rgba(13, 58, 68, 0.24));
  transition:
    fill 180ms ease,
    stroke 180ms ease,
    filter 180ms ease;
}

.map-feature .lake-waterfront-boundary {
  fill: none;
  stroke: #36d0ad;
  stroke-width: 1.6;
  stroke-dasharray: 3 4;
  stroke-linejoin: round;
  pointer-events: none;
  vector-effect: non-scaling-stroke;
  filter:
    drop-shadow(0 0 1.5px rgba(255, 255, 255, 0.95))
    drop-shadow(0 1px 1px rgba(24, 50, 56, 0.28));
}

.map-feature.feature-lake-area text {
  fill: #073f52;
  font-size: 11px;
  font-weight: 700;
}

.map-feature.feature-lake-area:hover .lake-area-shape,
.map-feature.feature-lake-area:focus-visible .lake-area-shape,
.map-feature.feature-lake-area.is-water-selected .lake-area-shape {
  fill: rgba(46, 174, 201, 0.72);
  stroke: #0a718d;
  filter:
    drop-shadow(0 0 4px rgba(255, 255, 255, 0.6))
    drop-shadow(0 3px 4px rgba(13, 58, 68, 0.28));
}

.map-feature .label-box {
  fill: rgba(255, 255, 255, 0.95);
  stroke: #9cb5be;
  stroke-width: 1;
}

.map-feature.feature-area > rect:first-child {
  fill: rgba(255, 255, 255, 0.38);
  stroke: #3b8797;
  stroke-width: 1.5;
  stroke-dasharray: 4 3;
}

.map-feature.category-涉河建设项目 > rect:first-child {
  fill: #00677d;
  stroke: #fff;
}

.map-feature.category-涉河建设项目 text {
  fill: #9a6410;
}

.map-feature.category-遥感监测 > rect:first-child {
  fill: rgba(70, 118, 160, 0.45);
  stroke: #2b5b84;
}

.map-feature.category-遥感监测 text {
  fill: #2b5b84;
}

.map-feature.feature-issue circle {
  fill: #ba1a1a;
}

.map-feature.feature-issue text {
  fill: #ba1a1a;
  paint-order: stroke;
  stroke: rgba(255, 255, 255, 0.96);
  stroke-width: 3px;
}

.map-feature.feature-mining-area text {
  font-size: 12px;
  font-weight: 700;
  paint-order: normal;
  stroke: none;
}

.map-feature.feature-mining-area .mining-zone {
  stroke-width: 1.8;
  stroke-dasharray: 5 4;
}

.map-feature.feature-mining-area.type-可采区 .mining-zone {
  fill: rgba(32, 167, 101, 0.17);
  stroke: #20a765;
}

.map-feature.feature-mining-area.type-可采区 text {
  fill: #15824e;
}

.map-feature.feature-mining-area.type-禁采区 .mining-zone {
  fill: rgba(210, 52, 52, 0.17);
  stroke: #d23434;
}

.map-feature.feature-mining-area.type-禁采区 text {
  fill: #c52c2c;
}

.map-feature.feature-mining-area.type-保留区 .mining-zone {
  fill: rgba(224, 137, 31, 0.18);
  stroke: #df861d;
}

.map-feature.feature-mining-area.type-保留区 text {
  fill: #c66f10;
}

.map-feature:hover circle {
  r: 9px;
}

.map-feature:focus-visible .label-box {
  stroke: #00677d;
  stroke-width: 2;
}

.coordinate-marks rect {
  fill: rgba(255, 255, 255, 0.86);
}

.coordinate-marks text {
  fill: #516169;
  font-family: "Cascadia Mono", monospace;
  font-size: 10px;
}

.floating-panel {
  border: 1px solid var(--water-line);
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 8px 22px rgba(22, 58, 68, 0.1);
  backdrop-filter: blur(8px);
}

.river-directory-stack {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 10;
  display: flex;
  width: 326px;
  max-height: calc(100% - 40px);
  flex-direction: column;
  gap: 10px;
}

.river-directory-stack.is-detail {
  width: 390px;
}

.river-panel {
  position: relative;
  top: auto;
  left: auto;
  z-index: auto;
  display: flex;
  width: 100%;
  min-height: 0;
  flex: 0 1 auto;
  flex-direction: column;
  padding: 16px;
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: #aac9d0 transparent;
}

.river-panel.detail-mode {
  width: 100%;
  max-height: none;
  flex: 1 1 auto;
  padding: 0;
  overflow: hidden;
}

.panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
}

.panel-heading > div {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.panel-heading h2 {
  margin: 0;
  color: #17282f;
  font-size: 13px;
  font-weight: 650;
}

.heading-icon {
  color: var(--water-primary);
  font-family: Georgia, serif;
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
}

.heading-svg {
  flex: 0 0 18px;
  color: var(--water-primary);
  font-size: 18px;
}

.count-label {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
  white-space: nowrap;
}

.directory-type-switch {
  display: grid;
  height: 33px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 3px;
  margin-bottom: 8px;
  padding: 3px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  background: #edf7fa;
}

.directory-type-switch button {
  min-width: 0;
  padding: 0 8px;
  border: 0;
  border-radius: 3px;
  color: #62757c;
  background: transparent;
  font: inherit;
  font-size: 10px;
  cursor: pointer;
}

.directory-type-switch button:hover {
  color: var(--water-primary);
}

.directory-type-switch button.active {
  color: var(--water-primary);
  background: #fff;
  box-shadow: 0 1px 4px rgba(10, 84, 104, 0.12);
  font-weight: 650;
}

.river-filters {
  display: grid;
  grid-template-columns: minmax(116px, 0.85fr) minmax(0, 1.25fr);
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
}

.overview-division-select {
  min-width: 0;
}

.river-filters :deep(.division-tree-trigger) {
  height: 33px;
  gap: 5px;
  padding: 0 8px;
  font-size: 10px;
}

.river-filters :deep(.division-tree-trigger > svg:first-child) {
  flex-basis: 15px;
  font-size: 15px;
}

.search-box {
  height: 33px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  background: #f1f8fd;
}

.search-box:focus-within {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.search-box {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  padding: 0 8px;
  color: #697a81;
}

.search-box svg {
  flex: 0 0 15px;
  font-size: 15px;
}

.search-box input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: none;
  color: #26373e;
  background: transparent;
  font-size: 10px;
}

.search-box input::placeholder {
  color: #7d8d94;
}

.river-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.river-card {
  position: relative;
  display: flex;
  align-items: stretch;
  gap: 9px;
  min-width: 0;
  padding: 8px 29px 8px 8px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: var(--water-ink);
  background: #fff;
  text-align: left;
  transition: border-color 160ms ease, background-color 160ms ease, box-shadow 160ms ease;
}

.river-card:hover,
.river-card.selected {
  border-color: var(--water-primary);
  background: linear-gradient(90deg, #eef8fb, #f7fcfe);
}

.river-card.selected {
  box-shadow: 0 4px 12px rgba(0, 103, 125, 0.08);
}

.river-card img {
  width: 69px;
  min-height: 51px;
  border: 1px solid var(--water-line-soft);
  border-radius: 3px;
  object-fit: cover;
}

.river-card-copy {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  min-width: 0;
}

.river-card-copy strong {
  overflow: hidden;
  font-size: 12px;
  font-weight: 650;
  line-height: 18px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-card-copy span {
  overflow: hidden;
  color: #5c6b72;
  font-size: 10px;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-card-code {
  font-family: "Cascadia Mono", "Consolas", monospace;
  letter-spacing: 0;
}

.river-card-arrow {
  position: absolute;
  top: 50%;
  right: 9px;
  color: var(--water-primary);
  font-size: 14px;
  opacity: 0.56;
  transform: translateY(-50%);
}

.river-card:hover .river-card-arrow,
.river-card.selected .river-card-arrow {
  opacity: 1;
}

.river-detail {
  display: flex;
  flex-direction: column;
  min-height: 0;
  max-height: calc(100vh - 110px);
}

.river-detail-head {
  display: grid;
  grid-template-columns: 30px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  padding: 13px 14px 12px;
  border-bottom: 1px solid var(--water-line);
  background:
    linear-gradient(110deg, rgba(245, 252, 253, 0.98), rgba(225, 244, 248, 0.98)),
    #f4fafb;
}

.river-detail-back {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 1px solid #b9d7dd;
  border-radius: 4px;
  color: var(--water-primary);
  background: rgba(255, 255, 255, 0.82);
  font-size: 16px;
}

.river-detail-back:hover {
  border-color: var(--water-primary);
  background: #fff;
}

.river-detail-head > div {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.river-detail-head span {
  color: #668087;
  font-size: 9px;
  letter-spacing: 0.08em;
}

.river-detail-head h2 {
  overflow: hidden;
  margin: 0;
  color: #18333b;
  font-size: 16px;
  font-weight: 700;
  line-height: 22px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-detail-head > em {
  padding: 3px 7px;
  border: 1px solid rgba(0, 103, 125, 0.18);
  border-radius: 999px;
  color: var(--water-primary);
  background: rgba(255, 255, 255, 0.72);
  font-size: 9px;
  font-style: normal;
  white-space: nowrap;
}

.river-detail-scroll {
  min-height: 0;
  padding: 13px 14px 12px;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: #aac9d0 transparent;
}

.river-detail-hero {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border: 1px solid var(--water-line-soft);
  border-radius: 4px;
  background: linear-gradient(110deg, #f7fbfc, #eff8fa);
}

.river-detail-hero img {
  width: 76px;
  height: 54px;
  border-radius: 3px;
  object-fit: cover;
}

.river-detail-hero > div {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.river-detail-hero strong {
  overflow: hidden;
  color: #203940;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-detail-hero span {
  color: #65777d;
  font-size: 10px;
  line-height: 16px;
}

.river-detail-code {
  overflow: hidden;
  font-family: "Cascadia Mono", "Consolas", monospace;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-detail-more {
  display: inline-flex;
  flex: 0 0 auto;
  height: 28px;
  align-items: center;
  gap: 2px;
  padding: 0 7px;
  border: 1px solid #b9d7dd;
  border-radius: 4px;
  color: var(--water-primary);
  background: rgba(255, 255, 255, 0.86);
  font-size: 9px;
  font-weight: 650;
  white-space: nowrap;
}

.river-detail-more:hover {
  border-color: var(--water-primary);
  background: #fff;
}

.river-detail-more svg {
  font-size: 12px;
}

.river-detail-facts {
  margin: 10px 0 0;
}

.river-detail-facts > div {
  display: grid;
  grid-template-columns: 84px minmax(0, 1fr);
  gap: 10px;
  padding: 8px 1px;
  border-bottom: 1px dashed #d7e3e7;
}

.river-detail-facts dt {
  color: #698087;
  font-size: 10px;
}

.river-detail-facts dd {
  margin: 0;
  color: #253c43;
  font-size: 10px;
  font-weight: 600;
  line-height: 16px;
}

.river-detail-facts > div.wide {
  align-items: start;
}

.river-detail-facts > div.wide dd {
  font-weight: 500;
  line-height: 17px;
}

.river-section-list {
  margin-top: 13px;
}

.river-detail-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 7px;
}

.river-detail-section-title h3 {
  margin: 0;
  color: #203940;
  font-size: 11px;
  font-weight: 700;
}

.river-detail-section-title span {
  color: var(--water-primary);
  font-size: 9px;
}

.river-section-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: stretch;
  gap: 7px;
  width: 100%;
  margin-bottom: 5px;
  padding: 6px;
  border: 1px solid var(--water-line-soft);
  border-radius: 4px;
  color: inherit;
  background: #fbfdfe;
  text-align: left;
  transition: border-color 160ms ease, background 160ms ease, box-shadow 160ms ease;
}

.river-section-item:hover {
  border-color: rgba(0, 103, 125, 0.28);
  background: #f4fafb;
}

.river-section-item.selected {
  border-color: rgba(232, 121, 45, 0.36);
  background: linear-gradient(90deg, rgba(255, 244, 233, 0.96), rgba(255, 252, 247, 0.98));
  box-shadow: 0 3px 9px rgba(180, 92, 31, 0.08);
}

.river-section-main {
  display: grid;
  grid-template-columns: 58px minmax(0, 1fr);
  min-width: 0;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  color: inherit;
  background: transparent;
  text-align: left;
}

.river-section-main > img {
  width: 58px;
  height: 46px;
  border-radius: 3px;
  object-fit: cover;
}

.section-dot {
  flex: 0 0 6px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #a3b9bf;
}

.river-section-item.selected .section-dot {
  background: #e7792d;
  box-shadow: 0 0 0 3px rgba(231, 121, 45, 0.12);
}

.river-section-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.river-section-title {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 5px;
}

.river-section-item strong {
  overflow: hidden;
  color: #2c434a;
  font-size: 10px;
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-section-item small {
  overflow: hidden;
  color: #75858b;
  font-size: 8px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-section-actions {
  display: flex;
  min-width: 49px;
  align-items: flex-end;
  justify-content: space-between;
  flex-direction: column;
  gap: 5px;
}

.river-section-item em {
  color: var(--water-primary);
  font-size: 9px;
  font-style: normal;
  white-space: nowrap;
}

.river-section-detail {
  display: inline-flex;
  height: 25px;
  align-items: center;
  justify-content: center;
  gap: 1px;
  padding: 0 6px;
  border: 1px solid rgba(0, 103, 125, 0.25);
  border-radius: 4px;
  color: var(--water-primary);
  background: rgba(255, 255, 255, 0.82);
  font-size: 8px;
  font-weight: 600;
  white-space: nowrap;
}

.river-section-detail:hover {
  border-color: var(--water-primary);
  background: #fff;
}

.river-section-detail svg {
  font-size: 11px;
}

.river-section-pagination {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 7px;
  padding-top: 4px;
}

.river-section-pagination button {
  display: grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border: 1px solid var(--water-line);
  border-radius: 3px;
  color: #5e747b;
  background: #fff;
  font-size: 12px;
}

.river-section-pagination button:hover:not(:disabled) {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.river-section-pagination button:disabled {
  color: #a8b6bb;
  background: #f2f6f7;
}

.river-section-pagination span {
  color: #6f8188;
  font-size: 8px;
  white-space: nowrap;
}

.river-detail-copy {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: 11px;
}

.river-detail-copy > div {
  padding: 8px 9px;
  border-left: 2px solid rgba(0, 103, 125, 0.55);
  border-radius: 0 4px 4px 0;
  background: #f7fbfc;
}

.river-detail-copy strong {
  color: #2a4249;
  font-size: 10px;
}

.river-detail-copy p {
  margin: 4px 0 0;
  color: #66787f;
  font-size: 9px;
  line-height: 17px;
}

.river-detail-source {
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px solid var(--water-line-soft);
  color: #839096;
  font-size: 8px;
  text-align: right;
}

.reservoir-monitor-section {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--water-line-soft);
}

.reservoir-monitor-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
}

.reservoir-monitor-grid > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
  padding: 8px;
  border: 1px solid #d2e6ea;
  border-radius: 4px;
  background: #f2fafb;
}

.reservoir-monitor-grid span {
  color: #72868c;
  font-size: 9px;
}

.reservoir-monitor-grid strong {
  overflow: hidden;
  color: #176f82;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.reservoir-detail-links {
  margin-top: 10px;
}

.river-archive-overlay {
  position: absolute;
  inset: 12px;
  z-index: 68;
  display: grid;
  padding: 10px;
  place-items: center;
  background: rgba(11, 41, 50, 0.3);
  backdrop-filter: blur(2px);
}

.river-archive-modal {
  width: min(1180px, 100%);
  height: auto;
  max-height: min(900px, 100%);
  overflow: hidden;
  border: 1px solid #b8d2d9;
  border-radius: 5px;
  background: #f4f8f9;
  box-shadow: 0 24px 70px rgba(7, 33, 42, 0.3);
}

.reservoir-detail-modal {
  display: grid;
  width: min(760px, 100%);
  max-height: min(720px, 100%);
  grid-template-rows: auto minmax(0, 1fr);
  overflow: hidden;
  border: 1px solid #b8d2d9;
  border-radius: 5px;
  background: #f4f8f9;
  box-shadow: 0 24px 70px rgba(7, 33, 42, 0.3);
}

.reservoir-detail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 15px 18px;
  border-bottom: 1px solid #d1e2e6;
  background: linear-gradient(108deg, #f8fcfd, #e7f5f8 58%, #f3fafb);
}

.reservoir-detail-head small {
  display: block;
  margin-bottom: 2px;
  color: #6f868d;
  font-size: 9px;
}

.reservoir-detail-head h2 {
  margin: 0;
  color: #173840;
  font-size: 17px;
}

.reservoir-detail-head button {
  display: grid;
  width: 30px;
  height: 30px;
  flex: 0 0 30px;
  place-items: center;
  border: 1px solid #bcd3d8;
  border-radius: 4px;
  color: #49636a;
  background: #fff;
}

.reservoir-detail-body {
  display: grid;
  gap: 10px;
  padding: 14px;
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: #aac9d0 transparent;
}

.reservoir-detail-body > section {
  padding: 12px 14px;
  border: 1px solid #d6e5e8;
  border-radius: 5px;
  background: #fff;
}

.reservoir-detail-body h3 {
  margin: 0 0 9px;
  padding-left: 8px;
  border-left: 3px solid var(--water-primary);
  color: #29464e;
  font-size: 11px;
}

.reservoir-detail-body dl {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 22px;
  margin: 0;
}

.reservoir-detail-body dl > div {
  display: grid;
  grid-template-columns: 88px minmax(0, 1fr);
  gap: 10px;
  padding: 8px 0;
  border-top: 1px dashed #dce7e9;
}

.reservoir-detail-body dl > div:nth-child(-n + 2) {
  border-top: 0;
}

.reservoir-detail-body dl > div.wide {
  grid-column: 1 / -1;
}

.reservoir-detail-body dt {
  color: #7a8c92;
  font-size: 10px;
}

.reservoir-detail-body dd {
  margin: 0;
  color: #304a52;
  font-size: 10px;
  line-height: 17px;
  overflow-wrap: anywhere;
}

.river-record-overlay {
  position: absolute;
  inset: 12px;
  z-index: 70;
  display: grid;
  padding: 10px;
  place-items: center;
  background: rgba(11, 41, 50, 0.3);
  backdrop-filter: blur(2px);
}

.river-record-modal {
  display: grid;
  grid-template-rows: auto auto minmax(0, 1fr);
  width: min(1040px, 100%);
  height: 100%;
  max-height: 860px;
  overflow: hidden;
  border: 1px solid #b8d2d9;
  border-radius: 5px;
  background: #f7fafb;
  box-shadow: 0 24px 70px rgba(7, 33, 42, 0.3);
}

.river-record-modal.is-single-section {
  grid-template-rows: auto minmax(0, 1fr);
  height: auto;
  max-height: min(760px, 100%);
}

@media (max-width: 720px) {
  .river-archive-overlay {
    inset: 6px;
    padding: 0;
  }

  .river-archive-modal {
    width: 100%;
    height: 100%;
    border-radius: 0;
  }

  .reservoir-detail-modal {
    width: 100%;
    max-height: 100%;
    border-radius: 0;
  }

  .reservoir-detail-body dl {
    grid-template-columns: 1fr;
  }

  .reservoir-detail-body dl > div:nth-child(2) {
    border-top: 1px dashed #dce7e9;
  }
}

.river-record-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 15px 18px;
  border-bottom: 1px solid rgba(0, 103, 125, 0.08);
  background:
    linear-gradient(108deg, #f8fcfd, #e7f5f8 58%, #f3fafb),
    #f5fafb;
}

.river-record-head > div {
  display: flex;
  align-items: center;
  min-width: 0;
}

.river-record-head h2 {
  margin: 0;
  color: #17343d;
  font-size: 20px;
  font-weight: 750;
  line-height: 27px;
}

.river-record-close {
  display: grid;
  flex: 0 0 30px;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 1px solid #b9d3d9;
  border-radius: 4px;
  color: #4a626a;
  background: rgba(255, 255, 255, 0.82);
  font-size: 20px;
  line-height: 1;
}

.river-record-close:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #fff;
}

.river-record-tabs {
  display: flex;
  align-items: center;
  gap: 3px;
  min-width: 0;
  padding: 7px 10px;
  overflow-x: auto;
  border-bottom: 1px solid rgba(0, 103, 125, 0.08);
  background: linear-gradient(180deg, #f8fbfc, #eef6f8);
  scrollbar-width: thin;
}

.river-record-tabs button {
  position: relative;
  flex: 0 0 auto;
  min-width: 92px;
  height: 36px;
  padding: 0 15px;
  border: 0;
  border-radius: 4px;
  color: #53676e;
  background: transparent;
  font-size: 14px;
  transition: color 160ms ease, background-color 160ms ease, box-shadow 160ms ease;
}

.river-record-tabs button:hover {
  color: var(--water-primary);
  background: rgba(255, 255, 255, 0.72);
}

.river-record-tabs button.active {
  color: var(--water-primary);
  background: #fff;
  font-weight: 700;
  box-shadow: 0 2px 7px rgba(15, 74, 88, 0.09);
}

.river-record-tabs button.active::after {
  position: absolute;
  bottom: 3px;
  left: 50%;
  height: 2px;
  width: 18px;
  content: "";
  transform: translateX(-50%);
  border-radius: 2px;
  background: var(--water-primary);
}

.river-record-scroll {
  min-height: 0;
  padding: 14px 16px 22px;
  overflow-y: auto;
  scroll-behavior: smooth;
  scrollbar-width: thin;
  scrollbar-color: #aac9d0 transparent;
}

.river-record-section {
  margin-bottom: 18px;
  padding: 0 16px 15px;
  border: 0;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 2px 10px rgba(15, 63, 75, 0.045);
  scroll-margin-top: 10px;
}

.river-record-section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  margin: 0 0 12px;
  padding: 0 2px;
  border-bottom: 0;
  background: transparent;
}

.river-record-section-title > span,
.river-record-section-title > div > span {
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: var(--water-primary);
}

.river-record-section-title h3 {
  margin: 0;
  color: #243d44;
  font-size: 14px;
  font-weight: 700;
}

.river-record-section-title.lake-hydrology-title {
  margin-top: 22px;
}

.river-record-section-title.with-tools {
  justify-content: space-between;
  gap: 14px;
}

.river-record-section-title.with-tools > div {
  display: flex;
  align-items: center;
  gap: 8px;
}

.river-record-filters {
  display: flex;
  align-items: center;
  gap: 7px;
}

.river-record-filters select,
.river-record-filters label {
  height: 27px;
  border: 1px solid var(--water-line);
  border-radius: 3px;
  background: #fff;
}

.river-record-filters select {
  width: 132px;
  padding: 0 7px;
  color: #44575e;
  font-size: 14px;
}

.river-record-filters label {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 174px;
  padding: 0 7px;
  color: #708087;
}

.river-record-filters label svg {
  flex: 0 0 13px;
  font-size: 13px;
}

.river-record-filters input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 14px;
}

.record-filter-query,
.record-filter-reset {
  height: 27px;
  padding: 0 9px;
  border: 1px solid var(--water-line);
  border-radius: 3px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.record-filter-query {
  border-color: var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.record-filter-query:hover {
  border-color: var(--water-primary-hover);
  background: var(--water-primary-hover);
}

.record-filter-reset {
  color: #5f737a;
  background: #fff;
}

.record-filter-reset:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.river-record-basic-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  margin: 0;
  border: 0;
}

.river-record-basic-grid > div {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  min-height: 34px;
  border: 0;
  border-bottom: 1px dashed #d5e1e5;
}

.river-record-basic-grid.lake-profile-grid > div {
  grid-template-columns: 108px minmax(0, 1fr);
}

.lake-profile-grid dt {
  white-space: nowrap;
}

.river-record-basic-grid > div.wide {
  grid-column: 1 / -1;
}

.river-record-basic-grid dt,
.river-record-basic-grid dd {
  display: flex;
  align-items: center;
  margin: 0;
  padding: 7px 9px;
  font-size: 14px;
  line-height: 21px;
}

.river-record-basic-grid dt {
  justify-content: flex-end;
  color: #74858b;
  background: transparent;
}

.river-record-basic-grid dd {
  color: #2b4249;
  border-left: 0;
}

.river-record-table-wrap {
  overflow-x: auto;
}

.river-record-table {
  width: 100%;
  min-width: 720px;
  border-collapse: collapse;
  table-layout: fixed;
  color: #3c5057;
  font-size: 14px;
}

.river-record-table th,
.river-record-table td {
  padding: 8px 9px;
  border: 1px solid #dce7ea;
  line-height: 21px;
  text-align: center;
  vertical-align: middle;
  word-break: break-word;
}

.river-record-table th {
  color: #50636a;
  background: #f3f8fa;
  font-weight: 650;
}

.river-record-table tbody tr:nth-child(even) {
  background: #fbfdfe;
}

.river-record-table .link-text {
  color: var(--water-primary);
  font-weight: 650;
}

.river-chief-table {
  min-width: 820px;
}

.river-chief-table th:nth-child(1) {
  width: 104px;
}

.river-chief-table th:nth-child(2) {
  width: 230px;
}

.river-chief-table th:nth-child(3) {
  width: 120px;
}

.river-chief-table th:nth-child(4) {
  width: 130px;
}

.river-chief-table th:nth-child(5) {
  width: auto;
}

.river-chief-row > td:first-child {
  box-shadow: inset 3px 0 #c7d8dd;
}

.river-chief-row.level-corps > td:first-child {
  box-shadow: inset 3px 0 #087f91;
}

.river-chief-row.level-division > td:first-child {
  box-shadow: inset 3px 0 #397bb0;
}

.river-chief-row.level-regiment > td:first-child {
  box-shadow: inset 3px 0 #c38a25;
}

.river-chief-row.level-company > td:first-child {
  box-shadow: inset 3px 0 #3c9165;
}

.river-chief-level-badge {
  display: inline-flex;
  min-width: 58px;
  height: 24px;
  align-items: center;
  justify-content: center;
  border: 1px solid transparent;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 650;
}

.river-chief-level-badge.level-corps {
  border-color: #acd4dc;
  color: #086477;
  background: #eaf6f8;
}

.river-chief-level-badge.level-division {
  border-color: #b9d2e8;
  color: #2f6e9f;
  background: #edf5fc;
}

.river-chief-level-badge.level-regiment {
  border-color: #ead5ad;
  color: #8b6018;
  background: #fff7e8;
}

.river-chief-level-badge.level-company {
  border-color: #bdddc9;
  color: #28724d;
  background: #eef8f2;
}

.river-chief-region {
  display: inline-flex;
  align-items: center;
  color: #455c64;
  text-align: left;
}

.river-chief-region i {
  margin-right: 5px;
  color: #94a6ac;
  font-style: normal;
}

.river-chief-name-button {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 3px;
  border: 0;
  border-radius: 3px;
  color: var(--water-primary);
  background: transparent;
  font: inherit;
  font-weight: 650;
  cursor: pointer;
}

.river-chief-name-button:hover {
  color: var(--water-primary-hover);
  background: rgba(0, 103, 125, 0.07);
}

.river-chief-name-button:focus-visible {
  outline: 2px solid rgba(0, 103, 125, 0.35);
  outline-offset: 1px;
}

.river-chief-name-button svg {
  font-size: 14px;
  transition: transform 160ms ease;
}

.river-chief-name-button svg.expanded {
  transform: rotate(90deg);
}

.river-chief-leaf-name {
  color: #2f4850;
  font-weight: 600;
}

.river-record-table .mono {
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 14px;
}

.river-record-table .empty-cell {
  height: 54px;
  color: #7f8d92;
  font-size: 14px;
}

.record-chip {
  display: inline-flex;
  align-items: center;
  min-height: 19px;
  padding: 1px 7px;
  border-radius: 999px;
  color: var(--water-primary);
  background: #eaf6f8;
  white-space: nowrap;
}

.record-chip.danger {
  color: #ad2424;
  background: #fff0ef;
}

.river-manager-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 9px;
}

.river-manager-grid > div {
  border: 0;
  border-radius: 0;
  background: transparent;
}

.river-manager-grid h4 {
  margin: 0;
  padding: 8px 9px;
  border-bottom: 1px dashed #d5e1e5;
  color: #3d555c;
  background: transparent;
  font-size: 14px;
  text-align: center;
}

.river-manager-grid dl {
  margin: 0;
}

.river-manager-grid dl > div {
  display: grid;
  grid-template-columns: 58px minmax(0, 1fr);
  min-height: 31px;
  border-bottom: 1px dashed #d5e1e5;
}

.river-manager-grid dl > div:last-child {
  border-bottom: 0;
}

.river-manager-grid dt,
.river-manager-grid dd {
  display: flex;
  align-items: center;
  margin: 0;
  padding: 6px 7px;
  font-size: 14px;
  line-height: 21px;
}

.river-manager-grid dt {
  color: #73858b;
  background: transparent;
}

.river-manager-grid dd {
  border-left: 0;
  color: #344950;
}

.empty-state {
  display: grid;
  min-height: 174px;
  place-items: center;
  border: 1px dashed var(--water-line);
  color: #7c8b92;
  background: #f8fbfd;
  font-size: 11px;
}

.pagination-row {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  padding-top: 9px;
  border-top: 1px solid var(--water-line);
}

.pagination-row button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  height: 28px;
  padding: 0 7px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: #26373e;
  background: #f1f8fd;
  font-size: 10px;
}

.pagination-row button:last-child {
  justify-self: end;
}

.pagination-row button:hover:not(:disabled) {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.pagination-row button:disabled {
  color: #9ba8ad;
  background: #f5f7f8;
}

.pagination-row > span {
  color: #5f7077;
  font-family: "Cascadia Mono", monospace;
  font-size: 10px;
}

.right-dock {
  position: absolute;
  top: 20px;
  right: 20px;
  z-index: 12;
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.layer-panel,
.basemap-panel,
.stats-panel {
  width: 280px;
  padding: 15px;
}

.layer-groups {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.layer-group {
  padding: 7px 8px 8px;
  border: 1px solid var(--water-line-soft);
  border-radius: 4px;
  background: rgba(250, 253, 255, 0.8);
}

.layer-group > strong {
  display: block;
  margin-bottom: 6px;
  color: #293a41;
  font-size: 10px;
  font-weight: 650;
}

.layer-options {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 12px;
  padding-top: 6px;
  border-top: 1px solid var(--water-line-soft);
}

.layer-options label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #35464d;
  font-size: 10px;
  cursor: pointer;
}

.layer-options input {
  width: 13px;
  height: 13px;
  margin: 0;
  accent-color: var(--water-primary);
}

.layer-summary,
.panel-note {
  margin: 9px 0 0;
  padding-top: 8px;
  border-top: 1px solid var(--water-line-soft);
  color: #77858c;
  font-size: 9px;
  line-height: 16px;
}

.map-legend-panel {
  position: absolute;
  right: 72px;
  bottom: 20px;
  z-index: 10;
  width: 250px;
  max-height: 224px;
  padding: 10px 12px;
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: #a9c7ce transparent;
}

.map-legend-panel > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 7px;
  border-bottom: 1px solid var(--water-line-soft);
}

.map-legend-panel > header strong {
  color: #213a42;
  font-size: 11px;
}

.map-legend-panel > header span {
  color: #72848a;
  font-size: 9px;
}

.map-legend-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px 10px;
  padding-top: 8px;
}

.map-legend-grid > div {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 6px;
  color: #43575e;
  font-size: 9px;
}

.map-legend-grid > div > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.legend-symbol {
  display: inline-block;
  width: 13px;
  height: 13px;
  flex: 0 0 13px;
  border-radius: 50%;
  background: #2b9bb1;
}

.legend-symbol.is-河流 {
  height: 0;
  border: 0;
  border-top: 3px solid #188da6;
  border-radius: 0;
  background: transparent;
}

.legend-symbol.is-湖泊 {
  background: #3d9bd1;
}

.legend-symbol.is-水库 {
  border-radius: 3px 50% 50% 50%;
  background: #35a796;
}

.legend-symbol.is-project-pending {
  border: 2px dotted #e18b3c;
  background: #fff4e8;
}

.legend-symbol.is-project-building {
  border-radius: 2px;
  background: #e4ad2d;
}

.legend-symbol.is-project-complete {
  background: #3d9c69;
}

.legend-symbol.is-sand {
  background: #d89c35;
}

.legend-symbol.is-issue {
  border-radius: 2px;
  background: #d55045;
}

.legend-symbol.is-boundary {
  border-radius: 2px;
  background: #54a9c2;
}

.legend-symbol.is-notice {
  border: 2px solid #16758c;
  background: #eef9fb;
}

.legend-symbol.is-sensing {
  border-radius: 2px;
  background:
    linear-gradient(135deg, transparent 44%, #c05b44 45%, #c05b44 55%, transparent 56%),
    #f2d8a4;
}

.basemap-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 9px;
}

.basemap-options button {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 8px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: #43545b;
  background: #f8fbfd;
  font-size: 10px;
}

.basemap-options button.active {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #edf7fc;
}

.basemap-preview {
  width: 100%;
  height: 89px;
  border-radius: 3px;
  background-position: center;
  background-size: cover;
}

.satellite-mini {
  background-image: url("@/assets/xinjiang-satellite.png");
}

.traffic-mini {
  background-image:
    linear-gradient(35deg, transparent 48%, rgba(73, 111, 116, 0.24) 49%, rgba(73, 111, 116, 0.24) 51%, transparent 52%),
    linear-gradient(145deg, #eef5eb, #f6f2df);
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.stats-grid > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 9px;
  border: 1px solid var(--water-line-soft);
  border-radius: 4px;
}

.stats-grid span {
  color: #66777e;
  font-size: 9px;
}

.stats-grid strong {
  color: var(--water-primary);
  font-family: "Cascadia Mono", monospace;
  font-size: 17px;
}

.stats-grid small {
  color: #7c8b91;
  font-size: 8px;
}

.stat-progress,
.stat-row {
  margin-top: 9px;
  padding: 9px;
  border: 1px solid var(--water-line-soft);
  border-radius: 4px;
}

.stat-progress > div,
.stat-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  color: #415158;
  font-size: 10px;
}

.stat-progress b,
.stat-row b {
  color: var(--water-primary);
  font-family: "Cascadia Mono", monospace;
  font-size: 10px;
}

.progress-track {
  display: block;
  height: 6px;
  margin-top: 8px;
  overflow: hidden;
  border-radius: 9px;
  background: #e6f0f4;
}

.progress-track i {
  display: block;
  width: 86.4%;
  height: 100%;
  border-radius: inherit;
  background: var(--water-primary);
}

.right-toolbar {
  display: flex;
  flex-direction: column;
  width: 52px;
  overflow: hidden;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 8px 22px rgba(22, 58, 68, 0.1);
}

.right-toolbar button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 72px;
  padding: 6px 3px;
  border: 0;
  border-bottom: 1px solid var(--water-line);
  color: #34454c;
  background: #fff;
  font-size: 9px;
}

.right-toolbar button:last-child {
  border-bottom: 0;
}

.right-toolbar button svg {
  font-size: 19px;
}

.right-toolbar button span {
  width: 2em;
  line-height: 13px;
  text-align: center;
  word-break: break-all;
}

.right-toolbar button:hover {
  color: var(--water-primary);
  background: #f0f8fc;
}

.right-toolbar button.active {
  color: #fff;
  background: var(--water-primary);
}

.zoom-tools {
  position: absolute;
  right: 20px;
  bottom: 20px;
  z-index: 11;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 7px 18px rgba(22, 58, 68, 0.1);
}

.zoom-tools button {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  border: 0;
  border-bottom: 1px solid var(--water-line);
  color: #33464d;
  background: #fff;
  font-size: 20px;
}

.zoom-tools button:last-child {
  border-bottom: 0;
  color: var(--water-primary);
}

.zoom-tools button:hover {
  background: #edf7fc;
}

.focus-symbol {
  position: relative;
  width: 14px;
  height: 14px;
  border: 1.5px solid currentColor;
  border-radius: 50%;
}

.focus-symbol::before,
.focus-symbol::after {
  position: absolute;
  content: "";
  background: currentColor;
}

.focus-symbol::before {
  top: 5px;
  left: -4px;
  width: 20px;
  height: 1px;
}

.focus-symbol::after {
  top: -4px;
  left: 5px;
  width: 1px;
  height: 20px;
}

.feature-inspector {
  position: absolute;
  bottom: 20px;
  left: 50%;
  z-index: 14;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 22px;
  width: min(390px, calc(100% - 500px));
  padding: 10px 12px;
  border: 1px solid var(--water-primary);
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.97);
  box-shadow: 0 9px 24px rgba(15, 58, 70, 0.15);
  transform: translateX(-50%);
}

.feature-inspector > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.feature-inspector span {
  color: var(--water-primary);
  font-size: 9px;
}

.feature-inspector strong {
  font-size: 12px;
}

.feature-inspector small {
  overflow: hidden;
  color: #66767d;
  font-size: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.feature-inspector button {
  flex: 0 0 25px;
  width: 25px;
  height: 25px;
  border: 0;
  border-radius: 4px;
  color: #63747b;
  background: #eef5f8;
  font-size: 16px;
}

.chief-stats-overlay {
  position: absolute;
  inset: 12px;
  z-index: 76;
  display: grid;
  padding: 24px;
  place-items: center;
  background: rgba(11, 41, 50, 0.34);
  backdrop-filter: blur(3px);
}

.chief-stats-modal {
  display: grid;
  width: min(920px, 100%);
  max-height: 100%;
  grid-template-rows: auto minmax(0, 1fr);
  overflow: hidden;
  border: 1px solid #b8d2d9;
  border-radius: 6px;
  background: #f4f9fa;
  box-shadow: 0 24px 70px rgba(7, 33, 42, 0.3);
}

.chief-stats-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 14px 16px;
  border-bottom: 1px solid #d6e6e9;
  background: linear-gradient(105deg, #fbfdfd, #e9f5f7);
}

.chief-stats-head > div {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 10px;
}

.chief-stats-head-icon {
  display: grid;
  width: 32px;
  height: 32px;
  flex: 0 0 32px;
  place-items: center;
  border-radius: 5px;
  color: var(--water-primary);
  background: #dceff3;
}

.chief-stats-head-icon svg {
  width: 17px;
  height: 17px;
}

.chief-stats-head small {
  display: block;
  margin-bottom: 1px;
  color: #779097;
  font-size: 8px;
}

.chief-stats-head h2 {
  margin: 0;
  color: #193840;
  font-size: 17px;
  font-weight: 750;
  line-height: 23px;
}

.chief-stats-head > button {
  display: grid;
  width: 30px;
  height: 30px;
  flex: 0 0 30px;
  place-items: center;
  border: 1px solid #bdd4d9;
  border-radius: 4px;
  color: #4e666e;
  background: rgba(255, 255, 255, 0.82);
}

.chief-stats-head > button:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #fff;
}

.chief-stats-body {
  min-height: 0;
  padding: 14px 16px 16px;
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: #aac9d0 transparent;
}

.chief-stats-leadership {
  padding: 12px 14px;
  border: 1px solid #d5e5e8;
  border-radius: 5px;
  background: #fff;
}

.chief-stats-section-title {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 9px;
  color: #29464e;
  font-size: 11px;
}

.chief-stats-section-title > span {
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: var(--water-primary);
}

.chief-stats-leadership dl {
  display: grid;
  gap: 6px;
  margin: 0;
}

.chief-stats-leadership dl > div {
  display: grid;
  grid-template-columns: 106px minmax(0, 1fr);
  gap: 12px;
  font-size: 10px;
  line-height: 17px;
}

.chief-stats-leadership dt {
  margin: 0;
  color: #768a90;
}

.chief-stats-leadership dd {
  margin: 0;
  color: #304a52;
  font-weight: 550;
  overflow-wrap: anywhere;
}

.chief-stats-table-wrap {
  margin-top: 12px;
  overflow: auto;
  border: 1px solid #cfdee2;
  border-radius: 5px;
  background: #fff;
  scrollbar-width: thin;
  scrollbar-color: #aac9d0 transparent;
}

.chief-stats-table {
  width: 100%;
  min-width: 620px;
  border-collapse: collapse;
  color: #2f4850;
  font-size: 10px;
  text-align: center;
}

.chief-stats-table th,
.chief-stats-table td {
  height: 34px;
  padding: 6px 12px;
  border-bottom: 1px solid #e0eaec;
  border-left: 1px solid #e0eaec;
}

.chief-stats-table tr > :first-child {
  border-left: 0;
}

.chief-stats-table tbody tr:last-child > * {
  border-bottom: 0;
}

.chief-stats-table thead th {
  color: #315b65;
  background: #eaf4f6;
  font-weight: 650;
}

.chief-stats-table thead th:first-child,
.chief-stats-table tbody th {
  width: 150px;
  color: #536970;
  background: #f7fafb;
  font-weight: 550;
  text-align: left;
}

.chief-stats-table tbody tr:nth-child(-n + 5) td {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-weight: 650;
}

.chief-stats-table tbody tr.chief-stats-river > * {
  background: #eaf8f5;
}

.chief-stats-table tbody tr.chief-stats-river td {
  color: #0d766b;
}

.chief-stats-table tbody tr.chief-stats-lake > * {
  background: #edf4ff;
}

.chief-stats-table tbody tr.chief-stats-lake td {
  color: #2d66aa;
}

.chief-stats-table tbody tr.chief-stats-reservoir > * {
  background: #fff7e5;
}

.chief-stats-table tbody tr.chief-stats-reservoir td {
  color: #98620b;
}

.chief-stats-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}

.chief-stats-summary > div {
  display: flex;
  min-width: 0;
  align-items: baseline;
  gap: 4px;
  padding: 9px 10px;
  border: 1px solid #d9e7e9;
  border-radius: 4px;
  background: #fff;
}

.chief-stats-summary span {
  overflow: hidden;
  color: #72858b;
  font-size: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chief-stats-summary strong {
  margin-left: auto;
  color: #d06b2d;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 16px;
  line-height: 19px;
}

.chief-stats-summary em {
  color: #7d8e94;
  font-size: 8px;
  font-style: normal;
}

.patrol-stats-modal {
  width: min(1000px, 100%);
}

.patrol-stats-chart-card,
.patrol-problem-card {
  padding: 13px 14px;
  border: 1px solid #d5e5e8;
  border-radius: 5px;
  background: #fff;
}

.patrol-stats-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.patrol-stats-toolbar .chief-stats-section-title {
  margin-bottom: 0;
}

.patrol-period-tabs {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 3px;
  border: 1px solid #d5e4e7;
  border-radius: 4px;
  background: #eef6f8;
}

.patrol-period-tabs button {
  min-width: 54px;
  height: 27px;
  padding: 0 9px;
  border: 0;
  border-radius: 3px;
  color: #5e737a;
  background: transparent;
  font-size: 9px;
}

.patrol-period-tabs button:hover {
  color: var(--water-primary);
}

.patrol-period-tabs button.active {
  color: var(--water-primary);
  background: #fff;
  box-shadow: 0 1px 5px rgba(15, 73, 87, 0.12);
  font-weight: 650;
}

.patrol-chart-scroll {
  margin-top: 13px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: #aac9d0 transparent;
}

.patrol-chart {
  position: relative;
  min-width: 860px;
  height: 260px;
  padding: 8px 8px 0;
}

.patrol-chart-grid {
  position: absolute;
  inset: 8px 8px 43px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  pointer-events: none;
}

.patrol-chart-grid i {
  width: 100%;
  border-top: 1px solid #e0eaec;
}

.patrol-bars {
  position: relative;
  z-index: 1;
  display: grid;
  height: 100%;
  grid-template-columns: repeat(15, minmax(42px, 1fr));
  gap: 7px;
  align-items: end;
}

.patrol-bar-column {
  display: flex;
  min-width: 0;
  height: 100%;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
}

.patrol-bar-canvas {
  display: flex;
  width: 100%;
  height: 208px;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 3px;
}

.patrol-bar-canvas span {
  color: #2f6570;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  font-weight: 650;
}

.patrol-bar-canvas i {
  display: block;
  width: 24px;
  min-height: 3px;
  border-radius: 3px 3px 0 0;
  background: linear-gradient(180deg, #44b9ca, var(--water-primary));
  box-shadow: 0 3px 8px rgba(0, 103, 125, 0.14);
  transition: height 220ms ease;
}

.patrol-bar-column small {
  width: 52px;
  overflow: hidden;
  color: #667b82;
  font-size: 8px;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
  transform: rotate(-28deg);
  transform-origin: center;
}

.patrol-problem-card {
  margin-top: 12px;
}

.patrol-problem-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
  margin-top: 10px;
}

.patrol-problem-grid > div {
  display: flex;
  min-width: 0;
  align-items: baseline;
  gap: 8px;
  padding: 9px 10px;
  border: 1px solid #d9e7e9;
  border-radius: 4px;
  background: #f8fbfc;
}

.patrol-problem-grid span {
  color: #63787f;
  font-size: 9px;
}

.patrol-problem-grid strong {
  margin-left: auto;
  color: #d06b2d;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 15px;
  line-height: 18px;
}

.notice-board-overlay {
  position: absolute;
  inset: 12px;
  z-index: 45;
  display: grid;
  padding: 24px;
  place-items: center;
  background: rgba(10, 37, 45, 0.44);
  backdrop-filter: blur(3px);
}

.notice-board-modal {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  width: min(820px, 100%);
  max-height: 100%;
  overflow: hidden;
  border: 1px solid #b7d2d7;
  border-radius: 5px;
  background: #f7fbfb;
  box-shadow: 0 24px 70px rgba(7, 33, 42, 0.34);
}

.notice-board-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  padding: 14px 16px 13px;
  border-bottom: 1px solid #cfe0e3;
  background: linear-gradient(105deg, #f8fcfd, #e6f4f5);
}

.notice-board-head > div {
  min-width: 0;
}

.notice-board-head span {
  color: #0a7b89;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.notice-board-head h2 {
  margin: 3px 0 0;
  overflow-wrap: anywhere;
  color: #17343d;
  font-size: 17px;
  font-weight: 750;
  line-height: 24px;
}

.notice-board-head button {
  display: grid;
  flex: 0 0 30px;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 1px solid #b9d3d9;
  border-radius: 4px;
  color: #4a626a;
  background: rgba(255, 255, 255, 0.85);
  font-size: 20px;
  line-height: 1;
}

.notice-board-head button:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #fff;
}

.notice-board-photo {
  display: grid;
  min-height: 0;
  padding: 12px;
  overflow: hidden;
  place-items: center;
  background: #e9f1f1;
}

.notice-board-photo img {
  display: block;
  width: 100%;
  max-height: min(64vh, 560px);
  object-fit: contain;
  border-radius: 4px;
  box-shadow: 0 8px 22px rgba(24, 61, 69, 0.18);
}

.notice-board-meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 30px;
  padding: 2px 20px 8px;
  border-top: 1px solid #d6e4e7;
  background: #fff;
}

.notice-board-meta > div {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  align-items: start;
  min-width: 0;
  gap: 12px;
  padding: 10px 0;
  border-top: 1px dashed #d6e2e5;
}

.notice-board-meta > div:nth-child(-n + 2) {
  border-top: 0;
}

.notice-board-meta span {
  color: #7c8b90;
  font-size: 11px;
  font-weight: 400;
  line-height: 20px;
  white-space: nowrap;
}

.notice-board-meta strong {
  color: #304a52;
  font-size: 12px;
  font-weight: 500;
  line-height: 20px;
  overflow-wrap: anywhere;
}

@media (max-width: 1120px) {
  .river-directory-stack {
    width: 292px;
  }

  .river-directory-stack.is-detail {
    width: 356px;
  }

  .layer-panel,
  .basemap-panel,
  .stats-panel {
    width: 248px;
  }

  .layer-group {
    padding: 6px 7px;
  }

  .layer-group > strong {
    margin-bottom: 4px;
  }

  .feature-inspector {
    width: 330px;
  }
}

@media (max-width: 900px) {
  .map-legend-panel {
    display: none;
  }

  .right-dock {
    top: auto;
    right: 12px;
    bottom: 62px;
  }

  .layer-panel,
  .basemap-panel,
  .stats-panel {
    display: none;
  }

  .right-toolbar {
    border-radius: 4px;
  }

  .river-directory-stack {
    top: 12px;
    left: 12px;
    width: 282px;
  }

  .river-directory-stack.is-detail {
    width: 336px;
    max-height: calc(100% - 24px);
  }

  .chief-stats-overlay {
    inset: 6px;
    padding: 8px;
  }

  .chief-stats-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .patrol-stats-toolbar {
    align-items: stretch;
    flex-direction: column;
    gap: 10px;
  }

  .patrol-period-tabs {
    width: 100%;
  }

  .patrol-period-tabs button {
    min-width: 0;
    flex: 1;
  }

  .patrol-problem-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .river-record-overlay {
    inset: 6px;
    padding: 5px;
  }

  .river-record-modal {
    max-height: none;
  }

  .river-manager-grid {
    grid-template-columns: 1fr;
  }

  .feature-inspector {
    display: none;
  }

  .notice-board-overlay {
    inset: 6px;
    padding: 6px;
  }

  .notice-board-meta {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 22px;
    padding: 2px 16px 8px;
  }

  .notice-board-meta > div,
  .notice-board-meta > div:nth-child(n) {
    padding: 9px 0;
    border-top: 1px dashed #d6e2e5;
  }

  .notice-board-meta > div:nth-child(-n + 2) {
    border-top: 0;
  }
}

@media (max-width: 620px) {
  .river-directory-stack {
    width: calc(100% - 24px);
    max-height: calc(100% - 24px);
  }

  .river-directory-stack.is-detail {
    width: calc(100% - 24px);
  }

  .river-panel {
    width: 100%;
    min-height: 0;
    max-height: 42vh;
    overflow: auto;
  }

  .river-panel.detail-mode {
    max-height: calc(100% - 24px);
    overflow: hidden;
  }

  .chief-stats-overlay {
    inset: 0;
    padding: 0;
  }

  .chief-stats-modal {
    width: 100%;
    height: 100%;
    max-height: none;
    border: 0;
    border-radius: 0;
  }

  .chief-stats-body {
    padding: 10px;
  }

  .patrol-stats-chart-card,
  .patrol-problem-card {
    padding: 10px;
  }

  .patrol-problem-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .chief-stats-leadership dl > div {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .river-detail {
    max-height: calc(100vh - 92px);
  }

  .river-record-overlay {
    inset: 0;
    padding: 0;
  }

  .river-record-modal {
    width: 100%;
    border: 0;
    border-radius: 0;
  }

  .notice-board-overlay {
    inset: 0;
    padding: 0;
  }

  .notice-board-modal {
    width: 100%;
    height: 100%;
    max-height: none;
    border: 0;
    border-radius: 0;
  }

  .notice-board-photo img {
    max-height: 56vh;
  }

  .notice-board-meta {
    grid-template-columns: 1fr;
    padding: 0 14px;
  }

  .notice-board-meta > div,
  .notice-board-meta > div:nth-child(n) {
    grid-template-columns: 70px minmax(0, 1fr);
    padding: 9px 0;
    border-top: 1px dashed #d6e2e5;
  }

  .notice-board-meta > div:first-child {
    border-top: 0;
  }

  .river-record-head {
    padding: 12px;
  }

  .river-record-head h2 {
    font-size: 17px;
    line-height: 23px;
  }

  .river-record-tabs button {
    min-width: 88px;
    height: 39px;
    padding: 0 10px;
  }

  .river-record-scroll {
    padding: 9px 8px 16px;
  }

  .river-record-section {
    padding: 0 8px 9px;
  }

  .river-record-section-title {
    margin-right: -8px;
    margin-left: -8px;
    padding: 0 8px;
  }

  .river-record-section-title.with-tools {
    align-items: flex-start;
    flex-direction: column;
    padding-top: 6px;
    padding-bottom: 6px;
  }

  .river-record-filters {
    width: 100%;
  }

  .river-record-filters select,
  .river-record-filters label,
  .record-filter-query,
  .record-filter-reset {
    flex: 1;
    width: auto;
  }

  .river-record-basic-grid {
    grid-template-columns: 1fr;
  }

  .river-record-basic-grid > div.wide {
    grid-column: auto;
  }

  .river-list {
    display: grid;
    grid-template-columns: 1fr;
  }

  .right-dock {
    bottom: 12px;
  }

  .zoom-tools {
    right: 88px;
    bottom: 12px;
  }
}

@media (max-width: 420px) {
  .hydro-overview-badge {
    display: none;
  }

  .hydro-leader-list > div {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .chief-stats-summary {
    grid-template-columns: 1fr;
  }
}
</style>
