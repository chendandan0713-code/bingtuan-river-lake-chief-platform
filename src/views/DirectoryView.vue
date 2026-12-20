<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ExportIcon,
  SearchIcon,
} from 'tdesign-icons-vue-next'
import {
  lakeEntries,
  managementLevels,
  reservoirDivisions,
  reservoirEntries,
  riverEntries,
  type LakeSection,
  type ManagementLevel,
  type ReservoirStatEntry,
  type RiverSection,
  type WaterEntry,
} from '@/data/platform'
import AdministrativeDivisionTree from '@/components/AdministrativeDivisionTree.vue'
import {
  emptyAdministrativeDivisionFilter,
  formatAdministrativeDivision,
  matchesAdministrativeDivision,
  parseAdministrativeDivision,
  type AdministrativeDivisionFilter as AdministrativeDivisionFilterValue,
} from '@/utils/administrativeDivision'

const route = useRoute()
const router = useRouter()
const rivers = ref<WaterEntry[]>([...riverEntries])
const lakes = ref<WaterEntry[]>([...lakeEntries])
const searchText = ref('')
const levelFilter = ref('全部管理级别')
const expandedRiverIds = ref<string[]>([])
const expandedLakeIds = ref<string[]>([])
const administrativeFilter = ref<AdministrativeDivisionFilterValue>(
  emptyAdministrativeDivisionFilter(),
)
const appliedSearchText = ref('')
const appliedLevelFilter = ref('全部管理级别')
const appliedAdministrativeFilter = ref<AdministrativeDivisionFilterValue>(
  emptyAdministrativeDivisionFilter(),
)

const riverStats = [
  { level: '兵团级', rivers: 0, sections: 9 },
  { level: '师级', rivers: 4, sections: 51 },
  { level: '团级', rivers: 30, sections: 271 },
  { level: '连级', rivers: 1, sections: 665 },
]

const lakeLevelDefinitions: Array<{
  level: ManagementLevel
  label: string
  color: string
}> = [
  { level: '兵团级', label: '兵团级', color: '#00677d' },
  { level: '师级', label: '师级', color: '#2790a5' },
  { level: '团级', label: '团级', color: '#58a9b8' },
  { level: '连级', label: '连级', color: '#91c6ce' },
]

const reservoirTypes: ReservoirStatEntry['topography'][] = ['山区', '平原']
const reservoirBarColors = [
  'rgba(47, 138, 245, 0.76)',
  'rgba(82, 196, 26, 0.68)',
  'rgba(250, 173, 20, 0.7)',
  'rgba(139, 124, 246, 0.68)',
  'rgba(53, 194, 193, 0.68)',
]
type ReservoirStatDimension = 'type' | 'division'
interface ReservoirStatBucket {
  key: string
  label: string
  count: number
}

const reservoirStatDimension = ref<ReservoirStatDimension>('type')
type FloodControlFilter = '有防洪任务' | '无防洪任务'
const floodControlFilter = ref<FloodControlFilter>('有防洪任务')
const toastText = ref('')
const previewImage = ref<{ src: string; title: string } | null>(null)

type DirectoryTab = 'river' | 'lake' | 'reservoir'

const currentTab = computed<DirectoryTab>(() => {
  if (route.query.tab === 'lake') return 'lake'
  if (route.query.tab === 'reservoir') return 'reservoir'
  return 'river'
})
const currentEntries = computed<WaterEntry[]>(() =>
  currentTab.value === 'river' ? rivers.value : lakes.value,
)
const currentAdministrativeRegions = computed(() =>
  currentTab.value === 'reservoir'
    ? reservoirEntries.map((entry) => entry.division)
    : currentEntries.value.flatMap((entry) => {
        if (entry.type !== '河流') return [entry.division]
        return [
          ...(entry.administrativeDivisions?.length
            ? entry.administrativeDivisions
            : [entry.division]),
          ...(entry.profile?.sections ?? []).map((section) => section.division ?? entry.division),
        ]
      }),
)
const currentPage = ref(1)
const pageSize = 5

const applyFilters = () => {
  appliedSearchText.value = searchText.value.trim()
  appliedLevelFilter.value = levelFilter.value
  appliedAdministrativeFilter.value = { ...administrativeFilter.value }
  currentPage.value = 1
  expandedRiverIds.value = []
  expandedLakeIds.value = []
}

const resetFilters = () => {
  searchText.value = ''
  levelFilter.value = '全部管理级别'
  administrativeFilter.value = emptyAdministrativeDivisionFilter()
  applyFilters()
}

const filteredEntries = computed(() => {
  const keyword = appliedSearchText.value.trim().toLowerCase()
  return currentEntries.value.filter((entry) => {
    const riverSections = entry.profile?.sections ?? []
    const lakeSections = entry.lakeSections ?? []
    const searchValues =
      entry.type === '河流'
        ? [
            entry.name,
            entry.code,
            ...(entry.administrativeDivisions ?? []),
            ...riverSections.flatMap((section) => [
              section.name,
              section.sectionCode,
              section.division ?? '',
            ]),
          ]
        : [
            entry.name,
            entry.code,
            entry.sectionName ?? '',
            entry.sectionCode,
            ...lakeSections.flatMap((section) => [section.name, section.sectionCode]),
            entry.division,
            entry.chief,
          ]
    const matchText =
      !keyword ||
      searchValues.some((value) => value.toLowerCase().includes(keyword))
    const matchLevel =
      appliedLevelFilter.value === '全部管理级别' ||
      entry.managementLevel === appliedLevelFilter.value
    const administrativeValues =
      entry.type === '河流'
        ? [
            entry.division,
            ...(entry.administrativeDivisions ?? []),
            ...riverSections.map((section) => section.division ?? entry.division),
          ]
        : [entry.division]
    const matchAdministrative = administrativeValues.some((value) =>
      matchesAdministrativeDivision(value, appliedAdministrativeFilter.value),
    )
    return matchText && matchLevel && matchAdministrative
  })
})

const lakeStats = computed(() => {
  const levelCounts = new Map<ManagementLevel, number>(
    lakeLevelDefinitions.map(({ level }) => [level, 0]),
  )
  let sectionCount = 0

  lakes.value.forEach((lake) => {
    const lakeSectionCount = lake.lakeSections?.length ?? 0
    levelCounts.set(
      lake.managementLevel,
      (levelCounts.get(lake.managementLevel) ?? 0) + 1 + lakeSectionCount,
    )
    sectionCount += lakeSectionCount
  })

  const total = lakes.value.length + sectionCount
  const levels = lakeLevelDefinitions.map((definition) => ({
    ...definition,
    count: levelCounts.get(definition.level) ?? 0,
  }))
  let angle = 0
  const segments = levels
    .filter((item) => item.count > 0)
    .map((item) => {
      const start = angle
      angle += (item.count / total) * 360
      return `${item.color} ${start.toFixed(2)}deg ${angle.toFixed(2)}deg`
    })

  return {
    total,
    lakes: lakes.value.length,
    sections: sectionCount,
    levels,
    background: segments.length ? `conic-gradient(${segments.join(', ')})` : '#e5eef1',
  }
})

const filteredReservoirDirectoryEntries = computed(() => {
  const keyword = appliedSearchText.value.trim().toLowerCase()
  return reservoirEntries.filter((entry) => {
    const matchText =
      !keyword ||
      [
        entry.name,
        entry.registrationNo,
        entry.type,
        entry.capacity,
        entry.division,
        entry.waterSupplySource,
        entry.linkedReservoir,
        entry.monitoring.waterLevel,
        entry.monitoring.storage,
        entry.monitoring.inflow,
        entry.monitoring.outflow,
        entry.topography,
      ].some((value) => value.toLowerCase().includes(keyword))
    const matchLevel =
      appliedLevelFilter.value === '全部管理级别' ||
      entry.managementLevel === appliedLevelFilter.value
    const matchAdministrative = matchesAdministrativeDivision(
      entry.division,
      appliedAdministrativeFilter.value,
    )
    return matchText && matchLevel && matchAdministrative
  })
})

