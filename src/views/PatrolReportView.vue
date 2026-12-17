<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { CalendarIcon, FileIcon, SearchIcon } from 'tdesign-icons-vue-next'
import TablePagination from '@/components/TablePagination.vue'
import { useTablePagination } from '@/composables/useTablePagination'

type ReportTab = 'region' | 'person' | 'waterbody' | 'level'
type DatePreset = 'week' | 'month' | 'quarter' | 'halfYear' | 'year'

interface RegionReportRow {
  region: string
  people: number
  visits: number
  duration: number
  distance: number
  issues: number
  resolved: number
}

interface PersonReportRow {
  id: number
  name: string
  region: string
  visits: number
  duration: number
  distance: number
  issues: number
  resolved: number
}

interface WaterbodyReportRow {
  id: number
  name: string
  region: string
  people: number
  visits: number
  duration: number
  distance: number
  issues: number
  resolved: number
}

interface LevelReportRow {
  level: string
  people: number
  visits: number
  duration: number
  distance: number
  issues: number
  resolved: number
}

const reportTabs: { key: ReportTab; label: string }[] = [
  { key: 'region', label: '按地区统计' },
  { key: 'level', label: '按河长级别统计' },
  { key: 'waterbody', label: '按河湖统计' },
  { key: 'person', label: '按人员统计' },
]

const datePresets: { key: DatePreset; label: string }[] = [
  { key: 'week', label: '本周' },
  { key: 'month', label: '本月' },
  { key: 'quarter', label: '本季度' },
  { key: 'halfYear', label: '半年' },
  { key: 'year', label: '本年' },
]

const formatDateValue = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const resolvePresetRange = (preset: DatePreset) => {
  const end = new Date()
  end.setHours(0, 0, 0, 0)
  const start = new Date(end)

  if (preset === 'week') {
    const mondayOffset = (end.getDay() + 6) % 7
    start.setDate(end.getDate() - mondayOffset)
  } else if (preset === 'month') {
    start.setFullYear(end.getFullYear(), end.getMonth(), 1)
  } else if (preset === 'quarter') {
    const quarterStartMonth = Math.floor(end.getMonth() / 3) * 3
    start.setFullYear(end.getFullYear(), quarterStartMonth, 1)
  } else if (preset === 'halfYear') {
    start.setFullYear(end.getFullYear(), end.getMonth() < 6 ? 0 : 6, 1)
  } else {
    start.setFullYear(end.getFullYear(), 0, 1)
  }

  return { start, end }
}

const initialPresetRange = resolvePresetRange('week')
const activeTab = ref<ReportTab>('region')
const activeDatePreset = ref<DatePreset | 'custom'>('week')
const startDate = ref(formatDateValue(initialPresetRange.start))
const endDate = ref(formatDateValue(initialPresetRange.end))

const selectedRegion = ref('')
const personName = ref('')
const waterbodyName = ref('')
const appliedRegion = ref('')
const appliedPersonName = ref('')
const appliedWaterbodyName = ref('')

const toastText = ref('')
let toastTimer: number | undefined

