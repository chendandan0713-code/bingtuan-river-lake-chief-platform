<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ChevronRightIcon,
  SearchIcon,
} from 'tdesign-icons-vue-next'
import {
  chiefEntries,
  chiefLevels,
  chiefTypes,
  lakeEntries,
  riverEntries,
  type ChiefEntry,
  type ChiefType,
  type WaterEntry,
} from '@/data/platform'
import AdministrativeDivisionTree from '@/components/AdministrativeDivisionTree.vue'
import TablePagination from '@/components/TablePagination.vue'
import { useTablePagination } from '@/composables/useTablePagination'
import {
  emptyAdministrativeDivisionFilter,
  formatAdministrativeDivision,
  matchesAdministrativeDivision,
  type AdministrativeDivisionFilter as AdministrativeDivisionFilterValue,
} from '@/utils/administrativeDivision'

const chiefs = ref<ChiefEntry[]>([...chiefEntries])
const searchText = ref('')
const levelFilter = ref('全部级别')
const typeFilter = ref<ChiefType | ''>('')
const administrativeFilter = ref<AdministrativeDivisionFilterValue>(
  emptyAdministrativeDivisionFilter(),
)
const appliedSearchText = ref('')
const appliedLevelFilter = ref('全部级别')
const appliedTypeFilter = ref<ChiefType | ''>('')
const appliedAdministrativeFilter = ref<AdministrativeDivisionFilterValue>(
  emptyAdministrativeDivisionFilter(),
)
const detailChief = ref<ChiefEntry | null>(null)
const administrativeRegions = computed(() => chiefs.value.map((chief) => chief.region))

const filteredChiefs = computed(() => {
  const keyword = appliedSearchText.value.trim().toLowerCase()
  return chiefs.value.filter((chief) => {
    const matchText =
      !keyword ||
      chief.name.toLowerCase().includes(keyword) ||
      chief.level.toLowerCase().includes(keyword) ||
      chief.type.toLowerCase().includes(keyword) ||
      chief.code.toLowerCase().includes(keyword) ||
      chief.managedSections.toLowerCase().includes(keyword) ||
      chief.region.toLowerCase().includes(keyword)
    const matchLevel =
      appliedLevelFilter.value === '全部级别' || chief.level === appliedLevelFilter.value
    const matchType = !appliedTypeFilter.value || chief.type === appliedTypeFilter.value
    const matchAdministrative = matchesAdministrativeDivision(
      chief.region,
      appliedAdministrativeFilter.value,
    )
    return matchText && matchLevel && matchType && matchAdministrative
  })
})

const chiefPageSize = 8
const {
  page: chiefPage,
  pageRows: chiefPageRows,
  resetPage: resetChiefPage,
} = useTablePagination(filteredChiefs, chiefPageSize)

const applyFilters = () => {
  appliedSearchText.value = searchText.value.trim()
  appliedLevelFilter.value = levelFilter.value
  appliedTypeFilter.value = typeFilter.value
  appliedAdministrativeFilter.value = { ...administrativeFilter.value }
  resetChiefPage()
}

const resetFilters = () => {
  searchText.value = ''
  levelFilter.value = '全部级别'
  typeFilter.value = ''
  administrativeFilter.value = emptyAdministrativeDivisionFilter()
  applyFilters()
}

const levelStats = computed(() =>
  chiefLevels.map((level) => ({
    label: level,
    count: chiefs.value.filter((chief) => chief.level === level).length,
  })),
)

const typeStats = computed(() =>
  chiefTypes.map((type) => ({
    label: type,
    count: chiefs.value.filter((chief) => chief.type === type).length,
  })),
)

const shortRegion = (region: string) => region.match(/第[一二三四五六七八九十]+师/)?.[0] ?? region

const regionStats = computed(() => {
  const counts = new Map<string, number>()
  chiefs.value.forEach((chief) => {
    const region = shortRegion(chief.region)
    counts.set(region, (counts.get(region) ?? 0) + 1)
  })
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label, 'zh-CN'))
})