const activeFilteredCount = computed(() =>
  currentTab.value === 'reservoir'
    ? filteredReservoirDirectoryEntries.value.length
    : filteredEntries.value.length,
)
const totalPages = computed(() => Math.max(1, Math.ceil(activeFilteredCount.value / pageSize)))
const paginatedEntries = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredEntries.value.slice(start, start + pageSize)
})
const paginatedReservoirEntries = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredReservoirDirectoryEntries.value.slice(start, start + pageSize)
})
const pageNumbers = computed(() => {
  const visibleCount = Math.min(5, totalPages.value)
  const centeredStart = currentPage.value - Math.floor(visibleCount / 2)
  const start = Math.max(1, Math.min(centeredStart, totalPages.value - visibleCount + 1))
  return Array.from({ length: visibleCount }, (_, index) => start + index)
})
const searchPlaceholder = computed(() =>
  currentTab.value === 'reservoir'
    ? '搜索水库名称、登记号、类型或行政区划...'
    : currentTab.value === 'river'
      ? '搜索河流名称、河流编码、河段名称或编码...'
      : '搜索湖泊名称、编号、湖片名称或编码...',
)
watch(
  () => route.query.tab,
  () => {
    searchText.value = ''
    levelFilter.value = '全部管理级别'
    administrativeFilter.value = emptyAdministrativeDivisionFilter()
    appliedSearchText.value = ''
    appliedLevelFilter.value = '全部管理级别'
    appliedAdministrativeFilter.value = emptyAdministrativeDivisionFilter()
    floodControlFilter.value = '有防洪任务'
  },
)

watch(currentTab, () => {
  currentPage.value = 1
  expandedRiverIds.value = []
  expandedLakeIds.value = []
})

watch(currentPage, () => {
  expandedRiverIds.value = []
  expandedLakeIds.value = []
})

watch(totalPages, (pages) => {
  if (currentPage.value > pages) currentPage.value = pages
})

const filteredReservoirs = computed(() =>
  reservoirEntries.filter((entry) => {
    const matchFloodControl =
      floodControlFilter.value === '有防洪任务'
        ? entry.floodControlTask
        : !entry.floodControlTask
    const matchAdministrative = matchesAdministrativeDivision(
      entry.division,
      appliedAdministrativeFilter.value,
    )
    return matchFloodControl && matchAdministrative
  }),
)

const reservoirTypeStats = computed<ReservoirStatBucket[]>(() =>
  reservoirTypes.map((type) => ({
    key: type,
    label: type,
    count: filteredReservoirs.value.filter((entry) => entry.topography === type).length,
  })),
)

const countReservoirGroups = (values: string[]) => {
  const counts = new Map<string, number>()
  values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1))
  return [...counts.entries()]
    .sort(([left], [right]) => left.localeCompare(right, 'zh-CN', { numeric: true }))
    .map(([label, count]) => ({ label, count }))
}

const reservoirAdministrativeStats = computed<ReservoirStatBucket[]>(() => {
  const entries = filteredReservoirs.value
  const filter = administrativeFilter.value

  if (!filter.division) {
    const divisionCounts = new Map(
      countReservoirGroups(
        entries.map((entry) => parseAdministrativeDivision(entry.division).division),
      ).map((item) => [item.label, item.count]),
    )
    return [
      { key: 'corps', label: '兵团', count: entries.length },
      ...reservoirDivisions.map((division) => ({
        key: `division:${division}`,
        label: division,
        count: divisionCounts.get(division) ?? 0,
      })),
    ]
  }

  if (!filter.regiment) {
    const regiments = countReservoirGroups(
      entries.map((entry) => parseAdministrativeDivision(entry.division).regiment).filter(Boolean),
    )
    return [
      { key: `division:${filter.division}`, label: filter.division, count: entries.length },
      ...regiments.map((item) => ({
        key: `regiment:${item.label}`,
        label: item.label,
        count: item.count,
      })),
    ]
  }

  if (!filter.company) {
    const companies = countReservoirGroups(
      entries.map((entry) => parseAdministrativeDivision(entry.division).company).filter(Boolean),
    )
    return [
      { key: `regiment:${filter.regiment}`, label: filter.regiment, count: entries.length },
      ...companies.map((item) => ({
        key: `company:${item.label}`,
        label: item.label,
        count: item.count,
      })),
    ]
  }

  return [{ key: `company:${filter.company}`, label: filter.company, count: entries.length }]
})

const activeReservoirStats = computed(() =>
  reservoirStatDimension.value === 'type'
    ? reservoirTypeStats.value
    : reservoirAdministrativeStats.value,
)

const reservoirScale = computed(() => {
  const maxCount = Math.max(...activeReservoirStats.value.map((item) => item.count), 0)
  const roughStep = Math.max(1, maxCount / 6)
  const magnitude = 10 ** Math.floor(Math.log10(roughStep))
  const normalizedStep = roughStep / magnitude
  const niceMultiplier =
    normalizedStep <= 1
      ? 1
      : normalizedStep <= 2
        ? 2
        : normalizedStep <= 2.5
          ? 2.5
          : normalizedStep <= 5
            ? 5
            : 10
  const step = niceMultiplier * magnitude
  const max = Math.max(step, Math.ceil(maxCount / step) * step)
  return {
    max,
    lineCount: Math.max(1, Math.round(max / step)),
  }
})

const reservoirScaleMax = computed(() => reservoirScale.value.max)
const reservoirScaleTicks = computed(() =>
  Array.from({ length: reservoirScale.value.lineCount + 1 }, (_, index) =>
    Math.round(
      reservoirScaleMax.value -
        (reservoirScaleMax.value / reservoirScale.value.lineCount) * index,
    ),
  ),
)
const reservoirScaleLines = computed(() => reservoirScale.value.lineCount)

const reservoirChartMinWidth = computed(() =>
  Math.max(210, activeReservoirStats.value.length * 50 + 24),
)

const reservoirDimensionSubtitle = computed(() =>
  reservoirStatDimension.value === 'type'
    ? `${reservoirTypes.length} 种类型 · ${filteredReservoirs.value.length} 座水库`
    : `${administrativeFilter.value.division || '兵团'}当前层级及下一级 · ${activeReservoirStats.value.length} 项`,
)

const barHeight = (count: number) => `${(count / reservoirScaleMax.value) * 100}%`
const reservoirBarColor = (index: number) =>
  reservoirBarColors[index % reservoirBarColors.length]

const rowNumber = (index: number) =>
  String((currentPage.value - 1) * pageSize + index + 1).padStart(2, '0')

const childRowNumber = (entryIndex: number, childIndex: number) =>
  `${rowNumber(entryIndex)}.${childIndex + 1}`

const setTab = (tab: DirectoryTab) => {
  router.replace({
    path: '/base/river-lake',
    query: tab === 'river' ? {} : { tab },
  })
}

const showToast = (text: string) => {
  toastText.value = text
  window.setTimeout(() => {
    toastText.value = ''
  }, 2400)
}

const openImagePreview = (entry: WaterEntry) => {
  if (!entry.image) return
  previewImage.value = {
    src: entry.image,
    title: `${entry.name}实景图片`,
  }
}

const formatLakeArea = (area: string) => area.replace(/^水域\s*/, '')

const formatAdministrativeDivisionLeaf = (value: string) => {
  const parsed = parseAdministrativeDivision(value)
  return parsed.company || parsed.regiment || parsed.division || value
}

const getRiverAdministrativeDivisions = (entry: WaterEntry) => {
  if (entry.administrativeDivisions?.length) return entry.administrativeDivisions
  const parsed = parseAdministrativeDivision(entry.division)
  return [parsed.division || entry.division]
}