const regionReportRows: RegionReportRow[] = [
  { region: '合计', people: 27, visits: 32, duration: 17.8, distance: 372.35, issues: 0, resolved: 0 },
  { region: '兵团', people: 0, visits: 0, duration: 0, distance: 0, issues: 0, resolved: 0 },
  { region: '第一师', people: 2, visits: 4, duration: 2.08, distance: 42.35, issues: 0, resolved: 0 },
  { region: '第二师', people: 0, visits: 0, duration: 0, distance: 0, issues: 0, resolved: 0 },
  { region: '第三师', people: 5, visits: 5, duration: 2.91, distance: 42.78, issues: 0, resolved: 0 },
  { region: '第四师', people: 5, visits: 5, duration: 2.78, distance: 36.59, issues: 0, resolved: 0 },
  { region: '第五师', people: 3, visits: 3, duration: 1.58, distance: 37.07, issues: 0, resolved: 0 },
  { region: '第六师', people: 1, visits: 1, duration: 0.54, distance: 16.73, issues: 0, resolved: 0 },
  { region: '第七师', people: 3, visits: 5, duration: 2.68, distance: 54.41, issues: 0, resolved: 0 },
  { region: '第八师', people: 2, visits: 2, duration: 1.13, distance: 31.32, issues: 0, resolved: 0 },
  { region: '第九师', people: 0, visits: 0, duration: 0, distance: 0, issues: 0, resolved: 0 },
  { region: '第十师', people: 1, visits: 1, duration: 0.53, distance: 29.09, issues: 0, resolved: 0 },
  { region: '第十二师', people: 1, visits: 1, duration: 0.5, distance: 8.67, issues: 0, resolved: 0 },
  { region: '第十三师', people: 4, visits: 5, duration: 3.06, distance: 73.34, issues: 0, resolved: 0 },
  { region: '第十四师', people: 0, visits: 0, duration: 0, distance: 0, issues: 0, resolved: 0 },
  { region: '草湖项目区', people: 0, visits: 0, duration: 0, distance: 0, issues: 0, resolved: 0 },
]

const personReportRows: PersonReportRow[] = [
  { id: 1, name: '杨明文', region: '第一师-兵团十六团-三连', visits: 3, duration: 1.53, distance: 38.92, issues: 0, resolved: 0 },
  { id: 2, name: '郑建勇', region: '第七师-兵团一二三团-六连', visits: 3, duration: 1.64, distance: 19.86, issues: 0, resolved: 0 },
  { id: 3, name: '阿森·热马扎', region: '第十三师-兵团红山农场', visits: 2, duration: 1.04, distance: 62.75, issues: 0, resolved: 0 },
  { id: 4, name: '陈旭', region: '第一师-兵团十六团-六连', visits: 1, duration: 0.55, distance: 3.43, issues: 0, resolved: 0 },
  { id: 5, name: '王立明', region: '第三师-兵团四十四团-十三连', visits: 1, duration: 0.56, distance: 18.28, issues: 0, resolved: 0 },
  { id: 6, name: '余华', region: '第三师-兵团四十九团', visits: 1, duration: 0.61, distance: 10.74, issues: 0, resolved: 0 },
  { id: 7, name: '苏扬', region: '第三师-兵团伽师总场-八连', visits: 1, duration: 0.56, distance: 7.3, issues: 0, resolved: 0 },
  { id: 8, name: '王小龙', region: '第三师-兵团伽师总场-九连', visits: 1, duration: 0.51, distance: 4.45, issues: 0, resolved: 0 },
  { id: 9, name: '张玉鹏', region: '第三师-兵团叶城牧场-园林连', visits: 1, duration: 0.66, distance: 2.01, issues: 0, resolved: 0 },
  { id: 10, name: '张昆', region: '第四师-兵团六十二团-十连', visits: 1, duration: 0.73, distance: 10.25, issues: 0, resolved: 0 },
  { id: 11, name: '陈志远', region: '兵团河长办', visits: 1, duration: 0.62, distance: 5.16, issues: 0, resolved: 0 },
  { id: 12, name: '李建军', region: '第一师-兵团十二团-二连', visits: 1, duration: 0.58, distance: 8.32, issues: 0, resolved: 0 },
  { id: 13, name: '王海涛', region: '第二师-兵团二十九团-四连', visits: 1, duration: 0.64, distance: 9.85, issues: 0, resolved: 0 },
  { id: 14, name: '赵刚', region: '第四师-兵团七十四团-四连', visits: 1, duration: 0.51, distance: 3.46, issues: 0, resolved: 0 },
  { id: 15, name: '周立强', region: '第五师-兵团八十三团-八连', visits: 1, duration: 0.53, distance: 24.95, issues: 0, resolved: 0 },
  { id: 16, name: '张晓明', region: '第六师-兵团一〇二团-六连', visits: 1, duration: 0.54, distance: 16.73, issues: 0, resolved: 0 },
  { id: 17, name: '沈睿斌', region: '第七师-兵团一二八团-三连', visits: 1, duration: 0.57, distance: 11.48, issues: 0, resolved: 0 },
  { id: 18, name: '张玉杰', region: '第八师-兵团一四二团-五连', visits: 1, duration: 0.56, distance: 13.06, issues: 0, resolved: 0 },
  { id: 19, name: '张建', region: '第八师-石河子市', visits: 1, duration: 0.57, distance: 18.26, issues: 0, resolved: 0 },
  { id: 20, name: '马晓东', region: '第十师-兵团一八三团-二连', visits: 1, duration: 0.53, distance: 29.09, issues: 0, resolved: 0 },
  { id: 21, name: '刘洋', region: '第十二师-兵团一〇四团-一连', visits: 1, duration: 0.5, distance: 8.67, issues: 0, resolved: 0 },
  { id: 22, name: '孙亮', region: '第十三师-兵团红星一场-三连', visits: 1, duration: 0.6, distance: 12.42, issues: 0, resolved: 0 },
  { id: 23, name: '何勇', region: '第十三师-兵团火箭农场-十连', visits: 1, duration: 0.99, distance: 1.2, issues: 0, resolved: 0 },
  { id: 24, name: '高磊', region: '第十三师-兵团红山农场', visits: 1, duration: 0.65, distance: 26.58, issues: 0, resolved: 0 },
  { id: 25, name: '许静', region: '第五师-兵团八十三团-十连', visits: 1, duration: 0.53, distance: 6.56, issues: 0, resolved: 0 },
  { id: 26, name: '赵敏', region: '第五师-兵团八十三团-十六连', visits: 1, duration: 0.52, distance: 5.56, issues: 0, resolved: 0 },
  { id: 27, name: '王志强', region: '第三师-兵团叶城牧场', visits: 1, duration: 0.66, distance: 2.01, issues: 0, resolved: 0 },
]