const levelColors = [
  'rgba(47, 138, 245, 0.78)',
  'rgba(105, 177, 255, 0.76)',
  'rgba(82, 196, 26, 0.7)',
  'rgba(250, 173, 20, 0.72)',
]
const typeBarColors = [...levelColors]
const regionBarColors = [
  'rgba(47, 138, 245, 0.72)',
  'rgba(250, 173, 20, 0.68)',
  'rgba(82, 196, 26, 0.66)',
  'rgba(139, 124, 246, 0.68)',
  'rgba(53, 194, 193, 0.68)',
]
const levelTotal = computed(() => levelStats.value.reduce((sum, item) => sum + item.count, 0))
const typeBarMax = computed(() => Math.max(1, ...typeStats.value.map((item) => item.count)))
const regionBarMax = computed(() => Math.max(1, ...regionStats.value.map((item) => item.count)))

const levelDonutBackground = computed(() => {
  if (!levelTotal.value) return 'conic-gradient(#e7eff1 0deg 360deg)'
  let offset = 0
  const segments = levelStats.value.map((item, index) => {
    const start = offset
    offset += (item.count / levelTotal.value) * 360
    return `${levelColors[index]} ${start}deg ${offset}deg`
  })
  return `conic-gradient(${segments.join(', ')})`
})

const chartBarHeight = (count: number, max: number) => `${(count / max) * 100}%`

const openChiefDetail = (chief: ChiefEntry) => {
  detailChief.value = chief
}

const allWaterEntries: WaterEntry[] = [...riverEntries, ...lakeEntries]

const managedWaterEntries = (chief: ChiefEntry) =>
  chief.managedWaterIds
    .map((id) => allWaterEntries.find((entry) => entry.id === id))
    .filter((entry): entry is WaterEntry => Boolean(entry))
</script>