const formatRiverAdministrativeDivisions = (entry: WaterEntry) =>
  getRiverAdministrativeDivisions(entry).join('、')

const formatRiverSectionAdministrativeDivision = (
  entry: WaterEntry,
  section: RiverSection,
) => {
  const value = section.division ?? entry.division
  const parsed = parseAdministrativeDivision(value)
  return [parsed.division, parsed.regiment, parsed.company].filter(Boolean).join(' / ') || value
}

const getRiverSections = (entry: WaterEntry): RiverSection[] =>
  entry.profile?.sections ?? []

const getVisibleRiverSections = (entry: WaterEntry) => {
  const sections = getRiverSections(entry)
  if (
    appliedLevelFilter.value === '全部管理级别' ||
    entry.managementLevel === appliedLevelFilter.value
  ) {
    return sections
  }
  return []
}

const getLakeSections = (entry: WaterEntry): LakeSection[] => entry.lakeSections ?? []

const getVisibleLakeSections = (entry: WaterEntry) => {
  const sections = getLakeSections(entry)
  if (
    appliedLevelFilter.value === '全部管理级别' ||
    entry.managementLevel === appliedLevelFilter.value
  ) {
    return sections
  }
  return []
}

const isRiverExpanded = (riverId: string) => expandedRiverIds.value.includes(riverId)

const toggleRiverSections = (riverId: string) => {
  expandedRiverIds.value = isRiverExpanded(riverId)
    ? expandedRiverIds.value.filter((id) => id !== riverId)
    : [...expandedRiverIds.value, riverId]
}

const isLakeExpanded = (lakeId: string) => expandedLakeIds.value.includes(lakeId)

const toggleLakeSections = (lakeId: string) => {
  expandedLakeIds.value = isLakeExpanded(lakeId)
    ? expandedLakeIds.value.filter((id) => id !== lakeId)
    : [...expandedLakeIds.value, lakeId]
}