const waterbodyReportRows: WaterbodyReportRow[] = [
  { id: 1, name: '喀什噶尔河', region: '第三师-兵团伽师总场', people: 2, visits: 2, duration: 1.08, distance: 11.75, issues: 0, resolved: 0 },
  { id: 2, name: '叶尔羌河', region: '第三师-兵团四十四团', people: 1, visits: 1, duration: 0.56, distance: 18.28, issues: 0, resolved: 0 },
  { id: 3, name: '阿克其河', region: '第三师-兵团叶城牧场', people: 1, visits: 1, duration: 0.66, distance: 2.01, issues: 0, resolved: 0 },
  { id: 4, name: '木扎特河', region: '第四师-兵团七十四团-四连', people: 1, visits: 1, duration: 0.51, distance: 3.46, issues: 0, resolved: 0 },
  { id: 5, name: '博尔塔拉河', region: '第五师-兵团八十三团-八连', people: 1, visits: 1, duration: 0.53, distance: 24.95, issues: 0, resolved: 0 },
  { id: 6, name: '阿沙勒阿乌孜河（阿恰勒河）', region: '第五师-兵团八十三团-十连', people: 1, visits: 1, duration: 0.53, distance: 6.56, issues: 0, resolved: 0 },
  { id: 7, name: '精河', region: '第五师-兵团八十三团-十六连', people: 1, visits: 1, duration: 0.52, distance: 5.56, issues: 0, resolved: 0 },
  { id: 8, name: '哈密河', region: '第十三师-兵团火箭农场-十连', people: 1, visits: 1, duration: 0.99, distance: 1.2, issues: 0, resolved: 0 },
]

const levelReportRows: LevelReportRow[] = [
  { level: '合计', people: 25, visits: 30, duration: 16.2, distance: 360.4, issues: 0, resolved: 0 },
  { level: '兵团级', people: 0, visits: 0, duration: 0, distance: 0, issues: 0, resolved: 0 },
  { level: '师级', people: 0, visits: 0, duration: 0, distance: 0, issues: 0, resolved: 0 },
  { level: '团级', people: 1, visits: 1, duration: 0.51, distance: 3.86, issues: 0, resolved: 0 },
  { level: '连级', people: 24, visits: 29, duration: 15.69, distance: 356.54, issues: 0, resolved: 0 },
]