<template>
  <section class="chief-page">
    <div class="chief-layout">
      <AdministrativeDivisionTree
        v-model="administrativeFilter"
        class="chief-division-tree"
        :regions="administrativeRegions"
      />

      <div class="chief-content">
        <div class="chief-metrics">
          <article class="metric-card chart-metric">
            <header class="metric-chart-head">
              <div>
                <small>按级别统计</small>
                <span>{{ levelStats.length }} 个级别</span>
              </div>
              <strong>{{ levelTotal }}<em>名</em></strong>
            </header>
            <div class="donut-layout">
              <div
                class="metric-donut"
                role="img"
                :aria-label="levelStats.map((item) => `${item.label}${item.count}名`).join('，')"
                :style="{ background: levelDonutBackground }"
              >
                <div class="metric-donut-center">
                  <strong>{{ levelTotal }}</strong>
                  <span>名河湖长</span>
                </div>
              </div>
              <div class="donut-legend">
                <div v-for="(item, index) in levelStats" :key="item.label" class="donut-legend-item">
                  <i :style="{ backgroundColor: levelColors[index] }"></i>
                  <span>{{ item.label }}</span>
                  <b>{{ item.count }}</b>
                </div>
              </div>
            </div>
          </article>

          <article class="metric-card chart-metric">
            <header class="metric-chart-head">
              <div>
                <small>按类型统计</small>
                <span>{{ typeStats.length }} 种类型</span>
              </div>
              <strong>{{ chiefs.length }}<em>名</em></strong>
            </header>
            <div
              class="metric-bar-chart"
              role="img"
              :aria-label="typeStats.map((item) => `${item.label}${item.count}名`).join('，')"
            >
              <div class="metric-bar-lines" aria-hidden="true"><span></span><span></span><span></span></div>
              <div class="metric-bar-series">
                <div v-for="(item, index) in typeStats" :key="item.label" class="metric-bar-item">
                  <div class="metric-bar-track">
                    <span
                      class="metric-bar-fill"
                      :style="{
                        height: chartBarHeight(item.count, typeBarMax),
                        background: typeBarColors[index],
                      }"
                    >
                      <b>{{ item.count }}</b>
                    </span>
                  </div>
                  <small :title="item.label">{{ item.label }}</small>
                </div>
              </div>
            </div>
          </article>

          <article class="metric-card chart-metric">
            <header class="metric-chart-head">
              <div>
                <small>按地区统计</small>
                <span>{{ regionStats.length }} 个地区</span>
              </div>
              <strong>{{ chiefs.length }}<em>名</em></strong>
            </header>
            <div
              class="metric-bar-chart"
              role="img"
              :aria-label="regionStats.map((item) => `${item.label}${item.count}名`).join('，')"
            >
              <div class="metric-bar-lines" aria-hidden="true"><span></span><span></span><span></span></div>
              <div class="metric-bar-series region-series">
                <div v-for="(item, index) in regionStats" :key="item.label" class="metric-bar-item">
                  <div class="metric-bar-track">
                    <span
                      class="metric-bar-fill"
                      :style="{
                        height: chartBarHeight(item.count, regionBarMax),
                        background: regionBarColors[index % regionBarColors.length],
                      }"
                    >
                      <b>{{ item.count }}</b>
                    </span>
                  </div>
                  <small :title="item.label">{{ item.label }}</small>
                </div>
              </div>
            </div>
          </article>
        </div>

        <div class="chief-card">
          <div class="chief-card-toolbar">
            <div class="filter-actions">
              <label class="directory-search">
                <SearchIcon />
                <input v-model="searchText" type="search" placeholder="搜索姓名、类型、编码或地区..." aria-label="搜索河湖长" />
              </label>
              <select v-model="levelFilter" aria-label="按河湖长级别筛选">
                <option>全部级别</option>
                <option v-for="level in chiefLevels" :key="level">{{ level }}</option>
              </select>
              <select v-model="typeFilter" aria-label="按类型筛选">
                <option value="">全部类型</option>
                <option v-for="type in chiefTypes" :key="type" :value="type">{{ type }}</option>
              </select>
              <button type="button" class="filter-query" @click="applyFilters">查询</button>
              <button type="button" class="filter-reset" @click="resetFilters">重置</button>
            </div>
          </div>

          <div class="table-scroll">
            <table class="chief-table">
              <thead>
                <tr>
                  <th class="chief-index">序号</th>
                  <th>姓名</th>
                  <th>级别</th>
                  <th>类型</th>
                  <th>河长编码</th>
                  <th>所管辖河段/湖片</th>
                  <th>行政区划</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(chief, index) in chiefPageRows" :key="chief.id">
                  <td class="chief-index">
                    {{ String((chiefPage - 1) * chiefPageSize + index + 1).padStart(2, '0') }}
                  </td>
                  <td>
                    <button type="button" class="chief-name-button" @click="openChiefDetail(chief)">
                      {{ chief.name }}
                    </button>
                  </td>
                  <td><span class="level-tag" :class="`level-${chief.level}`">{{ chief.level }}</span></td>
                  <td>{{ chief.type }}</td>
                  <td class="mono">{{ chief.code }}</td>
                  <td>
                    <button type="button" class="managed-section-link" @click="openChiefDetail(chief)">
                      <span>{{ chief.managedSections }}</span>
                      <ChevronRightIcon />
                    </button>
                  </td>
                  <td>{{ formatAdministrativeDivision(chief.region) }}</td>
                </tr>
                <tr v-if="!filteredChiefs.length">
                  <td colspan="7" class="empty-table">未找到匹配的河湖长</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="table-footer">
            <span>责任体系：兵 / 师 / 团 / 连四级联动</span>
            <TablePagination
              v-model:page="chiefPage"
              :total="filteredChiefs.length"
              :page-size="chiefPageSize"
              label="河湖长名录分页"
            />
          </div>
        </div>
      </div>
    </div>

    <div v-if="detailChief" class="dialog-backdrop" @click.self="detailChief = null">
      <div class="chief-detail-dialog app-dialog" role="dialog" aria-modal="true" aria-label="河湖长信息">
        <div class="dialog-head">
          <div>
            <span>河湖长档案</span>
            <h2>{{ detailChief.name }}</h2>
          </div>
          <button type="button" aria-label="关闭" @click="detailChief = null">×</button>
        </div>
        <dl class="chief-detail-grid">
          <div class="wide managed-water-field">
            <dt>所管辖河段/湖片</dt>
            <dd class="managed-water-detail">
              <div class="managed-water-table-wrap">
                <table class="managed-water-table">
                  <thead>
                    <tr>
                      <th>河湖段（片）名称</th>
                      <th>河湖段（片）编码</th>
                      <th>行政区划</th>
                      <th>最高管理级别</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="water in managedWaterEntries(detailChief)" :key="water.id">
                      <td>{{ water.name }}</td>
                      <td class="mono">{{ water.code }}</td>
                      <td>{{ water.division }}</td>
                      <td>{{ water.managementLevel }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </dd>
          </div>
        </dl>
        <div class="dialog-foot">
          <button type="button" class="secondary-action" @click="detailChief = null">关闭</button>
        </div>
      </div>
    </div>

  </section>
</template>

<style scoped>
.chief-page {
  position: relative;
  min-height: 100%;
  padding: 20px;
  background:
    linear-gradient(90deg, rgba(0, 103, 125, 0.018) 1px, transparent 1px),
    linear-gradient(rgba(0, 103, 125, 0.018) 1px, transparent 1px),
    #eaf1f4;
  background-size: 22px 22px;
}

.chief-layout {
  display: grid;
  grid-template-columns: 232px minmax(0, 1fr);
  align-items: start;
  gap: 12px;
}

.chief-content {
  min-width: 0;
}

.chief-division-tree {
  position: sticky;
  top: 0;
  height: calc(100vh - 128px);
  min-height: 520px;
  max-height: 900px;
}

.filter-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.secondary-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
}