const exportDirectory = () => {
  let headers: string[]
  let rows: string[][]
  let fileName: string

  if (currentTab.value === 'river') {
    headers = [
      '河流名称',
      '河流编码',
      '河段名称',
      '河段编码',
      '管理级别',
      '河流（段）长',
      '行政区划',
      '图片',
    ]
    rows = filteredEntries.value.flatMap((entry) => {
      const sections = getVisibleRiverSections(entry)
      if (!sections.length) {
        return [
          [
            entry.name,
            entry.code,
            '',
            '',
            entry.managementLevel,
            entry.profile?.totalLength ?? entry.length,
            formatRiverAdministrativeDivisions(entry),
            entry.imageName,
          ],
        ]
      }
      return sections.map((section) => [
        entry.name,
        entry.code,
        section.name,
        section.sectionCode,
        entry.managementLevel,
        section.length,
        formatRiverSectionAdministrativeDivision(entry, section),
        entry.imageName,
      ])
    })
    fileName = '河流名录_BT-2026.12.csv'
  } else if (currentTab.value === 'lake') {
    headers = [
      '湖泊名称',
      '湖泊编号',
      '湖片名称',
      '湖片编号',
      '管理级别',
      '湖泊面积',
      '行政区划',
      '湖泊图片',
    ]
    rows = filteredEntries.value.flatMap((entry) => {
      const sections = getVisibleLakeSections(entry)
      if (!sections.length) {
        return [
          [
            entry.name,
            entry.code,
            entry.sectionName ?? '',
            entry.sectionCode,
            entry.managementLevel,
            formatLakeArea(entry.length),
            formatAdministrativeDivision(entry.division),
            entry.imageName,
          ],
        ]
      }
      return sections.map((section) => [
        entry.name,
        entry.code,
        section.name,
        section.sectionCode,
        entry.managementLevel,
        section.area,
        formatAdministrativeDivision(entry.division),
        entry.imageName,
      ])
    })
    fileName = '湖泊名录_BT-2026.12.csv'
  } else {
    headers = [
      '水库名称',
      '注册登记号',
      '水库类型',
      '水库库容',
      '行政区划',
      '是否具有防洪任务',
      '供水水源',
      '联调水库',
      '水库监测数据',
    ]
    rows = filteredReservoirDirectoryEntries.value.map((entry) => [
      entry.name,
      entry.registrationNo,
      entry.topography,
      entry.capacity,
      formatAdministrativeDivision(entry.division),
      entry.floodControlTask ? '是' : '否',
      entry.waterSupplySource,
      entry.linkedReservoir,
      `水位 ${entry.monitoring.waterLevel}；库容 ${entry.monitoring.storage}；进库流量 ${entry.monitoring.inflow}；出库流量 ${entry.monitoring.outflow}`,
    ])
    fileName = '水库名录_BT-2026.12.csv'
  }

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
    .join('\r\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
  showToast('名录表已导出')
}
</script>

<template>
  <section class="directory-page" @keydown.esc.window="previewImage = null">
    <div class="directory-layout">
      <AdministrativeDivisionTree
        v-model="administrativeFilter"
        class="directory-division-tree"
        :regions="currentAdministrativeRegions"
      />

      <div class="directory-surface">
      <div class="statistics-grid">
        <article class="statistics-panel river-panel">
          <header class="metric-chart-head">
            <div>
              <small>按管理级别统计</small>
              <span>{{ riverStats.length }} 个级别 · 35 条河流 / 996 段河段</span>
            </div>
            <strong>35<em>条</em></strong>
          </header>

          <div class="level-stat-list">
            <div v-for="item in riverStats" :key="item.level" class="level-stat-row">
              <span class="level-marker" :class="`marker-${item.level}`"></span>
              <span>{{ item.level }}</span>
              <p>
                <strong>{{ item.rivers }}</strong> 条，<em>{{ item.sections }}</em> 段
              </p>
            </div>
          </div>

        </article>

        <article class="statistics-panel lake-panel">
          <header class="metric-chart-head">
            <div>
              <small>湖泊与湖片统计</small>
              <span>{{ lakeStats.lakes }} 个湖泊 · {{ lakeStats.sections }} 个湖片</span>
            </div>
            <strong>{{ lakeStats.total }}<em>项</em></strong>
          </header>

          <div class="lake-chart-wrap">
            <div
              class="lake-donut"
              :style="{ background: lakeStats.background }"
              aria-label="按管理级别统计湖泊与湖片"
            >
              <div class="donut-center">
                <strong>{{ lakeStats.total }}</strong>
                <span>湖泊与湖片</span>
              </div>
            </div>
            <div class="lake-legend">
              <span
                v-for="item in lakeStats.levels"
                :key="item.level"
                class="lake-legend-item"
              >
                <i class="legend-dot" :style="{ backgroundColor: item.color }"></i>
                <b>{{ item.label }}</b>
                <strong>{{ item.count }}</strong>
              </span>
            </div>
          </div>

        </article>

        <article class="statistics-panel reservoir-panel">
          <header class="metric-chart-head">
            <div>
              <small>
                {{ reservoirStatDimension === 'type' ? '按水库类型统计' : '按行政区划统计' }}
              </small>
              <span>{{ reservoirDimensionSubtitle }}</span>
            </div>
            <strong>{{ filteredReservoirs.length }}<em>座</em></strong>
          </header>

          <div class="reservoir-stat-controls">
            <div class="reservoir-dimension-toggle" role="tablist" aria-label="水库统计维度">
              <button
                type="button"
                role="tab"
                :aria-selected="reservoirStatDimension === 'type'"
                :class="{ active: reservoirStatDimension === 'type' }"
                @click="reservoirStatDimension = 'type'"
              >
                按类型
              </button>
              <button
                type="button"
                role="tab"
                :aria-selected="reservoirStatDimension === 'division'"
                :class="{ active: reservoirStatDimension === 'division' }"
                @click="reservoirStatDimension = 'division'"
              >
                按行政区划
              </button>
            </div>
            <div class="reservoir-filter-actions">
              <select v-model="floodControlFilter" aria-label="是否具备防洪任务">
                <option>有防洪任务</option>
                <option>无防洪任务</option>
              </select>
            </div>
          </div>

          <div class="reservoir-chart-viewport">
            <div
              class="bar-chart"
              :style="{ minWidth: `${reservoirChartMinWidth}px` }"
              :aria-label="
                reservoirStatDimension === 'type' ? '水库类型数量统计图' : '水库行政区划数量统计图'
              "
            >
              <div class="bar-axis">
                <span v-for="tick in reservoirScaleTicks" :key="tick">{{ tick }}</span>
              </div>
              <div class="bar-plot">
                <div class="grid-lines" aria-hidden="true">
                  <span v-for="line in reservoirScaleLines" :key="line"></span>
                </div>
                <div
                  class="bar-series"
                  :style="{
                    gridTemplateColumns: `repeat(${activeReservoirStats.length}, minmax(0, 1fr))`,
                  }"
                >
                  <div
                    v-for="(item, index) in activeReservoirStats"
                    :key="item.key"
                    class="bar-column"
                    :style="{
                      height: barHeight(item.count),
                      background: reservoirBarColor(index),
                    }"
                  >
                    <b :style="{ color: reservoirBarColor(index) }">{{ item.count }}</b>
                    <span></span>
                  </div>
                </div>
                <div
                  class="bar-labels"
                  :style="{
                    gridTemplateColumns: `repeat(${activeReservoirStats.length}, minmax(0, 1fr))`,
                  }"
                >
                  <span v-for="item in activeReservoirStats" :key="item.key" :title="item.label">
                    {{ item.label }}
                  </span>
                </div>
              </div>
            </div>
          </div>

        </article>
      </div>

      <div class="directory-list-card">
        <div class="list-toolbar">
          <div class="directory-tabs" role="tablist" aria-label="河湖库类型">
            <button
              type="button"
              role="tab"
              :aria-selected="currentTab === 'river'"
              :class="{ active: currentTab === 'river' }"
              @click="setTab('river')"
            >
              河流名录
              <span>{{ rivers.length }}</span>
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="currentTab === 'lake'"
              :class="{ active: currentTab === 'lake' }"
              @click="setTab('lake')"
            >
              湖泊名录
              <span>{{ lakes.length }}</span>
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="currentTab === 'reservoir'"
              :class="{ active: currentTab === 'reservoir' }"
              @click="setTab('reservoir')"
            >
              水库名录
              <span>{{ reservoirEntries.length }}</span>
            </button>
          </div>

          <div class="list-actions">
            <label class="directory-search">
              <SearchIcon />
              <input v-model="searchText" type="search" :placeholder="searchPlaceholder" aria-label="搜索河湖库名录" />
            </label>
            <select
              v-if="currentTab !== 'reservoir'"
              v-model="levelFilter"
              class="level-filter"
              aria-label="按管理级别筛选"
            >
              <option v-for="level in managementLevels" :key="level" :value="level">{{ level }}</option>
            </select>
            <button type="button" class="list-query-action" @click="applyFilters">
              查询
            </button>
            <button type="button" class="list-reset-action" @click="resetFilters">
              重置
            </button>
            <button type="button" class="secondary-action" @click="exportDirectory">
              <ExportIcon />
              导出名录表
            </button>
          </div>
        </div>

        <div class="table-scroll">
          <table
            class="directory-table"
            :class="{
              'river-table': currentTab === 'river',
              'lake-table': currentTab === 'lake',
              'reservoir-table': currentTab === 'reservoir',
            }"
          >
            <thead>
              <tr v-if="currentTab === 'river'">
                <th class="directory-index">序号</th>
                <th>河流名称 / 编码</th>
                <th>河段名称</th>
                <th>河段编码</th>
                <th>管理级别</th>
                <th>河流（段）长</th>
                <th>行政区划</th>
                <th>图片</th>
              </tr>
              <tr v-else-if="currentTab === 'lake'">
                <th class="directory-index">序号</th>
                <th>湖泊名称 / 编号</th>
                <th>湖片名称</th>
                <th>湖片编号</th>
                <th>管理级别</th>
                <th>湖泊面积</th>
                <th>行政区划</th>
                <th>湖泊图片</th>
              </tr>
              <tr v-else>
                <th class="directory-index">序号</th>
                <th>水库名称</th>
                <th>注册登记号</th>
                <th>水库类型</th>
                <th>水库库容</th>
                <th>行政区划</th>
                <th>是否具有防洪任务</th>
                <th>供水水源</th>
                <th>联调水库</th>
                <th>水库监测数据</th>
              </tr>
            </thead>
            <tbody>
              <template v-if="currentTab === 'river'">
                <template v-for="(entry, entryIndex) in paginatedEntries" :key="entry.id">
                  <tr
                    class="river-main-row"
                    :class="{ 'is-expanded': isRiverExpanded(entry.id) }"
                    @click="toggleRiverSections(entry.id)"
                  >
                    <td class="directory-index">{{ rowNumber(entryIndex) }}</td>
                    <td>
                      <div class="river-tree-title">
                        <button
                          type="button"
                          class="river-expand-trigger"
                          :aria-expanded="isRiverExpanded(entry.id)"
                          @click.stop="toggleRiverSections(entry.id)"
                        >
                          <ChevronDownIcon :class="{ open: isRiverExpanded(entry.id) }" />
                          <span class="river-name-copy">
                            <strong>{{ entry.name }}</strong>
                            <small class="directory-code">{{ entry.code }}</small>
                          </span>
                        </button>
                      </div>
                    </td>
                    <td>
                      <span class="river-section-summary">
                        {{ getVisibleRiverSections(entry).length }} 个河段
                      </span>
                    </td>
                    <td class="river-parent-placeholder"></td>
                    <td>
                      <span class="level-tag" :class="`level-${entry.managementLevel}`">
                        {{ entry.managementLevel }}
                      </span>
                    </td>
                    <td>{{ entry.profile?.totalLength ?? entry.length }}</td>
                    <td>
                      <span class="river-administrative-divisions">
                        <span
                          v-for="division in getRiverAdministrativeDivisions(entry)"
                          :key="`${entry.id}-${division}`"
                        >
                          {{ division }}
                        </span>
                      </span>
                    </td>
                    <td class="river-parent-placeholder"></td>
                  </tr>

                  <template v-if="isRiverExpanded(entry.id)">
                    <tr
                      v-for="(section, sectionIndex) in getVisibleRiverSections(entry)"
                      :key="section.id"
                      class="river-section-row"
                    >
                      <td class="directory-index directory-child-index">
                        {{ childRowNumber(entryIndex, sectionIndex) }}
                      </td>
                      <td>
                        <span class="river-section-parent">
                          <span class="river-section-parent-name">{{ entry.name }}</span>
                          <small class="directory-code">{{ entry.code }}</small>
                        </span>
                      </td>
                      <td>
                        <span class="river-section-name">
                          <strong>{{ section.name }}</strong>
                          <small>河段长：{{ section.chief }}</small>
                        </span>
                      </td>
                      <td class="mono">{{ section.sectionCode }}</td>
                      <td>
                        <span
                          class="section-level-tag"
                          :class="`level-${entry.managementLevel}`"
                        >
                          {{ entry.managementLevel }}
                        </span>
                      </td>
                      <td>{{ section.length }}</td>
                      <td class="river-section-administrative-division">
                        {{ formatRiverSectionAdministrativeDivision(entry, section) }}
                      </td>
                      <td>
                        <button
                          v-if="entry.image"
                          type="button"
                          class="directory-image-thumb"
                          :aria-label="`预览${entry.name}实景图片`"
                          @click.stop="openImagePreview(entry)"
                        >
                          <img :src="entry.image" :alt="`${entry.name}实景图片`" loading="lazy" />
                        </button>
                        <span v-else class="river-parent-placeholder"></span>
                      </td>
                    </tr>
                    <tr v-if="!getVisibleRiverSections(entry).length">
                      <td colspan="8" class="river-section-empty">
                        当前管理级别下暂无河段
                      </td>
                    </tr>
                  </template>
                </template>
              </template>
              <template v-else-if="currentTab === 'lake'">
                <template v-for="(entry, entryIndex) in paginatedEntries" :key="entry.id">
                  <tr
                    class="lake-main-row"
                    :class="{ 'is-expanded': isLakeExpanded(entry.id) }"
                    @click="toggleLakeSections(entry.id)"
                  >
                    <td class="directory-index">{{ rowNumber(entryIndex) }}</td>
                    <td>
                      <div class="lake-tree-title">
                        <button
                          type="button"
                          class="lake-expand-trigger"
                          :aria-expanded="isLakeExpanded(entry.id)"
                          @click.stop="toggleLakeSections(entry.id)"
                        >
                          <ChevronDownIcon :class="{ open: isLakeExpanded(entry.id) }" />
                          <span class="lake-name-copy">
                            <strong>{{ entry.name }}</strong>
                            <small class="directory-code">{{ entry.code }}</small>
                          </span>
                        </button>
                      </div>
                    </td>
                    <td>
                      <span class="lake-section-summary">
                        {{ getVisibleLakeSections(entry).length }} 个湖片
                      </span>
                    </td>
                    <td class="lake-parent-placeholder"></td>
                    <td>
                      <span class="level-tag" :class="`level-${entry.managementLevel}`">
                        {{ entry.managementLevel }}
                      </span>
                    </td>
                    <td>{{ formatLakeArea(entry.length) }}</td>
                    <td>{{ formatAdministrativeDivisionLeaf(entry.division) }}</td>
                    <td class="lake-parent-placeholder"></td>
                  </tr>

                  <template v-if="isLakeExpanded(entry.id)">
                    <tr
                      v-for="(section, sectionIndex) in getVisibleLakeSections(entry)"
                      :key="section.id"
                      class="lake-section-row"
                    >
                      <td class="directory-index directory-child-index">
                        {{ childRowNumber(entryIndex, sectionIndex) }}
                      </td>
                      <td class="lake-tree-child-cell">
                        <span class="lake-section-parent">
                          <span class="lake-section-parent-name">{{ entry.name }}</span>
                          <small class="directory-code">{{ entry.code }}</small>
                        </span>
                      </td>
                      <td>
                        <span class="lake-section-name">
                          <strong>{{ section.name }}</strong>
                          <small>湖片长：{{ section.chief }}</small>
                        </span>
                      </td>
                      <td class="mono">{{ section.sectionCode }}</td>
                      <td>
                        <span
                          class="section-level-tag"
                          :class="`level-${entry.managementLevel}`"
                        >
                          {{ entry.managementLevel }}
                        </span>
                      </td>
                      <td>{{ section.area }}</td>
                      <td>{{ formatAdministrativeDivisionLeaf(entry.division) }}</td>
                      <td>
                        <button
                          v-if="entry.image"
                          type="button"
                          class="directory-image-thumb"
                          :aria-label="`预览${entry.name}实景图片`"
                          @click.stop="openImagePreview(entry)"
                        >
                          <img :src="entry.image" :alt="`${entry.name}实景图片`" loading="lazy" />
                        </button>
                        <span v-else class="lake-parent-placeholder"></span>
                      </td>
                    </tr>
                    <tr v-if="!getVisibleLakeSections(entry).length">
                      <td colspan="8" class="lake-section-empty">
                        当前管理级别下暂无湖片
                      </td>
                    </tr>
                  </template>
                </template>
              </template>
              <template v-else>
                <tr v-for="(entry, index) in paginatedReservoirEntries" :key="entry.id">
                  <td class="directory-index">{{ rowNumber(index) }}</td>
                  <td>
                    <button type="button" class="name-link">{{ entry.name }}</button>
                  </td>
                  <td class="mono">{{ entry.registrationNo }}</td>
                  <td>
                    <span class="terrain-tag" :class="`terrain-${entry.topography}`">
                      {{ entry.topography }}
                    </span>
                  </td>
                  <td>{{ entry.capacity }}</td>
                  <td>{{ formatAdministrativeDivisionLeaf(entry.division) }}</td>
                  <td>
                    <span class="flood-task" :class="{ enabled: entry.floodControlTask }">
                      {{ entry.floodControlTask ? '是' : '否' }}
                    </span>
                  </td>
                  <td>{{ entry.waterSupplySource }}</td>
                  <td class="linked-reservoir">{{ entry.linkedReservoir }}</td>
                  <td>
                    <span class="reservoir-monitoring">
                      <span><i>水位</i>{{ entry.monitoring.waterLevel }}</span>
                      <span><i>库容</i>{{ entry.monitoring.storage }}</span>
                      <span><i>进库</i>{{ entry.monitoring.inflow }}</span>
                      <span><i>出库</i>{{ entry.monitoring.outflow }}</span>
                    </span>
                  </td>
                </tr>
              </template>
              <tr v-if="!activeFilteredCount">
                <td
                  :colspan="currentTab === 'reservoir' ? 10 : 9"
                  class="empty-table"
                >
                  未找到匹配的名录数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="table-footer">
          <span>数据来源：兵团河湖长制基础信息库</span>
          <div class="table-pagination" aria-label="名录分页">
            <span>共 {{ activeFilteredCount }} 条</span>
            <button
              type="button"
              class="page-step"
              aria-label="上一页"
              :disabled="currentPage <= 1"
              @click="currentPage -= 1"
            >
              <ChevronLeftIcon />
            </button>
            <button
              v-for="page in pageNumbers"
              :key="page"
              type="button"
              class="page-number"
              :class="{ active: currentPage === page }"
              :aria-label="`第 ${page} 页`"
              :aria-current="currentPage === page ? 'page' : undefined"
              @click="currentPage = page"
            >
              {{ page }}
            </button>
            <button
              type="button"
              class="page-step"
              aria-label="下一页"
              :disabled="currentPage >= totalPages"
              @click="currentPage += 1"
            >
              <ChevronRightIcon />
            </button>
          </div>
        </div>
      </div>
      </div>
    </div>

    <div v-if="toastText" class="toast-message">{{ toastText }}</div>

    <div
      v-if="previewImage"
      class="image-preview-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="previewImage.title"
      @click.self="previewImage = null"
    >
      <div class="image-preview-dialog app-dialog">
        <button
          type="button"
          class="image-preview-close"
          aria-label="关闭图片预览"
          @click="previewImage = null"
        >
          <CloseIcon />
        </button>
        <img :src="previewImage.src" :alt="previewImage.title" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.directory-page {
  position: relative;
  min-height: 100%;
  padding: 20px;
  background:
    linear-gradient(90deg, rgba(0, 103, 125, 0.035) 1px, transparent 1px),
    linear-gradient(rgba(0, 103, 125, 0.035) 1px, transparent 1px),
    var(--water-canvas);
  background-size: 22px 22px;
}