const allRegionRows = computed(() => regionReportRows)
const allLevelRows = computed(() => levelReportRows)

const regionOptions = regionReportRows
  .filter((row) => !['合计', '兵团'].includes(row.region))
  .map((row) => row.region)

const filteredPersonRows = computed(() =>
  personReportRows.filter(
    (row) =>
      (!appliedRegion.value || row.region.includes(appliedRegion.value)) &&
      (!appliedPersonName.value || row.name.includes(appliedPersonName.value)),
  ),
)

const filteredWaterbodyRows = computed(() =>
  waterbodyReportRows.filter(
    (row) =>
      (!appliedRegion.value || row.region.includes(appliedRegion.value)) &&
      (!appliedWaterbodyName.value || row.name.includes(appliedWaterbodyName.value)),
  ),
)

const regionPageSize = 8
const personPageSize = 10
const waterbodyPageSize = 8
const levelPageSize = 10
const {
  page: regionPage,
  pageRows: regionPageRows,
  resetPage: resetRegionPage,
} = useTablePagination(allRegionRows, regionPageSize)
const {
  page: personPage,
  pageRows: personPageRows,
  resetPage: resetPersonPage,
} = useTablePagination(filteredPersonRows, personPageSize)
const {
  page: waterbodyPage,
  pageRows: waterbodyPageRows,
  resetPage: resetWaterbodyPage,
} = useTablePagination(filteredWaterbodyRows, waterbodyPageSize)
const {
  page: levelPage,
  pageRows: levelPageRows,
  resetPage: resetLevelPage,
} = useTablePagination(allLevelRows, levelPageSize)

const showToast = (message: string) => {
  toastText.value = message
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toastText.value = ''
  }, 1800)
}

const applyDatePreset = (preset: DatePreset) => {
  const range = resolvePresetRange(preset)
  startDate.value = formatDateValue(range.start)
  endDate.value = formatDateValue(range.end)
  activeDatePreset.value = preset
}

const markCustomDate = () => {
  activeDatePreset.value = 'custom'
}

const selectTab = (tab: ReportTab) => {
  activeTab.value = tab
  resetRegionPage()
  resetPersonPage()
  resetWaterbodyPage()
  resetLevelPage()
}

const applyFilters = () => {
  appliedRegion.value = selectedRegion.value
  appliedPersonName.value = personName.value.trim()
  appliedWaterbodyName.value = waterbodyName.value.trim()
  resetRegionPage()
  resetPersonPage()
  resetWaterbodyPage()
  resetLevelPage()
  showToast('查询完成')
}

const resetFilters = () => {
  selectedRegion.value = ''
  personName.value = ''
  waterbodyName.value = ''
  appliedRegion.value = ''
  appliedPersonName.value = ''
  appliedWaterbodyName.value = ''
  resetRegionPage()
  resetPersonPage()
  resetWaterbodyPage()
  resetLevelPage()
  showToast('筛选条件已重置')
}

const escapeCsvCell = (value: string | number) =>
  `"${String(value).replaceAll('"', '""')}"`

