<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ChartBarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LayersIcon,
  MapIcon,
  SearchIcon,
} from 'tdesign-icons-vue-next'
import lakeMarker from '@/assets/map/lake-marker.png'
import reservoirMarker from '@/assets/map/reservoir-marker.png'
import sandMiningMarker from '@/assets/map/sand-mining-marker.png'
import satelliteImage from '@/assets/xinjiang-satellite.png'
import { riverEntries, type RiverSection, type WaterEntry } from '@/data/platform'

type RightPanel = 'layers' | 'basemap' | 'stats' | null
type MapFeature = {
  id: string
  name: string
  category: string
  subType: string
  x: number
  y: number
  shape?: 'dot' | 'lake' | 'marker' | 'mining-area' | 'area' | 'issue'
  detail?: string
  riverId?: string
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

const router = useRouter()
const route = useRoute()
const currentPage = ref(1)
const pageSize = 3
const region = ref('全部地区')
const keyword = ref('')
const zoom = ref(1)
const basemap = ref<'satellite' | 'traffic'>('satellite')
const rightPanel = ref<RightPanel>('layers')
const selectedFeature = ref<MapFeature | null>(null)
const selectedRiverId = ref('')
const selectedRiverSectionId = ref('')
const detailRiverId = ref('')
const riverRecordOpen = ref(false)
const activeRiverDetailTab = ref('basic')
const riverDetailScroller = ref<HTMLElement | null>(null)
const patrolRegion = ref('全部地区')
const patrolKeyword = ref('')

const regions = ['全部地区', '第一师', '第二师', '第六师', '第八师']
const layerGroups = [
  { name: '河湖库', items: ['河流', '湖泊', '水库'] },
  { name: '涉河建设项目', items: ['已建设', '待建设', '拟建设'] },
  { name: '采砂管理', items: ['可采区', '禁采区', '保留区', '采砂点'] },
  { name: '清四乱', items: ['乱占', '乱堆', '乱建', '乱采'] },
  { name: '遥感图斑', items: ['遥感图斑'] },
] as const

const visibleLayers = reactive<Record<string, boolean>>(
  Object.fromEntries(layerGroups.flatMap((group) => group.items.map((item) => [item, true]))),
)

const mapFeatures: MapFeature[] = [
  { id: 'm1', name: '玛纳斯河', category: '河湖库', subType: '河流', x: 486, y: 345, shape: 'dot', detail: '第八师 · 143团', riverId: 'rv-659001' },
  { id: 'm2', name: '塔里木河', category: '河湖库', subType: '河流', x: 470, y: 680, shape: 'dot', detail: '第一师 · 10团', riverId: 'rv-659002' },
  { id: 'm3', name: '孔雀河', category: '河湖库', subType: '河流', x: 754, y: 590, shape: 'dot', detail: '第二师 · 29团', riverId: 'rv-659005' },
  { id: 'm4', name: '乌伦古湖', category: '河湖库', subType: '湖泊', x: 865, y: 230, shape: 'lake', detail: '水域面积 827 km²' },
  { id: 'm5', name: '团结水库', category: '河湖库', subType: '水库', x: 940, y: 435, shape: 'lake', detail: '库容 4,800 万m³' },
  { id: 'm6', name: '博斯腾湖', category: '河湖库', subType: '湖泊', x: 823, y: 620, shape: 'lake', detail: '水域面积 988 km²' },
  { id: 'm7', name: '石河子控制断面', category: '监测断面', subType: '河流', x: 611, y: 377, shape: 'dot', detail: 'Ⅱ类 优 · 实时在线' },
  { id: 'm8', name: '阿拉尔04断面', category: '监测断面', subType: '河流', x: 426, y: 682, shape: 'dot', detail: 'Ⅱ类 优 · 实时在线' },
  { id: 'm9', name: '射犁东侧断面', category: '监测断面', subType: '河流', x: 831, y: 701, shape: 'dot', detail: 'Ⅱ类 优 · 实时在线' },
  { id: 'm10', name: '可采区', category: '采砂管理', subType: '可采区', x: 475, y: 386, shape: 'mining-area', detail: '年度许可采量 12 万m³' },
  { id: 'm11', name: '禁采区', category: '采砂管理', subType: '禁采区', x: 654, y: 560, shape: 'mining-area', detail: '禁采边界已落图' },
  { id: 'm12', name: '保留区', category: '采砂管理', subType: '保留区', x: 923, y: 550, shape: 'mining-area', detail: '生态涵养保留区' },
  { id: 'm13', name: '采砂点', category: '采砂管理', subType: '采砂点', x: 579, y: 350, shape: 'marker', detail: '3号合规采砂作业点' },
  { id: 'm14', name: '已建设 · 生态护岸', category: '涉河建设项目', subType: '已建设', x: 617, y: 440, shape: 'dot', detail: '23.6 km 已完工' },
  { id: 'm15', name: '待建设 · 取水改造', category: '涉河建设项目', subType: '待建设', x: 625, y: 617, shape: 'dot', detail: '计划 2027 年实施' },
  { id: 'm16', name: '拟建设 · 跨河桥梁', category: '涉河建设项目', subType: '拟建设', x: 773, y: 486, shape: 'area', detail: '计划 2026-12-30 完工' },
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

const filteredRivers = computed(() => {
  const text = keyword.value.trim().toLowerCase()
  return riverEntries.filter((entry) => {
    const matchRegion = region.value === '全部地区' || entry.division.includes(region.value)
    const matchSection =
      entry.profile?.sections.some(
        (section) =>
          section.name.toLowerCase().includes(text) ||
          section.sectionCode.toLowerCase().includes(text),
      ) ?? false
    const matchText =
      !text ||
      entry.name.toLowerCase().includes(text) ||
      entry.division.toLowerCase().includes(text) ||
      entry.chief.toLowerCase().includes(text) ||
      matchSection
    return matchRegion && matchText
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredRivers.value.length / pageSize)))
const pageRivers = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredRivers.value.slice(start, start + pageSize)
})

const activeRiverDetail = computed(
  () => riverEntries.find((entry) => entry.id === detailRiverId.value) ?? null,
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
  const river = activeRiverDetail.value
  const profile = river?.profile
  if (!river || !profile) return null

  const patrols = [
    { id: 'p1', region: '第四师 · 66团 · 9连', name: '沈睿斌', duty: '连级巡河员', phone: '15099383050' },
    { id: 'p2', region: '第四师 · 66团 · 10连', name: '张玉杰', duty: '连级巡河员', phone: '19990967087' },
    { id: 'p3', region: '第四师 · 66团 · 16连', name: '张建', duty: '连级巡河员', phone: '13519985083' },
    { id: 'p4', region: '第八师 · 143团 · 3连', name: '马晓东', duty: '河道网格员', phone: '13899318826' },
    { id: 'p5', region: '第八师 · 142团 · 6连', name: '刘帅鹏', duty: '连级巡河员', phone: '18082835303' },
    { id: 'p6', region: '第一师 · 12团 · 8连', name: '姚斌鹏', duty: '连级巡河员', phone: '15292810071' },
  ]

  return {
    basic: {
      riverName: profile.riverName,
      riverLevel: river.managementLevel === '兵团级' ? '兵团级重点河流' : `${river.managementLevel}重点河流`,
      length: profile.totalLength,
      basinArea: profile.basinArea,
      startPoint: `${river.division.split(' / ')[0]}上游河源控制段`,
      endPoint: `${river.division.split(' / ')[0]}下游生态控制断面`,
      contact: river.chief,
      phone: '0991-289****',
      status: profile.status,
      goal: profile.goal,
      note: '已纳入兵团河湖长制“一河一档”管理。',
    },
    chiefs: [
      {
        id: 'c1',
        region: '新疆生产建设兵团',
        name: river.chief,
        type: '河（段）长',
        duty: `${river.managementLevel}河湖长`,
        phone: '0991-289****',
      },
      {
        id: 'c2',
        region: river.division,
        name: profile.deputyChief,
        type: '副河（段）长',
        duty: '河湖长制责任片区副河长',
        phone: '0997-461****',
      },
    ],
    patrols,
    sandManagers: [
      {
        category: '河长责任人',
        name: river.chief,
        organization: `${river.managementLevel}河湖长制办公室`,
        duty: `${river.managementLevel}河湖长`,
        phone: '0991-289****',
      },
      {
        category: '行政主管部门责任人',
        name: profile.deputyChief,
        organization: `${river.division.split(' / ')[0]}水利局`,
        duty: '河道采砂管理负责人',
        phone: '0997-461****',
      },
      {
        category: '现场监管责任人',
        name: patrols[0]?.name ?? '待补充',
        organization: `${river.division}河长制办公室`,
        duty: '河道采砂现场网格员',
        phone: patrols[0]?.phone ?? '待补充',
      },
    ],
    issues: [
      { id: 'i1', type: '乱占', location: '玛纳斯河 143团 3连左岸', status: '整改中', deadline: '2026-12-20', owner: river.chief },
      { id: 'i2', type: '乱堆', location: '玛纳斯河 143团 5连右岸', status: '待销号', deadline: '2026-12-16', owner: profile.deputyChief },
      { id: 'i3', type: '乱建', location: '塔里木河 12团 8连临河区域', status: '已立案', deadline: '2027-01-10', owner: '赵刚' },
      { id: 'i4', type: '乱采', location: '孔雀河 29团 5连下游段', status: '已完成整改', deadline: '2026-12-08', owner: '王海涛' },
    ],
    sensing: [
      { id: 's1', code: 'YGTB-2026-084', location: '玛纳斯河石河子段北岸', type: '岸线变化', status: '待外业复核', verified: '否' },
      { id: 's2', code: 'YGTB-2026-109', location: '塔里木河阿拉尔段右岸', type: '疑似新增构筑物', status: '已核查', verified: '是' },
      { id: 's3', code: 'YGTB-2026-126', location: '孔雀河库尔勒垦区段', type: '水域面积变化', status: '核查中', verified: '否' },
    ],
    projects: [
      { id: 'pr1', name: '玛纳斯河生态护岸工程', category: '已建设', content: '岸线治理 23.6 km', progress: '100%', owner: '第八师水利局' },
      { id: 'pr2', name: '阿拉尔段取水口改造', category: '待建设', content: '取水设施改造 2 处', progress: '前期审批', owner: '第一师水利局' },
      { id: 'pr3', name: '跨河桥梁及巡河道路', category: '拟建设', content: '桥梁 1 座、巡河道路 6.8 km', progress: '方案设计', owner: '第二师交通局' },
      { id: 'pr4', name: '灌区生态补水通道', category: '已建设', content: '补水通道 12.4 km', progress: '100%', owner: '第六师水利局' },
    ],
  }
})