.directory-layout {
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr);
  align-items: start;
  gap: 12px;
}

.directory-division-tree {
  position: sticky;
  top: 0;
  height: calc(100vh - 130px);
  min-height: 520px;
  max-height: 900px;
}

.directory-surface {
  display: flex;
  min-width: 0;
  flex-direction: column;
  min-height: calc(100vh - 130px);
}

.secondary-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: #304149;
  background: #fff;
  font-size: 14px;
  font-weight: 600;
}

.secondary-action:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.statistics-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  min-height: 252px;
  margin-bottom: 14px;
}

.statistics-panel {
  display: flex;
  min-width: 0;
  min-height: 252px;
  overflow: hidden;
  flex-direction: column;
  padding: 12px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  background: #fff;
}

.metric-chart-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid #dcecf1;
}

.metric-chart-head > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.metric-chart-head small {
  color: #29454e;
  font-size: 11px;
  font-weight: 650;
}

.metric-chart-head span {
  overflow: hidden;
  color: #76878e;
  font-size: 8px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.metric-chart-head > strong {
  flex: 0 0 auto;
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 18px;
  font-weight: 650;
  line-height: 1;
}

.metric-chart-head em {
  margin-left: 2px;
  color: #61757d;
  font-family: inherit;
  font-size: 8px;
  font-style: normal;
}

.level-stat-list {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  justify-content: flex-start;
  padding: 3px 2px 0;
}

.level-stat-row {
  display: grid;
  flex: 1;
  grid-template-columns: 8px 1fr auto;
  align-items: center;
  gap: 10px;
  min-height: 38px;
  border-bottom: 1px dashed #dcebf0;
  color: #53636a;
  font-size: 11px;
}

.level-stat-row:last-child {
  border-bottom: 0;
}

.level-marker {
  width: 3px;
  height: 18px;
  border-radius: 2px;
  background: #8fc2cb;
}

.marker-兵团级 {
  background: #00677d;
}

.marker-师级 {
  background: #2790a5;
}

.marker-团级 {
  background: #58a9b8;
}

.marker-连级 {
  background: #91c6ce;
}

.level-stat-row p {
  margin: 0;
  color: #4f6067;
  font-size: 10px;
  text-align: right;
}

.level-stat-row strong,
.level-stat-row em {
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-style: normal;
  font-weight: 650;
}

.level-stat-row strong {
  color: var(--water-primary);
  font-size: 16px;
}

.level-stat-row em {
  color: #55727b;
  font-size: 12px;
}

.lake-chart-wrap {
  display: grid;
  grid-template-columns: minmax(72px, 0.85fr) minmax(96px, 1fr);
  flex: 1;
  align-items: center;
  gap: 8px;
  min-height: 0;
  padding: 10px 2px 0;
}

.lake-donut {
  position: relative;
  display: grid;
  width: min(86px, 100%);
  aspect-ratio: 1;
  place-items: center;
  justify-self: center;
  border-radius: 50%;
  box-shadow: 0 7px 18px rgba(47, 138, 245, 0.1);
}

.lake-donut::after {
  position: absolute;
  width: 61%;
  height: 61%;
  border-radius: 50%;
  content: "";
  background: #fff;
  box-shadow: inset 0 0 0 1px #e4edf0;
}

.donut-center {
  z-index: 1;
  display: flex;
  align-items: center;
  flex-direction: column;
  color: #6d7d83;
}

.donut-center strong {
  color: #1e3b44;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 18px;
  line-height: 1;
}

.donut-center span {
  margin-top: 3px;
  font-size: 8px;
}

.lake-legend {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  min-width: 0;
  align-items: center;
  gap: 7px 10px;
  color: #5d6d74;
  font-size: 9px;
}

.lake-legend-item {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.lake-legend-item b {
  overflow: hidden;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lake-legend-item strong {
  min-width: 20px;
  padding: 1px 5px;
  border-radius: 9px;
  color: #365b65;
  background: #edf5f7;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  text-align: center;
}

.reservoir-stat-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 8px 0;
  border-bottom: 1px solid var(--water-line-soft);
}

.reservoir-dimension-toggle {
  display: flex;
  min-width: 0;
  padding: 2px;
  border: 1px solid #d1dee3;
  border-radius: 4px;
  background: #f4f8f9;
}

.reservoir-dimension-toggle button {
  min-width: 0;
  height: 26px;
  padding: 0 8px;
  border: 0;
  border-radius: 3px;
  color: #65777e;
  background: transparent;
  font-size: 9px;
  white-space: nowrap;
}

.reservoir-dimension-toggle button.active {
  color: var(--water-primary);
  background: #fff;
  box-shadow: 0 2px 6px rgba(31, 82, 94, 0.1);
  font-weight: 650;
}

.reservoir-filter-actions {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 5px;
}

.reservoir-filter-actions select {
  min-width: 0;
  height: 28px;
  padding: 0 5px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  outline: none;
  color: #34464d;
  background: #fff;
  font-size: 9px;
}

.reservoir-filter-actions select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.12);
}