const exportReport = () => {
  let headers: string[] = []
  let rows: (string | number)[][] = []
  const suffix = `${activeTab.value}-${startDate.value}-${endDate.value}`

  if (activeTab.value === 'region') {
    headers = ['所在地区', '巡河人数', '巡河次数', '巡河时长', '巡河公里', '问题数', '已处理问题数']
    rows = regionReportRows.map((row) => [
      row.region,
      row.people,
      row.visits,
      row.duration.toFixed(2),
      row.distance.toFixed(2),
      row.issues,
      row.resolved,
    ])
  }

  if (activeTab.value === 'person') {
    headers = ['序号', '姓名', '所在地区', '巡河次数', '巡河时长', '巡河公里', '问题数', '已处理问题数']
    rows = filteredPersonRows.value.map((row) => [
      row.id,
      row.name,
      row.region,
      row.visits,
      row.duration.toFixed(2),
      row.distance.toFixed(2),
      row.issues,
      row.resolved,
    ])
  }

  if (activeTab.value === 'waterbody') {
    headers = ['序号', '河湖名称', '所在地区', '巡河人数', '巡河次数', '巡河时长', '巡河公里', '问题数', '已处理问题数']
    rows = filteredWaterbodyRows.value.map((row) => [
      row.id,
      row.name,
      row.region,
      row.people,
      row.visits,
      row.duration.toFixed(2),
      row.distance.toFixed(2),
      row.issues,
      row.resolved,
    ])
  }

  if (activeTab.value === 'level') {
    headers = ['河长级别', '巡河人数', '巡河次数', '巡河时长', '巡河公里', '问题数', '已处理问题数']
    rows = levelReportRows.map((row) => [
      row.level,
      row.people,
      row.visits,
      row.duration.toFixed(2),
      row.distance.toFixed(2),
      row.issues,
      row.resolved,
    ])
  }

  const csv = `\uFEFF${[headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n')}`
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `巡河（湖）报表-${suffix}.csv`
  anchor.click()
  URL.revokeObjectURL(url)
  showToast('报表已导出')
}

onBeforeUnmount(() => {
  window.clearTimeout(toastTimer)
})
</script>