.secondary-action {
  border: 1px solid var(--water-line);
  color: #304149;
  background: #fff;
}

.secondary-action:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.chief-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  gap: 10px;
  margin-bottom: 12px;
}

.chief-metrics article {
  display: flex;
  min-height: 196px;
  min-width: 0;
  padding: 12px;
  overflow: hidden;
  flex-direction: column;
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
  color: #76878e;
  font-size: 8px;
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

.donut-layout {
  display: grid;
  grid-template-columns: minmax(64px, 0.85fr) minmax(68px, 1fr);
  flex: 1;
  align-items: center;
  gap: 6px;
  min-height: 0;
  padding-top: 8px;
}

.metric-donut {
  position: relative;
  display: grid;
  width: min(82px, 100%);
  aspect-ratio: 1;
  place-items: center;
  justify-self: center;
  border-radius: 50%;
  box-shadow: 0 7px 18px rgba(0, 103, 125, 0.12);
}

.metric-donut::after {
  position: absolute;
  inset: 24%;
  border-radius: 50%;
  content: "";
  background: #fff;
  box-shadow: inset 0 0 0 1px #e1eef1;
}

.metric-donut-center {
  z-index: 1;
  display: flex;
  align-items: center;
  flex-direction: column;
  color: #6a7e85;
  line-height: 1;
}

.metric-donut-center strong {
  color: #14323a;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 17px;
}

.metric-donut-center span {
  margin-top: 3px;
  font-size: 8px;
}

.donut-legend {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
}

.donut-legend-item {
  display: grid;
  grid-template-columns: 7px minmax(0, 1fr) auto;
  align-items: center;
  gap: 4px;
  color: #536a72;
  font-size: 8px;
}

.donut-legend-item i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.donut-legend-item span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.donut-legend-item b {
  color: #173941;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 8px;
}

.metric-bar-chart {
  position: relative;
  flex: 1;
  min-height: 118px;
  margin-top: 9px;
  padding: 16px 2px 0;
  border-bottom: 1px solid #c8dce1;
}

.metric-bar-lines {
  position: absolute;
  inset: 18px 0 28px;
  display: flex;
  justify-content: space-between;
  flex-direction: column;
  pointer-events: none;
}

.metric-bar-lines span {
  width: 100%;
  border-top: 1px dashed #dbe8ec;
}

.metric-bar-series {
  position: absolute;
  inset: 18px 2px 0;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  align-items: stretch;
  gap: 4px;
}

.metric-bar-item {
  display: grid;
  min-width: 0;
  grid-template-rows: minmax(0, 1fr) 27px;
}

.metric-bar-track {
  display: flex;
  min-height: 0;
  align-items: flex-end;
  justify-content: center;
}

.metric-bar-fill {
  position: relative;
  display: block;
  width: min(30px, 68%);
  min-height: 3px;
  border-radius: 3px 3px 0 0;
  background: linear-gradient(180deg, #42a3b5 0%, var(--water-primary) 100%);
  box-shadow: 0 4px 9px rgba(0, 103, 125, 0.13);
}

.metric-bar-fill b {
  position: absolute;
  top: -14px;
  left: 50%;
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  font-weight: 650;
  transform: translateX(-50%);
}

.metric-bar-item > small {
  align-self: end;
  min-width: 0;
  overflow: hidden;
  color: #577078;
  font-size: 8px;
  line-height: 18px;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chief-card {
  overflow: hidden;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 7px 20px rgba(20, 55, 67, 0.05);
}

.chief-card-toolbar {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--water-line-soft);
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
  background: #f4f5f6;
}

.directory-search:focus-within,
.filter-actions select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.08);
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

.filter-actions select {
  height: 34px;
  padding: 0 9px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  outline: none;
  color: #33444b;
  background: #f4f5f6;
  font-size: 14px;
}

.filter-query,
.filter-reset {
  height: 34px;
  padding: 0 13px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
}

.filter-query {
  border-color: var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.filter-query:hover {
  border-color: var(--water-primary-hover);
  background: var(--water-primary-hover);
}

.filter-reset {
  color: #5f737a;
  background: #f7fbfc;
}

.filter-reset:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #fff;
}

.table-scroll {
  min-height: 360px;
  overflow-x: auto;
}

.chief-table {
  width: 100%;
  min-width: 880px;
  border-collapse: collapse;
  table-layout: fixed;
}

.chief-table th {
  height: 52px;
  padding: 0 8px;
  border-bottom: 1px solid var(--water-line);
  color: #53636a;
  background: #f0f2f4;
  font-size: 14px;
  font-weight: 600;
  text-align: left;
  line-height: 1.25;
  white-space: normal;
}

.chief-table td {
  height: 58px;
  padding: 7px 8px;
  border-bottom: 1px solid #dce7ec;
  color: #2e3f46;
  background: #fff;
  font-size: 14px;
  vertical-align: middle;
}

.chief-table tr:hover td {
  background: #f7f8f9;
}

.chief-table th:nth-child(1) {
  width: 60px;
}

.chief-table th:nth-child(2) {
  width: 110px;
}

.chief-table th:nth-child(3) {
  width: 75px;
}

.chief-table th:nth-child(4) {
  width: 75px;
}

.chief-table th:nth-child(5) {
  width: 120px;
}

.chief-table th:nth-child(6) {
  width: 250px;
}

.chief-table th:nth-child(7) {
  width: 190px;
}

.chief-index {
  color: #83949a !important;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px !important;
  text-align: center !important;
}

.chief-name-button {
  padding: 0;
  border: 0;
  color: #1f5967;
  background: transparent;
  font-size: 14px;
  font-weight: 600;
}

.chief-name-button:hover {
  color: var(--water-primary);
  text-decoration: underline;
}

.managed-section-link {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
  padding: 3px 4px;
  border: 0;
  border-radius: 3px;
  color: #334a52;
  background: transparent;
  font-size: 14px;
  text-align: left;
}

.managed-section-link span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.managed-section-link svg {
  flex: 0 0 13px;
  color: var(--water-primary);
  font-size: 13px;
}

.managed-section-link:hover {
  color: var(--water-primary);
  background: #eef8fa;
}

.mono {
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 14px;
  white-space: nowrap;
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
  color: #fff;
  background: var(--water-primary);
}

.level-师级 {
  color: #27679a;
  background: #e8f2fb;
}

.level-团级 {
  color: #936514;
  background: #fbf1dc;
}

.level-连级 {
  color: #347453;
  background: #e8f5ee;
}

.empty-table {
  height: 180px !important;
  color: #819097 !important;
  text-align: center;
}

.table-footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border-top: 1px solid var(--water-line-soft);
  color: #7b898f;
  background: #f7f8f9;
  font-size: 11px;
}

.dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 90;
  display: grid;
  place-items: center;
  padding: 18px;
  background: rgba(14, 32, 38, 0.42);
}

.chief-detail-dialog {
  width: min(560px, 100%);
  overflow: hidden;
  border: 1px solid var(--water-line);
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 22px 60px rgba(9, 33, 42, 0.24);
}

.chief-detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 9px;
  margin: 0;
  padding: 18px;
}

.chief-detail-grid > div {
  display: flex;
  min-height: 58px;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
  padding: 9px 11px;
  border: 1px solid #d7e4e7;
  border-radius: 4px;
  background: #f8fbfc;
}

.chief-detail-grid > div.wide {
  grid-column: 1 / -1;
}

.chief-detail-grid dt {
  color: #809096;
  font-size: 9px;
}

.chief-detail-grid dd {
  margin: 0;
  color: #2d444c;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.5;
}

.managed-water-field {
  justify-content: flex-start !important;
}

.managed-water-detail {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.managed-water-table-wrap {
  overflow-x: auto;
  border: 1px solid #d7e4e7;
  border-radius: 4px;
  background: #fff;
}

.managed-water-table {
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
  table-layout: fixed;
}

.managed-water-table th,
.managed-water-table td {
  padding: 7px 9px;
  border-bottom: 1px solid #e0eaed;
  color: #3f555d;
  font-size: 10px;
  line-height: 1.45;
  text-align: left;
  vertical-align: middle;
}

.managed-water-table th {
  color: #6c7f86;
  background: #f4f8f9;
  font-weight: 650;
}

.managed-water-table th:nth-child(1) {
  width: 28%;
}

.managed-water-table th:nth-child(2) {
  width: 31%;
}

.managed-water-table th:nth-child(3) {
  width: 25%;
}

.managed-water-table th:nth-child(4) {
  width: 16%;
}

.managed-water-table tbody tr:last-child td {
  border-bottom: 0;
}

.managed-water-table .mono {
  font-size: 10px;
  white-space: normal;
  word-break: break-all;
}

.dialog-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 17px 18px 14px;
  border-bottom: 1px solid var(--water-line-soft);
}

.dialog-head span {
  color: var(--water-primary);
  font-size: 9px;
}

.dialog-head h2 {
  margin: 3px 0 0;
  font-size: 17px;
}

.dialog-head > button {
  display: grid;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 0;
  border-radius: 4px;
  color: #63747b;
  background: #f1f6f8;
  font-size: 18px;
}

.dialog-foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 18px 16px;
  border-top: 1px solid var(--water-line-soft);
  background: #f8fbfd;
}

@media (max-width: 1100px) {
  .chief-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .chief-page {
    padding: 14px;
  }

  .chief-layout {
    grid-template-columns: 1fr;
  }

  .chief-division-tree {
    position: static;
    height: min(520px, 62vh);
    min-height: 390px;
  }

  .chief-card-toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .filter-actions {
    width: 100%;
  }

  .directory-search {
    flex: 1;
    width: auto;
  }
}

@media (max-width: 560px) {
  .chief-metrics {
    grid-template-columns: 1fr;
  }

  .filter-actions {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }

  .chief-detail-grid {
    grid-template-columns: 1fr;
  }

  .chief-detail-grid > div.wide {
    grid-column: auto;
  }

  .full-field {
    grid-column: auto;
  }
}
</style>