.reservoir-chart-viewport {
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  overflow-y: hidden;
}

.bar-chart {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  flex: 1;
  min-height: 108px;
  height: 100%;
  gap: 4px;
  padding: 10px 2px 4px 0;
}

.bar-axis {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-direction: column;
  padding-bottom: 20px;
  color: #7d8b91;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 8px;
  text-align: right;
}

.bar-plot {
  position: relative;
  min-width: 0;
  height: 100%;
  min-height: 96px;
  border-bottom: 1px solid #8d9da4;
}

.grid-lines {
  position: absolute;
  inset: 0 0 20px;
  display: flex;
  justify-content: space-between;
  flex-direction: column;
  pointer-events: none;
}

.grid-lines span {
  width: 100%;
  border-top: 1px solid #dce6ea;
}

.grid-lines span:first-child {
  border-top-color: #b8c8ce;
}

.bar-series {
  position: absolute;
  inset: 0 2px 20px;
  display: grid;
  align-items: end;
  gap: 8px;
}

.bar-column {
  position: relative;
  width: min(30px, 70%);
  min-height: 1px;
  justify-self: center;
  border-radius: 3px 3px 0 0;
  background: #2f8af5;
  box-shadow: 0 4px 10px rgba(47, 138, 245, 0.13);
  transition: height 180ms ease;
}

.bar-column b {
  position: absolute;
  top: -15px;
  left: 50%;
  color: #2f8af5;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  font-weight: 600;
  transform: translateX(-50%);
}

.bar-column > span {
  position: absolute;
  inset: 0;
  border: 1px solid rgba(0, 103, 125, 0.17);
  border-radius: inherit;
}

.bar-labels {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  display: grid;
  color: #5f7077;
  font-size: 9px;
  text-align: center;
}

.bar-labels span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.directory-list-card {
  overflow: hidden;
  border: 0;
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 5px 18px rgba(20, 55, 67, 0.04);
}

.list-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--water-line-soft);
}

.directory-tabs {
  display: flex;
  flex: 0 0 auto;
  gap: 6px;
}

.directory-tabs button {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 34px;
  padding: 0 12px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: #36545d;
  background: #f1f8fa;
  font-size: 14px;
  font-weight: 600;
}

.directory-tabs button span {
  display: grid;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  place-items: center;
  border-radius: 9px;
  color: var(--water-primary);
  background: #fff;
  font-family: "Cascadia Mono", monospace;
  font-size: 11px;
}

.directory-tabs button.active {
  border-color: var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.directory-tabs button.active span {
  color: var(--water-primary);
}

.list-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.directory-search {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 250px;
  height: 34px;
  padding: 0 9px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: #697981;
  background: #f5fafb;
}

.directory-search:focus-within,
.level-filter:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.12);
}

.directory-search svg {
  flex: 0 0 16px;
  font-size: 16px;
}

.directory-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 14px;
}

.level-filter {
  height: 34px;
  padding: 0 9px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  outline: none;
  color: #33444b;
  background: #f5fafb;
  font-size: 14px;
}