<template>
  <section class="report-page">
    <article class="report-card data-list-card">
      <nav class="report-tabs" role="tablist" aria-label="巡河报表分类">
        <button
          v-for="tab in reportTabs"
          :key="tab.key"
          type="button"
          role="tab"
          class="report-tab"
          :class="{ active: activeTab === tab.key }"
          :aria-selected="activeTab === tab.key"
          @click="selectTab(tab.key)"
        >
          {{ tab.label }}
        </button>
      </nav>

      <div class="report-filterbar">
        <div class="report-filter-fields">
          <label v-if="activeTab === 'person' || activeTab === 'waterbody'" class="report-select">
            <span class="sr-only">选择地区</span>
            <select v-model="selectedRegion" aria-label="选择地区">
              <option value="">选择地区</option>
              <option v-for="region in regionOptions" :key="region" :value="region">
                {{ region }}
              </option>
            </select>
          </label>

          <label v-if="activeTab === 'person'" class="report-input">
            <SearchIcon />
            <input
              v-model="personName"
              type="search"
              placeholder="姓名"
              aria-label="姓名"
              @keyup.enter="applyFilters"
            />
          </label>

          <label v-if="activeTab === 'waterbody'" class="report-input">
            <SearchIcon />
            <input
              v-model="waterbodyName"
              type="search"
              placeholder="河湖名称"
              aria-label="河湖名称"
              @keyup.enter="applyFilters"
            />
          </label>

          <label class="report-date">
            <CalendarIcon />
            <input v-model="startDate" type="date" aria-label="开始日期" @change="markCustomDate" />
          </label>
          <span class="report-date-separator">-</span>
          <label class="report-date">
            <CalendarIcon />
            <input v-model="endDate" type="date" aria-label="结束日期" @change="markCustomDate" />
          </label>

          <button type="button" class="report-query" @click="applyFilters">查询</button>
          <button type="button" class="report-reset" @click="resetFilters">重置</button>
          <button type="button" class="report-export" @click="exportReport">
            <FileIcon />
            导出
          </button>
        </div>

        <div class="report-presets" aria-label="快捷时间范围">
          <button
            v-for="preset in datePresets"
            :key="preset.key"
            type="button"
            class="report-preset"
            :class="{ active: activeDatePreset === preset.key }"
            @click="applyDatePreset(preset.key)"
          >
            {{ preset.label }}
          </button>
        </div>
      </div>

      <template v-if="activeTab === 'region'">
        <div class="data-list-scroll report-table-scroll">
          <table class="data-list-table report-table region-report-table">
            <thead>
              <tr>
                <th class="report-region-header">
                  <span>所在地区</span>
                  <small>按登录账号行政区划统计</small>
                </th>
                <th>巡河人数</th>
                <th>巡河次数</th>
                <th>巡河时长</th>
                <th>巡河公里</th>
                <th>问题数</th>
                <th>已处理问题数</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in regionPageRows"
                :key="row.region"
                :class="{ 'is-total': row.region === '合计' }"
              >
                <td><strong class="report-row-label">{{ row.region }}</strong></td>
                <td class="report-number">{{ row.people }}</td>
                <td class="report-number">{{ row.visits }}</td>
                <td class="report-number">{{ row.duration.toFixed(2) }}</td>
                <td class="report-number">{{ row.distance.toFixed(2) }}</td>
                <td class="report-number">{{ row.issues }}</td>
                <td class="report-number">{{ row.resolved }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <footer class="data-list-footer">
          <span>统计周期：{{ startDate }} 至 {{ endDate }}</span>
          <TablePagination
            v-model:page="regionPage"
            :total="allRegionRows.length"
            :page-size="regionPageSize"
            label="按地区统计分页"
          />
        </footer>
      </template>

      <template v-else-if="activeTab === 'person'">
        <div class="data-list-scroll report-table-scroll">
          <table class="data-list-table report-table person-report-table">
            <thead>
              <tr>
                <th class="data-list-index">序号</th>
                <th>姓名</th>
                <th>所在地区</th>
                <th>巡河次数</th>
                <th>巡河时长</th>
                <th>巡河公里</th>
                <th>问题数</th>
                <th>已处理问题数</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in personPageRows" :key="row.id">
                <td class="data-list-index">{{ row.id }}</td>
                <td><strong class="report-row-label">{{ row.name }}</strong></td>
                <td><span class="report-region-text">{{ row.region }}</span></td>
                <td class="report-number">{{ row.visits }}</td>
                <td class="report-number">{{ row.duration.toFixed(2) }}</td>
                <td class="report-number">{{ row.distance.toFixed(2) }}</td>
                <td class="report-number">{{ row.issues }}</td>
                <td class="report-number">{{ row.resolved }}</td>
              </tr>
              <tr v-if="!personPageRows.length">
                <td colspan="8" class="data-list-empty">未找到匹配的人员巡查记录</td>
              </tr>
            </tbody>
          </table>
        </div>

        <footer class="data-list-footer">
          <span>统计周期：{{ startDate }} 至 {{ endDate }}</span>
          <TablePagination
            v-model:page="personPage"
            :total="filteredPersonRows.length"
            :page-size="personPageSize"
            label="按人员统计分页"
          />
        </footer>
      </template>

      <template v-else-if="activeTab === 'waterbody'">
        <div class="data-list-scroll report-table-scroll">
          <table class="data-list-table report-table waterbody-report-table">
            <thead>
              <tr>
                <th class="data-list-index">序号</th>
                <th>河湖名称</th>
                <th>所在地区</th>
                <th>巡河人数</th>
                <th>巡河次数</th>
                <th>巡河时长</th>
                <th>巡河公里</th>
                <th>问题数</th>
                <th>已处理问题数</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in waterbodyPageRows" :key="row.id">
                <td class="data-list-index">{{ row.id }}</td>
                <td><strong class="report-row-label">{{ row.name }}</strong></td>
                <td><span class="report-region-text">{{ row.region }}</span></td>
                <td class="report-number">{{ row.people }}</td>
                <td class="report-number">{{ row.visits }}</td>
                <td class="report-number">{{ row.duration.toFixed(2) }}</td>
                <td class="report-number">{{ row.distance.toFixed(2) }}</td>
                <td class="report-number">{{ row.issues }}</td>
                <td class="report-number">{{ row.resolved }}</td>
              </tr>
              <tr v-if="!waterbodyPageRows.length">
                <td colspan="9" class="data-list-empty">未找到匹配的河湖巡查记录</td>
              </tr>
            </tbody>
          </table>
        </div>
        <footer class="data-list-footer">
          <span>统计周期：{{ startDate }} 至 {{ endDate }}</span>
          <TablePagination
            v-model:page="waterbodyPage"
            :total="filteredWaterbodyRows.length"
            :page-size="waterbodyPageSize"
            label="按河湖统计分页"
          />
        </footer>
      </template>

      <template v-else>
        <div class="data-list-scroll report-table-scroll">
          <table class="data-list-table report-table level-report-table">
            <thead>
              <tr>
                <th aria-label="河长级别"></th>
                <th>巡河人数</th>
                <th>巡河次数</th>
                <th>巡河时长</th>
                <th>巡河公里</th>
                <th>问题数</th>
                <th>已处理问题数</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in levelPageRows"
                :key="row.level"
                :class="{ 'is-total': row.level === '合计' }"
              >
                <td><strong class="report-row-label">{{ row.level }}</strong></td>
                <td class="report-number">{{ row.people }}</td>
                <td class="report-number">{{ row.visits }}</td>
                <td class="report-number">{{ row.duration.toFixed(2) }}</td>
                <td class="report-number">{{ row.distance.toFixed(2) }}</td>
                <td class="report-number">{{ row.issues }}</td>
                <td class="report-number">{{ row.resolved }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <footer class="data-list-footer">
          <span>统计周期：{{ startDate }} 至 {{ endDate }}</span>
          <TablePagination
            v-model:page="levelPage"
            :total="allLevelRows.length"
            :page-size="levelPageSize"
            label="按河长级别统计分页"
          />
        </footer>
      </template>
    </article>

    <div v-if="toastText" class="report-toast" role="status">{{ toastText }}</div>
  </section>
</template>

<style scoped>
.report-page {
  position: relative;
  min-height: 100%;
  padding: 18px 20px 22px;
  background:
    linear-gradient(90deg, rgba(0, 103, 125, 0.018) 1px, transparent 1px),
    linear-gradient(rgba(0, 103, 125, 0.018) 1px, transparent 1px),
    #eaf1f4;
  background-size: 22px 22px;
}

.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 13px;
}

.eyebrow {
  display: block;
  color: var(--water-primary);
  font-size: 10px;
  font-weight: 600;
}

.title-line {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-top: 3px;
}

.title-line h1 {
  margin: 0;
  color: #17343c;
  font-size: 20px;
  font-weight: 650;
  letter-spacing: 0;
}

.title-note {
  color: #728188;
  font-size: 10px;
}

.report-card {
  min-height: calc(100vh - 136px);
  border: 1px solid #d7e4e8;
  background: #fff;
}

.report-tabs {
  display: flex;
  flex: 0 0 auto;
  gap: 6px;
  padding: 0 16px;
  border-bottom: 1px solid #d9e5e9;
  background: #fff;
}

.report-tab {
  position: relative;
  height: 50px;
  padding: 0 14px;
  border: 0;
  color: #52666d;
  background: transparent;
  font-size: 13px;
  font-weight: 600;
}

.report-tab::after {
  position: absolute;
  right: 12px;
  bottom: 0;
  left: 12px;
  height: 2px;
  background: transparent;
  content: "";
}

.report-tab:hover {
  color: var(--water-primary);
}

.report-tab.active {
  color: var(--water-primary);
}

.report-tab.active::after {
  background: var(--water-primary);
}

.report-filterbar {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 13px 16px;
  border-bottom: 1px solid #e2ecef;
  background: #f7fafb;
}

.report-filter-fields,
.report-presets {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
}

.report-select select,
.report-input,
.report-date {
  height: 34px;
  border: 1px solid #c8d7dc;
  border-radius: 4px;
  background: #fff;
}

.report-select select {
  width: 132px;
  padding: 0 10px;
  outline: none;
  color: #3b5058;
  font-size: 12px;
}

.report-input,
.report-date {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 9px;
  color: #71838a;
}

.report-input {
  width: 148px;
}

.report-input svg,
.report-date svg {
  flex: 0 0 15px;
  color: #7b8d94;
  font-size: 15px;
}

.report-input input,
.report-date input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: none;
  color: #3b5058;
  background: transparent;
  font-size: 12px;
}