const patrolRegions = computed(() => [
  '全部地区',
  ...Array.from(new Set(riverRecordData.value?.patrols.map((item) => item.region) ?? [])),
])

const filteredPatrols = computed(() => {
  const data = riverRecordData.value?.patrols ?? []
  const keyword = patrolKeyword.value.trim().toLowerCase()
  return data.filter((item) => {
    const matchRegion = patrolRegion.value === '全部地区' || item.region === patrolRegion.value
    const matchKeyword =
      !keyword ||
      item.name.toLowerCase().includes(keyword) ||
      item.region.toLowerCase().includes(keyword) ||
      item.phone.includes(keyword)
    return matchRegion && matchKeyword
  })
})

const selectedRiverMapFeature = computed(() => riverMapFeatures[selectedRiverId.value] ?? null)

const selectedRiverSegmentMapFeature = computed(
  () =>
    selectedRiverMapFeature.value?.segments.find(
      (segment) => segment.id === selectedRiverSectionId.value,
    ) ?? null,
)

const mapFocusFeature = computed(
  () => selectedRiverSegmentMapFeature.value ?? selectedRiverMapFeature.value,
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

watch([region, keyword], () => {
  currentPage.value = 1
})

watch(totalPages, (pages) => {
  if (currentPage.value > pages) currentPage.value = pages
})

const updateZoom = (next: number) => {
  zoom.value = Math.min(1.35, Math.max(0.88, Number(next.toFixed(2))))
}

const focusRiver = (item: WaterEntry, sectionId = '') => {
  selectedRiverId.value = item.id
  selectedRiverSectionId.value =
    sectionId ||
    item.profile?.sections.find((section) => section.sectionCode === item.sectionCode)?.id ||
    item.profile?.sections[0]?.id ||
    ''
  selectedFeature.value = null
  zoom.value = Math.max(zoom.value, 1.22)
}

const selectRiver = (item: WaterEntry) => {
  focusRiver(item)
  detailRiverId.value = item.id
}

const focusRiverFromMap = (riverId: string) => {
  const target = riverEntries.find((entry) => entry.id === riverId)
  if (target) focusRiver(target)
}

const focusRiverSegmentFromMap = (riverId: string, sectionId: string) => {
  const target = riverEntries.find((entry) => entry.id === riverId)
  if (target) focusRiver(target, sectionId)
}

const selectRiverSection = (section: RiverSection) => {
  selectedRiverSectionId.value = section.id
}

const closeRiverDetail = () => {
  riverRecordOpen.value = false
  detailRiverId.value = ''
}

const openRiverRecord = () => {
  riverRecordOpen.value = true
  activeRiverDetailTab.value = 'basic'
  patrolRegion.value = '全部地区'
  patrolKeyword.value = ''
  nextTick(() => {
    riverDetailScroller.value?.scrollTo({ top: 0 })
  })
}

const closeRiverRecord = () => {
  riverRecordOpen.value = false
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
  if (feature.riverId) {
    focusRiverFromMap(feature.riverId)
    return
  }
  selectedFeature.value = feature
}

const visibleCount = computed(() => Object.values(visibleLayers).filter(Boolean).length)

const fitMap = () => {
  zoom.value = 1
  selectedRiverId.value = ''
  selectedRiverSectionId.value = ''
  selectedFeature.value = null
  detailRiverId.value = ''
}

const toggleRightPanel = (panel: Exclude<RightPanel, null>) => {
  rightPanel.value = rightPanel.value === panel ? null : panel
}

onMounted(() => {
  const focusId = String(route.query.focus ?? '')
  const target = riverEntries.find((entry) => entry.id === focusId)
  if (target) focusRiver(target)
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
                    'is-river-selected': selectedRiverId === riverPath.riverId,
                    'is-highlighted':
                      selectedRiverId === riverPath.riverId &&
                      selectedRiverSectionId === segment.id,
                  },
                ]"
                tabindex="0"
                role="button"
                :aria-label="`${riverPath.label} ${segment.label}${
                  selectedRiverId === riverPath.riverId &&
                  selectedRiverSectionId === segment.id
                    ? '，已定位'
                    : '，点击定位'
                }`"
                @click.stop="focusRiverSegmentFromMap(riverPath.riverId, segment.id)"
                @keydown.enter.stop="focusRiverSegmentFromMap(riverPath.riverId, segment.id)"
                @keydown.space.prevent.stop="focusRiverSegmentFromMap(riverPath.riverId, segment.id)"
              />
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

    <aside
      class="river-panel floating-panel"
      :class="{ 'detail-mode': activeRiverDetail }"
      :aria-label="activeRiverDetail ? '河流档案' : '河流实时名录'"
    >
      <div v-if="activeRiverDetail" class="river-detail">
        <header class="river-detail-head">
          <button type="button" class="river-detail-back" aria-label="返回河流列表" @click="closeRiverDetail">
            <ChevronLeftIcon />
          </button>
          <div>
            <span>河流档案</span>
            <h2>{{ activeRiverDetail.profile?.riverName ?? activeRiverDetail.name }}</h2>
          </div>
          <em>{{ activeRiverDetail.managementLevel }}</em>
        </header>

        <div class="river-detail-scroll">
          <div class="river-detail-hero">
            <img :src="activeRiverDetail.image || satelliteImage" :alt="activeRiverDetail.name" />
            <div>
              <strong>{{ activeRiverDetail.name }}</strong>
              <span>{{ activeRiverDetail.division }}</span>
            </div>
          </div>

          <dl class="river-detail-facts">
            <div>
              <dt>所在地区</dt>
              <dd>{{ activeRiverDetail.division }}</dd>
            </div>
            <div>
              <dt>河流长度</dt>
              <dd>{{ activeRiverDetail.profile?.totalLength ?? activeRiverDetail.length }}</dd>
            </div>
            <div>
              <dt>流域面积</dt>
              <dd>{{ activeRiverDetail.profile?.basinArea ?? '待复核' }}</dd>
            </div>
            <div>
              <dt>河（段）长</dt>
              <dd>{{ activeRiverDetail.chief }}</dd>
            </div>
            <div>
              <dt>副河（段）长</dt>
              <dd>{{ activeRiverDetail.profile?.deputyChief ?? '待补充' }}</dd>
            </div>
            <div class="wide">
              <dt>河流现状</dt>
              <dd>{{ activeRiverDetail.profile?.status ?? '河流基础档案正在补充完善。' }}</dd>
            </div>
            <div class="wide">
              <dt>治理目标</dt>
              <dd>{{ activeRiverDetail.profile?.goal ?? '河畅、水清、岸绿、景美' }}</dd>
            </div>
          </dl>

          <button type="button" class="river-detail-entry" @click="openRiverRecord">
            <span>
              <strong>查看详情</strong>
              <small>河长名录、巡河员、采砂管理及问题项目档案</small>
            </span>
            <ChevronRightIcon />
          </button>

          <section class="river-section-list" aria-labelledby="river-section-title">
            <div class="river-detail-section-title">
              <h3 id="river-section-title">河段名称</h3>
              <span>共 {{ activeRiverDetail.profile?.sections.length ?? 1 }} 个河段</span>
            </div>
            <button
              v-for="section in activeRiverDetail.profile?.sections ?? []"
              :key="section.id"
              type="button"
              class="river-section-item"
              :class="{ selected: selectedRiverSectionId === section.id }"
              @click="selectRiverSection(section)"
            >
              <span class="section-dot"></span>
              <div>
                <strong>{{ section.name }}</strong>
                <small>{{ section.sectionCode }} · 河段长 {{ section.chief }}</small>
              </div>
              <em>{{ section.length }}</em>
            </button>
          </section>

          <footer class="river-detail-source">数据来源：兵团河湖长制基础信息库</footer>
        </div>
      </div>

      <template v-else>
        <div class="panel-heading">
          <div>
            <span class="heading-icon river-symbol" aria-hidden="true">≈</span>
            <h2>河流实时名录</h2>
          </div>
          <span class="count-label">共 {{ filteredRivers.length }} 条</span>
        </div>

        <div class="river-filters">
          <label class="sr-only" for="region-select">按地区筛选</label>
          <select id="region-select" v-model="region">
            <option v-for="item in regions" :key="item" :value="item">{{ item }}</option>
          </select>
          <label class="search-box">
            <SearchIcon />
            <input v-model="keyword" type="search" placeholder="按河流名称或河长搜索" aria-label="搜索河流" />
          </label>
        </div>

        <div v-if="pageRivers.length" class="river-list">
          <button
            v-for="item in pageRivers"
            :key="item.id"
            type="button"
            class="river-card"
            :class="{ selected: selectedRiverId === item.id }"
            @click="selectRiver(item)"
          >
            <img :src="item.image || satelliteImage" :alt="item.name" />
            <span class="river-card-copy">
              <strong>{{ item.name }}</strong>
              <span>{{ item.division }}</span>
              <em>河长：{{ item.chief }}</em>
            </span>
            <ChevronRightIcon class="river-card-arrow" />
          </button>
        </div>
        <div v-else class="empty-state">未找到匹配的河流名录</div>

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

    <div class="right-dock">
      <aside v-if="rightPanel === 'layers'" class="layer-panel floating-panel" aria-label="专题图层展示">
        <div class="panel-heading compact">
          <div>
            <LayersIcon class="heading-svg" />
            <h2>专题图层展示</h2>
          </div>
          <span class="count-label">5 类图层</span>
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
        <button
          type="button"
          :class="{ active: rightPanel === 'stats' }"
          title="查看统计分析"
          @click="toggleRightPanel('stats')"
        >
          <ChartBarIcon />
          <span>统计分析</span>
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

    <button class="locate-river-action" type="button" @click="router.push('/base/river-lake')">
      查看全部河湖库名录
      <ChevronRightIcon />
    </button>

    <div
      v-if="riverRecordOpen && riverRecordData && activeRiverDetail"
      class="river-record-overlay"
      @click.self="closeRiverRecord"
    >
      <section
        class="river-record-modal"
        role="dialog"
        aria-modal="true"
        :aria-label="`${riverRecordData.basic.riverName}河流综合档案`"
      >
        <header class="river-record-head">
          <div>
            <h2>{{ riverRecordData.basic.riverName }}</h2>
          </div>
          <button type="button" class="river-record-close" aria-label="关闭河流综合档案" @click="closeRiverRecord">
            ×
          </button>
        </header>

        <nav class="river-record-tabs" aria-label="河流档案章节">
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
            <dl class="river-record-basic-grid">
              <div><dt>河流名称</dt><dd>{{ riverRecordData.basic.riverName }}</dd></div>
              <div><dt>河流等级</dt><dd>{{ riverRecordData.basic.riverLevel }}</dd></div>
              <div><dt>河道长度</dt><dd>{{ riverRecordData.basic.length }}</dd></div>
              <div><dt>流域面积</dt><dd>{{ riverRecordData.basic.basinArea }}</dd></div>
              <div><dt>河道起点</dt><dd>{{ riverRecordData.basic.startPoint }}</dd></div>
              <div><dt>河道终点</dt><dd>{{ riverRecordData.basic.endPoint }}</dd></div>
              <div><dt>联系人</dt><dd>{{ riverRecordData.basic.contact }}</dd></div>
              <div><dt>联系电话</dt><dd>{{ riverRecordData.basic.phone }}</dd></div>
              <div class="wide"><dt>河流现状</dt><dd>{{ riverRecordData.basic.status }}</dd></div>
              <div class="wide"><dt>治理目标</dt><dd>{{ riverRecordData.basic.goal }}</dd></div>
              <div class="wide"><dt>备注</dt><dd>{{ riverRecordData.basic.note }}</dd></div>
            </dl>
          </section>

          <section id="river-record-chiefs" class="river-record-section">
            <div class="river-record-section-title">
              <span></span>
              <h3>河长名录</h3>
            </div>
            <div class="river-record-table-wrap">
              <table class="river-record-table">
                <thead>
                  <tr><th>地区</th><th>姓名</th><th>类型</th><th>职务</th><th>电话</th></tr>
                </thead>
                <tbody>
                  <tr v-for="chief in riverRecordData.chiefs" :key="chief.id">
                    <td>{{ chief.region }}</td>
                    <td class="link-text">{{ chief.name }}</td>
                    <td>{{ chief.type }}</td>
                    <td>{{ chief.duty }}</td>
                    <td>{{ chief.phone }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="river-record-patrols" class="river-record-section">
            <div class="river-record-section-title with-tools">
              <div><span></span><h3>巡河员</h3></div>
              <div class="river-record-filters">
                <select v-model="patrolRegion" aria-label="按地区筛选巡河员">
                  <option v-for="item in patrolRegions" :key="item" :value="item">{{ item }}</option>
                </select>
                <label>
                  <SearchIcon />
                  <input v-model="patrolKeyword" type="search" placeholder="姓名、地区或电话" aria-label="搜索巡河员" />
                </label>
              </div>
            </div>
            <div class="river-record-table-wrap">
              <table class="river-record-table">
                <thead>
                  <tr><th>地区</th><th>姓名</th><th>职务</th><th>电话</th></tr>
                </thead>
                <tbody>
                  <tr v-for="patrol in filteredPatrols" :key="patrol.id">
                    <td>{{ patrol.region }}</td>
                    <td class="link-text">{{ patrol.name }}</td>
                    <td>{{ patrol.duty }}</td>
                    <td>{{ patrol.phone }}</td>
                  </tr>
                  <tr v-if="!filteredPatrols.length">
                    <td colspan="4" class="empty-cell">未找到匹配的巡河员</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="river-record-sand" class="river-record-section">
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
                  <div><dt>联系电话</dt><dd>{{ manager.phone }}</dd></div>
                </dl>
              </div>
            </div>
          </section>

          <section id="river-record-issues" class="river-record-section">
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

          <section id="river-record-sensing" class="river-record-section">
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

          <section id="river-record-projects" class="river-record-section">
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

.river-panel {
  position: absolute;
  top: 20px;
  left: 20px;
  z-index: 10;
  display: flex;
  flex-direction: column;
  width: 326px;
  padding: 16px;
}

.river-panel.detail-mode {
  width: 390px;
  max-height: calc(100% - 40px);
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

.river-filters {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr);
  gap: 8px;
  margin-bottom: 10px;
}

.river-filters select,
.search-box {
  height: 33px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  background: #f1f8fd;
}

.river-filters select {
  width: 100%;
  padding: 0 9px;
  outline: none;
  color: #26373e;
  font-size: 11px;
}

.river-filters select:focus,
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

.river-card-copy em {
  color: var(--water-primary);
  font-size: 10px;
  font-style: normal;
  line-height: 15px;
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

.river-detail-entry {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  margin-top: 11px;
  padding: 9px 10px;
  border: 1px solid rgba(0, 103, 125, 0.26);
  border-radius: 4px;
  color: var(--water-primary);
  background: linear-gradient(100deg, #edf8fa, #f8fcfd);
  text-align: left;
  transition: border-color 160ms ease, box-shadow 160ms ease, transform 160ms ease;
}

.river-detail-entry:hover {
  border-color: var(--water-primary);
  box-shadow: 0 5px 12px rgba(0, 103, 125, 0.1);
  transform: translateY(-1px);
}

.river-detail-entry > span {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.river-detail-entry strong {
  font-size: 10px;
  font-weight: 700;
}

.river-detail-entry small {
  color: #6e8289;
  font-size: 8px;
}

.river-detail-entry svg {
  flex: 0 0 14px;
  font-size: 14px;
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
  grid-template-columns: 7px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  width: 100%;
  margin-bottom: 5px;
  padding: 7px 8px;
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

.section-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #a3b9bf;
}

.river-section-item.selected .section-dot {
  background: #e7792d;
  box-shadow: 0 0 0 3px rgba(231, 121, 45, 0.12);
}

.river-section-item > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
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

.river-section-item em {
  color: var(--water-primary);
  font-size: 9px;
  font-style: normal;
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

.locate-river-action {
  position: absolute;
  bottom: 20px;
  left: 20px;
  z-index: 11;
  display: flex;
  align-items: center;
  gap: 3px;
  height: 31px;
  padding: 0 10px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: #3b4c53;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 5px 15px rgba(22, 58, 68, 0.08);
  font-size: 10px;
}

.locate-river-action:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

@media (max-width: 1120px) {
  .river-panel {
    width: 292px;
  }

  .river-panel.detail-mode {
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

  .river-panel {
    top: 12px;
    left: 12px;
    width: 282px;
  }

  .river-panel.detail-mode {
    width: 336px;
    max-height: calc(100% - 24px);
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
}

@media (max-width: 620px) {
  .river-panel {
    width: calc(100% - 24px);
    max-height: 42vh;
    overflow: auto;
  }

  .river-panel.detail-mode {
    max-height: calc(100% - 24px);
    overflow: hidden;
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
  .river-record-filters label {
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

  .locate-river-action {
    display: none;
  }

  .right-dock {
    bottom: 12px;
  }

  .zoom-tools {
    right: 88px;
    bottom: 12px;
  }
}
</style>