.list-query-action,
.list-reset-action {
  height: 34px;
  padding: 0 13px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.list-query-action {
  border-color: var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.list-query-action:hover {
  border-color: var(--water-primary-hover);
  background: var(--water-primary-hover);
}

.list-reset-action {
  color: #5f737a;
  background: #f5fafb;
}

.list-reset-action:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #fff;
}

.table-scroll {
  min-height: 360px;
  overflow-x: auto;
}

.directory-table {
  width: 100%;
  min-width: 1000px;
  border-collapse: collapse;
  table-layout: fixed;
}

.directory-table.river-table {
  min-width: 1100px;
}

.directory-table.river-table th:nth-child(1) {
  width: 62px;
}

.directory-table.river-table th:nth-child(2) {
  width: 265px;
}

.directory-table.river-table th:nth-child(3) {
  width: 160px;
}

.directory-table.river-table th:nth-child(4) {
  width: 135px;
}

.directory-table.river-table th:nth-child(5) {
  width: 80px;
}

.directory-table.river-table th:nth-child(6) {
  width: 95px;
}

.directory-table.river-table th:nth-child(7) {
  width: 145px;
}

.directory-table.river-table th:nth-child(8) {
  width: 140px;
}

.river-administrative-divisions {
  display: inline;
  color: #40545b;
  font-size: 12px;
  line-height: 1.5;
  overflow-wrap: anywhere;
}

.river-administrative-divisions > span + span::before {
  content: "、";
}

.river-section-administrative-division {
  color: #40545b;
  font-size: 12px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.directory-table th {
  height: 52px;
  padding: 0 8px;
  border-bottom: 1px solid var(--water-line);
  color: #53636a;
  background: #eaf5f8;
  font-size: 14px;
  font-weight: 600;
  text-align: left;
  line-height: 1.25;
  white-space: normal;
}

.directory-table td {
  height: 58px;
  padding: 7px 8px;
  border-bottom: 1px solid #dce7ec;
  color: #2e3f46;
  background: #fff;
  font-size: 14px;
  vertical-align: middle;
}

.directory-table tr:hover td {
  background: #f4fafb;
}

.directory-table th:nth-child(1) {
  width: 62px;
}

.directory-table th:nth-child(2) {
  width: 125px;
}

.directory-table th:nth-child(3) {
  width: 120px;
}

.directory-table th:nth-child(4) {
  width: 125px;
}

.directory-table th:nth-child(5) {
  width: 65px;
}

.directory-table th:nth-child(6) {
  width: 180px;
}

.directory-table th:nth-child(7) {
  width: 125px;
}

.directory-table th:nth-child(8) {
  width: 95px;
}

.directory-table th:nth-child(9) {
  width: 105px;
}

.directory-table.lake-table {
  min-width: 1100px;
}

.lake-table th:nth-child(1) {
  width: 62px;
}

.lake-table th:nth-child(2) {
  width: 265px;
}

.lake-table th:nth-child(3) {
  width: 160px;
}

.lake-table th:nth-child(4) {
  width: 135px;
}

.lake-table th:nth-child(5) {
  width: 80px;
}

.lake-table th:nth-child(6) {
  width: 95px;
}

.lake-table th:nth-child(7) {
  width: 145px;
}

.lake-table th:nth-child(8) {
  width: 140px;
}

.directory-table.reservoir-table {
  min-width: 1700px;
}

.reservoir-table th:nth-child(1) {
  width: 62px;
}

.reservoir-table th:nth-child(2) {
  width: 180px;
}

.reservoir-table th:nth-child(3) {
  width: 150px;
}

.reservoir-table th:nth-child(4) {
  width: 90px;
}

.reservoir-table th:nth-child(5) {
  width: 120px;
}

.reservoir-table th:nth-child(6) {
  width: 145px;
}

.reservoir-table th:nth-child(7) {
  width: 120px;
}

.reservoir-table th:nth-child(8) {
  width: 150px;
}

.reservoir-table th:nth-child(9) {
  width: 240px;
}

.reservoir-table th:nth-child(10) {
  width: 430px;
}

.reservoir-table td {
  height: 78px;
}

.directory-table td:nth-child(2) {
  position: relative;
}

.directory-table td:nth-child(2) small {
  display: block;
  margin-top: 2px;
  color: #87949a;
  font-size: 10px;
}

.directory-index {
  color: #83949a !important;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px !important;
  text-align: center !important;
}

.directory-child-index {
  color: #95a4aa !important;
  font-size: 10px !important;
}

.name-link {
  padding: 0;
  border: 0;
  color: #183038;
  background: transparent;
  font-size: 14px;
  font-weight: 600;
}

.name-link:hover {
  color: var(--water-primary);
}

.river-section-row td,
.lake-section-row td {
  height: 54px;
  border-bottom-color: #e3edef;
  background: #f7fbfc;
  color: #40545b;
  font-size: 12px;
  line-height: 1.4;
}

.river-section-row:hover td,
.lake-section-row:hover td {
  background: #edf7fa;
}

.river-section-name,
.lake-section-name {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.river-section-name strong,
.lake-section-name strong {
  overflow: hidden;
  color: #263c43;
  font-size: 13px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-section-name small,
.lake-section-name small {
  color: #7b898f;
  font-size: 10px;
}

.river-section-parent {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  flex-direction: column;
  gap: 2px;
}

.river-section-parent-name {
  overflow: hidden;
  color: #52686f;
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lake-tree-child-cell {
  padding-left: 32px !important;
}

.lake-section-parent-name {
  display: block;
  overflow: hidden;
  color: #52686f;
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lake-section-parent {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  flex-direction: column;
  gap: 2px;
}

.directory-code {
  overflow: hidden;
  color: #7f8f95;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-section-empty,
.lake-section-empty {
  height: 70px !important;
  color: #7b898f !important;
  background: #f7fbfc !important;
  font-size: 12px !important;
  text-align: center;
}

.river-main-row,
.lake-main-row {
  cursor: pointer;
}

.river-main-row.is-expanded td,
.lake-main-row.is-expanded td {
  border-bottom-color: #c8e0e6;
  background: #edf7fa;
}

.river-tree-title,
.lake-tree-title {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 6px;
}

.river-expand-trigger,
.lake-expand-trigger {
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: center;
  gap: 8px;
  padding: 0;
  border: 0;
  color: #183038;
  background: transparent;
  text-align: left;
}

.river-expand-trigger > svg,
.lake-expand-trigger > svg {
  flex: 0 0 18px;
  color: var(--water-primary);
  font-size: 16px;
  transition: transform 160ms ease;
}

.river-expand-trigger > svg.open,
.lake-expand-trigger > svg.open {
  transform: rotate(180deg);
}

.river-name-copy,
.lake-name-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.river-name-copy strong,
.lake-name-copy strong {
  overflow: hidden;
  font-size: 14px;
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.river-section-summary,
.lake-section-summary {
  display: inline-flex;
  min-height: 24px;
  align-items: center;
  padding: 2px 8px;
  border: 1px solid #cfe4e9;
  border-radius: 12px;
  color: #3d6c77;
  background: #f1f9fa;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.river-parent-placeholder,
.lake-parent-placeholder {
  color: #9aa8ad !important;
}

.river-section-count {
  display: inline-flex;
  align-items: baseline;
  gap: 3px;
  padding: 0;
  border: 0;
  color: var(--water-primary);
  background: transparent;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 20px;
  font-weight: 650;
}

.river-section-count small {
  color: #62767e;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
  font-size: 11px;
  font-weight: 500;
}

.level-composition {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.level-composition span,
.section-level-tag {
  display: inline-flex;
  min-height: 22px;
  align-items: center;
  justify-content: center;
  padding: 1px 7px;
  border-radius: 11px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.river-segments-row {
  cursor: default;
}

.river-segments-row td,
.river-segments-row:hover td {
  height: auto;
  padding: 0;
  border-bottom: 1px solid #bddbe3;
  background: #f1f9fb;
}

.river-segment-panel {
  margin: 0 12px 12px;
  padding: 14px 16px 13px;
  border-left: 3px solid var(--water-primary);
  background: #f8fcfd;
  box-shadow: inset 0 1px 0 rgba(0, 103, 125, 0.08);
}

.segment-panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.segment-panel-title {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.segment-panel-title strong {
  color: #183038;
  font-size: 14px;
}

.segment-panel-title span {
  color: #718188;
  font-size: 11px;
}

.segment-level-tabs {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 5px;
}

.segment-level-tabs button {
  display: inline-flex;
  min-height: 27px;
  align-items: center;
  gap: 4px;
  padding: 0 9px;
  border: 1px solid #c7d7dc;
  border-radius: 14px;
  color: #52666d;
  background: #fff;
  font-size: 11px;
}

.segment-level-tabs button b {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px;
}

.segment-level-tabs button:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.segment-level-tabs button.active {
  border-color: var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.segment-level-tabs button.active b {
  color: #fff;
}

.segment-list {
  margin-top: 12px;
  overflow: hidden;
  border: 1px solid #d7e6ea;
  border-radius: 4px;
  background: #fff;
}

.segment-list-head,
.segment-list-row {
  display: grid;
  grid-template-columns: minmax(200px, 1.45fr) 160px 100px 90px 90px;
  align-items: center;
  gap: 10px;
}

.segment-list-head {
  min-height: 36px;
  padding: 0 12px;
  color: #53636a;
  background: #eaf5f8;
  font-size: 11px;
  font-weight: 600;
}

.segment-list-row {
  min-height: 52px;
  padding: 8px 12px;
  border-top: 1px solid #e0ecef;
  color: #304149;
  font-size: 12px;
}

.segment-list-row:hover {
  background: #f4fafb;
}

.segment-name {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.segment-name strong {
  overflow: hidden;
  font-size: 13px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.segment-name small {
  overflow: hidden;
  color: #7b898f;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.segment-list-row .mono {
  overflow: hidden;
  font-size: 11px;
  text-overflow: ellipsis;
}

.segment-empty {
  margin-top: 12px;
  padding: 28px 12px;
  border: 1px dashed #cadde2;
  color: #7b898f;
  background: #fff;
  font-size: 12px;
  text-align: center;
}

.segment-panel-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 10px;
  color: #79898f;
  font-size: 10px;
}

.mono {
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 14px;
  white-space: nowrap;
}

.terrain-tag,
.flood-task {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 24px;
  padding: 2px 8px;
  border: 1px solid rgba(0, 103, 125, 0.16);
  border-radius: 12px;
  color: var(--water-primary);
  background: var(--water-primary-soft);
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.terrain-tag.terrain-山区 {
  color: #6b5b2c;
  background: #fbf5e6;
  border-color: #eadcb4;
}

.terrain-tag.terrain-平原 {
  color: #2f6f70;
  background: #eaf7f7;
  border-color: #c4e4e4;
}

.flood-task {
  color: #65767d;
  background: #f2f5f6;
  border-color: #d8e1e4;
}

.flood-task.enabled {
  color: #1f7a52;
  background: #edf8f2;
  border-color: #c9e7d7;
}

.linked-reservoir {
  color: #4e646c;
  font-size: 11px;
  line-height: 1.45;
}

.reservoir-monitoring {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px 14px;
  color: #344b53;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
}

.reservoir-monitoring span {
  display: flex;
  align-items: baseline;
  gap: 5px;
  white-space: nowrap;
}

.reservoir-monitoring i {
  color: #72858c;
  font-family: "Microsoft YaHei", "PingFang SC", sans-serif;
  font-style: normal;
}

.directory-image-thumb {
  display: block;
  width: 76px;
  height: 40px;
  padding: 0;
  overflow: hidden;
  border: 1px solid #c8dde3;
  border-radius: 4px;
  background: #edf6f8;
  cursor: zoom-in;
}

.directory-image-thumb img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.directory-image-thumb:hover,
.directory-image-thumb:focus-visible {
  border-color: var(--water-primary);
  outline: 0;
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.14);
}

.river-section-row .directory-image-thumb {
  width: 68px;
  height: 36px;
}

.level-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 60px;
  height: 28px;
  padding: 0 8px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
}

.level-兵团级 {
  color: #9d3f58;
  background: #ffe1e9;
}

.level-师级 {
  color: #286b9d;
  background: #dff1ff;
}

.level-团级 {
  color: #8a6520;
  background: #fff0bd;
}

.level-连级 {
  color: #27704f;
  background: #dcf6e7;
}

.map-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: 0;
  color: var(--water-primary);
  background: transparent;
  font-size: 14px;
  white-space: nowrap;
}

.map-link:hover {
  text-decoration: underline;
}

.empty-table {
  height: 180px !important;
  color: #819097 !important;
  text-align: center;
}

.table-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border-top: 1px solid var(--water-line-soft);
  color: #7b898f;
  background: #f4fafb;
  font-size: 11px;
}

.table-pagination {
  display: flex;
  align-items: center;
  gap: 5px;
}

.table-pagination > span {
  margin-right: 3px;
  color: #6f7f86;
  font-size: 10px;
}

.page-step,
.page-number {
  display: grid;
  height: 27px;
  place-items: center;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: #52656c;
  background: #fff;
  font-size: 11px;
}

.page-step {
  width: 27px;
  padding: 0;
}

.page-step svg {
  font-size: 13px;
}

.page-number {
  min-width: 27px;
  padding: 0 7px;
}

.page-step:hover:not(:disabled),
.page-number:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.page-number.active {
  border-color: var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.page-step:disabled {
  color: #9bb5bc;
  background: #f1f8fa;
  cursor: not-allowed;
}

.toast-message {
  position: fixed;
  top: 78px;
  left: 50%;
  z-index: 100;
  padding: 9px 15px;
  border: 1px solid #b8dce4;
  border-radius: 4px;
  color: var(--water-primary);
  background: #eef8fa;
  box-shadow: 0 8px 24px rgba(0, 103, 125, 0.14);
  font-size: 11px;
  transform: translateX(-50%);
}

.image-preview-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  padding: 28px;
  place-items: center;
  background: rgba(14, 33, 40, 0.66);
  backdrop-filter: blur(3px);
}

.image-preview-dialog {
  position: relative;
  display: grid;
  max-width: min(920px, 92vw);
  max-height: 86vh;
  padding: 12px;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 4px;
  background: #f7fbfc;
  box-shadow: 0 22px 60px rgba(7, 25, 32, 0.34);
}

.image-preview-dialog img {
  display: block;
  width: min(620px, 82vw);
  height: auto;
  max-height: 78vh;
  object-fit: contain;
}

.image-preview-close {
  position: absolute;
  top: 7px;
  right: 7px;
  display: grid;
  width: 28px;
  height: 28px;
  padding: 0;
  place-items: center;
  border: 1px solid #c6d9de;
  border-radius: 4px;
  color: #38565f;
  background: rgba(255, 255, 255, 0.92);
}

.image-preview-close:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

@media (max-width: 1100px) {
  .directory-layout {
    grid-template-columns: 210px minmax(0, 1fr);
  }

  .statistics-grid {
    grid-template-columns: 1fr;
  }

  .statistics-panel {
    min-height: 220px;
  }

  .lake-donut {
    width: 86px;
  }

  .list-toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .list-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .directory-search {
    flex: 1 1 240px;
  }
}

@media (max-width: 900px) {
  .directory-page {
    padding: 14px;
  }

  .directory-layout {
    grid-template-columns: 1fr;
  }

  .directory-division-tree {
    position: static;
    height: min(420px, 56vh);
    min-height: 320px;
    max-height: none;
  }

}

@media (max-width: 560px) {
  .directory-tabs {
    width: 100%;
  }

  .directory-tabs button {
    flex: 1;
  }

  .list-actions {
    align-items: stretch;
  }

  .directory-search {
    flex-basis: 100%;
    width: 100%;
  }

  .level-filter,
  .list-actions .secondary-action,
  .list-query-action,
  .list-reset-action {
    flex: 1;
  }

  .reservoir-stat-controls {
    align-items: stretch;
    flex-direction: column;
  }

  .reservoir-dimension-toggle,
  .reservoir-filter-actions {
    width: 100%;
  }

  .reservoir-dimension-toggle button {
    flex: 1;
  }

  .reservoir-filter-actions select {
    flex: 1;
  }
}
</style>