.report-date input {
  width: 112px;
}

.report-date-separator {
  color: #819097;
  font-size: 12px;
}

.report-query,
.report-reset,
.report-export {
  display: inline-flex;
  height: 34px;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 0 13px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.report-query {
  border: 1px solid var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.report-query:hover {
  border-color: var(--water-primary-hover);
  background: var(--water-primary-hover);
}

.report-reset,
.report-export {
  border: 1px solid #c8d7dc;
  color: #536970;
  background: #fff;
}

.report-reset:hover,
.report-export:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.report-export svg {
  font-size: 14px;
}

.report-preset {
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: 4px;
  color: #40565e;
  background: transparent;
  font-size: 12px;
  white-space: nowrap;
}

.report-preset:hover {
  color: var(--water-primary);
  background: #eaf6f8;
}

.report-preset.active {
  color: #fff;
  background: #12607f;
}

.report-table-scroll {
  min-height: 0;
  overflow: auto;
}

.report-table {
  min-width: 940px;
}

.report-table th {
  height: 43px;
  padding: 0 10px;
  color: #52666d;
  background: #eaf5f8;
  font-size: 12px;
  text-align: center;
}

.report-table th.report-region-header {
  height: 54px;
}

.report-region-header span,
.report-region-header small {
  display: block;
}

.report-region-header small {
  margin-top: 2px;
  color: #75888e;
  font-size: 10px;
  font-weight: 400;
  line-height: 1.2;
}

.report-table td {
  height: 43px;
  padding: 6px 10px;
  color: #344a52;
  font-size: 12px;
  text-align: center;
}

.report-table tbody tr.is-total td {
  color: #213b44;
  background: #f2f8fa;
  font-weight: 600;
}

.region-report-table th:first-child,
.region-report-table td:first-child,
.level-report-table th:first-child,
.level-report-table td:first-child {
  width: 17%;
  text-align: left;
}

.person-report-table {
  min-width: 1060px;
}

.person-report-table th:nth-child(2),
.person-report-table td:nth-child(2) {
  width: 12%;
  text-align: left;
}

.person-report-table th:nth-child(3),
.person-report-table td:nth-child(3) {
  width: 31%;
  text-align: left;
}

.waterbody-report-table {
  min-width: 1120px;
}

.waterbody-report-table th:nth-child(2),
.waterbody-report-table td:nth-child(2) {
  width: 20%;
  text-align: left;
}

.waterbody-report-table th:nth-child(3),
.waterbody-report-table td:nth-child(3) {
  width: 20%;
  text-align: left;
}

.report-row-label {
  color: #253d45;
  font-size: 12px;
  font-weight: 600;
}

.report-region-text {
  display: block;
  overflow: hidden;
  color: #42575e;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.report-number {
  color: #3e545c !important;
  font-family: "Cascadia Mono", "Consolas", monospace;
}

.report-toast {
  position: fixed;
  top: 78px;
  left: 50%;
  z-index: 120;
  padding: 10px 16px;
  border: 1px solid #acd3da;
  border-radius: 4px;
  color: #174851;
  background: #effafc;
  box-shadow: 0 10px 26px rgba(20, 55, 67, 0.15);
  font-size: 11px;
  transform: translateX(-50%);
}

@media (max-width: 1180px) {
  .report-filterbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .report-presets {
    justify-content: flex-end;
    align-self: stretch;
  }
}

@media (max-width: 760px) {
  .report-page {
    padding: 14px 12px 18px;
  }

  .title-line {
    align-items: flex-start;
    flex-direction: column;
    gap: 3px;
  }

  .report-tabs {
    overflow-x: auto;
    padding: 0 8px;
  }

  .report-tab {
    flex: 0 0 auto;
    padding: 0 10px;
  }

  .report-filter-fields {
    width: 100%;
  }

  .report-select,
  .report-select select,
  .report-input,
  .report-date {
    width: 100%;
  }

  .report-date input {
    width: 100%;
  }

  .report-query,
  .report-reset,
  .report-export {
    flex: 1;
  }

  .report-presets {
    width: 100%;
    justify-content: flex-start;
  }

  .report-preset {
    flex: 1;
    padding: 0 8px;
  }
}
</style>
