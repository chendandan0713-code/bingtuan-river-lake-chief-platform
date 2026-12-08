<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ExportIcon,
  LocationIcon,
  SearchIcon,
} from 'tdesign-icons-vue-next'
import {
  lakeEntries,
  managementLevels,
  reservoirDivisions,
  reservoirEntries,
  riverEntries,
  type ReservoirStatEntry,
  type WaterEntry,
} from '@/data/platform'

const route = useRoute()
const router = useRouter()
const rivers = ref<WaterEntry[]>([...riverEntries])
const lakes = ref<WaterEntry[]>([...lakeEntries])
const searchText = ref('')
const levelFilter = ref('全部管理级别')

const riverStats = [
  { level: '兵团级', rivers: 0, sections: 9 },
  { level: '师级', rivers: 4, sections: 51 },
  { level: '团级', rivers: 30, sections: 271 },
  { level: '连级', rivers: 1, sections: 665 },
]

const lakeStats = {
  total: 1,
  sections: 2,
  dominantLevel: '连级',
}

const reservoirLevels: ReservoirStatEntry['managementLevel'][] = ['师级', '团级', '连级']
const reservoirTypes: ReservoirStatEntry['type'][] = ['大型水库', '中型水库', '小型水库']
const reservoirTypeFilter = ref('全部类型')
const reservoirDivisionFilter = ref('全部行政区划')
const floodControlFilter = ref('全部防洪任务')
const toastText = ref('')

const currentTab = computed<'river' | 'lake'>(() => (route.query.tab === 'lake' ? 'lake' : 'river'))
const currentEntries = computed(() => (currentTab.value === 'river' ? rivers.value : lakes.value))
const currentPage = ref(1)
const pageSize = 5

const filteredEntries = computed(() => {
  const keyword = searchText.value.trim().toLowerCase()
  return currentEntries.value.filter((entry) => {
    const matchSection =
      entry.profile?.sections.some(
        (section) =>
          section.name.toLowerCase().includes(keyword) ||
          section.sectionCode.toLowerCase().includes(keyword),
      ) ??
      entry.sectionName?.toLowerCase().includes(keyword) ??
      false
    const matchText =
      !keyword ||
      entry.name.toLowerCase().includes(keyword) ||
      entry.code.toLowerCase().includes(keyword) ||
      entry.division.toLowerCase().includes(keyword) ||
      entry.chief.toLowerCase().includes(keyword) ||
      matchSection
    const matchLevel =
      levelFilter.value === '全部管理级别' || entry.managementLevel === levelFilter.value
    return matchText && matchLevel
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredEntries.value.length / pageSize)))
const paginatedEntries = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredEntries.value.slice(start, start + pageSize)
})
const pageNumbers = computed(() => Array.from({ length: totalPages.value }, (_, index) => index + 1))

watch(
  () => route.query.tab,
  () => {
    searchText.value = ''
    levelFilter.value = '全部管理级别'
  },
)

watch([searchText, levelFilter, currentTab], () => {
  currentPage.value = 1
})

watch(totalPages, (pages) => {
  if (currentPage.value > pages) currentPage.value = pages
})

const filteredReservoirs = computed(() =>
  reservoirEntries.filter((entry) => {
    const matchType = reservoirTypeFilter.value === '全部类型' || entry.type === reservoirTypeFilter.value
    const matchDivision =
      reservoirDivisionFilter.value === '全部行政区划' ||
      entry.division === reservoirDivisionFilter.value
    const matchFloodControl =
      floodControlFilter.value === '全部防洪任务' ||
      (floodControlFilter.value === '具备防洪任务' ? entry.floodControlTask : !entry.floodControlTask)
    return matchType && matchDivision && matchFloodControl
  }),
)

const reservoirLevelStats = computed(() =>
  reservoirLevels.map((level) => ({
    level,
    count: filteredReservoirs.value.filter((entry) => entry.managementLevel === level).length,
  })),
)

const reservoirScaleMax = computed(() => {
  const maxCount = Math.max(...reservoirLevelStats.value.map((item) => item.count), 0)
  return Math.max(20, Math.ceil(maxCount / 20) * 20)
})

const reservoirScaleTicks = computed(() =>
  Array.from({ length: 7 }, (_, index) =>
    Math.round(reservoirScaleMax.value - (reservoirScaleMax.value / 6) * index),
  ),
)

const hasReservoirFilters = computed(
  () =>
    reservoirTypeFilter.value !== '全部类型' ||
    reservoirDivisionFilter.value !== '全部行政区划' ||
    floodControlFilter.value !== '全部防洪任务',
)

const resetReservoirFilters = () => {
  reservoirTypeFilter.value = '全部类型'
  reservoirDivisionFilter.value = '全部行政区划'
  floodControlFilter.value = '全部防洪任务'
}

const barHeight = (count: number) => `${(count / reservoirScaleMax.value) * 100}%`

const setTab = (tab: 'river' | 'lake') => {
  router.replace({
    path: '/base/river-lake',
    query: tab === 'lake' ? { tab: 'lake' } : {},
  })
}

const showToast = (text: string) => {
  toastText.value = text
  window.setTimeout(() => {
    toastText.value = ''
  }, 2400)
}

const formatRiverDivision = (division: string) => `兵团 / ${division}`
const formatLakeArea = (area: string) => area.replace(/^水域\s*/, '')

const exportDirectory = () => {
  const headers =
    currentTab.value === 'river'
      ? ['河流名称', '河流编号', '河段编码', '长度', '行政区划', '河流图片', '最高管理级别']
      : ['湖泊名称', '湖泊编号', '湖片名称', '湖泊面积', '行政区划', '湖泊图片', '最高管理级别']
  const rows = filteredEntries.value.map((entry) =>
    currentTab.value === 'river'
      ? [
          entry.name,
          entry.code,
          entry.sectionCode,
          entry.length,
          formatRiverDivision(entry.division),
          entry.imageName,
          entry.managementLevel,
        ]
      : [
          entry.name,
          entry.code,
          entry.sectionName ?? '',
          formatLakeArea(entry.length),
          entry.division,
          entry.imageName,
          entry.managementLevel,
        ],
  )
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
    .join('\r\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${currentTab.value === 'river' ? '河流' : '湖泊'}名录_BT-2026.12.csv`
  link.click()
  URL.revokeObjectURL(url)
  showToast('名录表已导出')
}
</script>

<template>
  <section class="directory-page">
    <div class="directory-surface">
      <div class="directory-toolbar">
        <span class="eyebrow">基础信息 / 河湖库名录</span>
      </div>

      <div class="statistics-grid">
        <article class="statistics-panel river-panel">
          <header class="panel-head">
            <span class="panel-mark">河</span>
            <div>
              <h2>河流统计</h2>
              <p>按最高管理级别汇总</p>
            </div>
          </header>

          <div class="summary-line">
            共有 <strong>35</strong> 条河流，<strong>996</strong> 段河段
          </div>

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
          <header class="panel-head">
            <span class="panel-mark">湖</span>
            <div>
              <h2>湖泊统计</h2>
              <p>湖泊与湖片数量构成</p>
            </div>
          </header>

          <div class="summary-line">
            共有 <strong>{{ lakeStats.total }}</strong> 个湖泊，<strong>{{ lakeStats.sections }}</strong> 个湖片
          </div>

          <div class="lake-chart-wrap">
            <div class="lake-donut">
              <div class="donut-center">
                <strong>{{ lakeStats.total }}</strong>
                <span>个湖泊</span>
              </div>
            </div>
            <div class="lake-legend">
              <span class="legend-dot"></span>
              <span>{{ lakeStats.dominantLevel }}</span>
              <strong>{{ lakeStats.sections }} 个湖片</strong>
            </div>
          </div>

        </article>

        <article class="statistics-panel reservoir-panel">
          <header class="panel-head">
            <span class="panel-mark">库</span>
            <div>
              <h2>水库统计</h2>
              <p>按管理级别统计水库数量</p>
            </div>
          </header>

          <div class="reservoir-filters">
            <label>
              <span>水库类型</span>
              <select v-model="reservoirTypeFilter">
                <option>全部类型</option>
                <option v-for="type in reservoirTypes" :key="type">{{ type }}</option>
              </select>
            </label>
            <label>
              <span>行政区划</span>
              <select v-model="reservoirDivisionFilter">
                <option>全部行政区划</option>
                <option v-for="division in reservoirDivisions" :key="division">{{ division }}</option>
              </select>
            </label>
            <label>
              <span>是否具备防洪任务</span>
              <select v-model="floodControlFilter">
                <option>全部防洪任务</option>
                <option>具备防洪任务</option>
                <option>无防洪任务</option>
              </select>
            </label>
          </div>

          <div class="reservoir-summary">
            <div>
              共有 <strong>{{ filteredReservoirs.length }}</strong> 座水库
            </div>
            <button v-if="hasReservoirFilters" type="button" @click="resetReservoirFilters">重置筛选</button>
          </div>

          <div class="bar-chart" aria-label="水库管理级别统计图">
            <div class="bar-axis">
              <span v-for="tick in reservoirScaleTicks" :key="tick">{{ tick }}</span>
            </div>
            <div class="bar-plot">
              <div class="grid-lines" aria-hidden="true">
                <span v-for="line in 6" :key="line"></span>
              </div>
              <div class="bar-series">
                <div
                  v-for="item in reservoirLevelStats"
                  :key="item.level"
                  class="bar-column"
                  :style="{ height: barHeight(item.count) }"
                >
                  <b>{{ item.count }}</b>
                  <span></span>
                </div>
              </div>
              <div class="bar-labels">
                <span v-for="item in reservoirLevelStats" :key="item.level">{{ item.level }}</span>
              </div>
            </div>
          </div>

        </article>
      </div>

      <div class="directory-list-card">
        <div class="list-toolbar">
          <div class="directory-tabs" role="tablist" aria-label="河湖类型">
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
          </div>

          <div class="list-actions">
            <label class="directory-search">
              <SearchIcon />
              <input v-model="searchText" type="search" placeholder="搜索名称、编码或团连..." aria-label="搜索河湖库名录" />
            </label>
            <select v-model="levelFilter" class="level-filter" aria-label="按管理级别筛选">
              <option v-for="level in managementLevels" :key="level" :value="level">{{ level }}</option>
            </select>
            <button type="button" class="secondary-action" @click="exportDirectory">
              <ExportIcon />
              导出名录表
            </button>
          </div>
        </div>

        <div class="table-meta">
          <span>
            当前展示 {{ paginatedEntries.length }} / {{ filteredEntries.length }} 条{{
              currentTab === 'river' ? '河流' : '湖泊'
            }}记录
          </span>
          <span>{{ currentTab === 'river' ? '编码规则：兵 / 师 / 团 / 连四级' : '湖片关联：师 / 团 / 连三级' }}</span>
        </div>

        <div class="table-scroll">
          <table class="directory-table" :class="{ 'lake-table': currentTab === 'lake' }">
            <thead>
              <tr v-if="currentTab === 'river'">
                <th>河流名称</th>
                <th>河流编号</th>
                <th>河段编码</th>
                <th>长度</th>
                <th>行政区划</th>
                <th>河流图片</th>
                <th>最高管理级别</th>
                <th>操作</th>
              </tr>
              <tr v-else>
                <th>湖泊名称</th>
                <th>湖泊编号</th>
                <th>湖片名称</th>
                <th>湖泊面积</th>
                <th>行政区划</th>
                <th>湖泊图片</th>
                <th>最高管理级别</th>
              </tr>
            </thead>
            <tbody>
              <template v-if="currentTab === 'river'">
                <tr v-for="entry in paginatedEntries" :key="entry.id">
                  <td>
                    <button type="button" class="name-link">{{ entry.name }}</button>
                    <small>{{ entry.type }}</small>
                  </td>
                  <td class="mono">{{ entry.code }}</td>
                  <td class="mono">{{ entry.sectionCode }}</td>
                  <td>{{ entry.length }}</td>
                  <td>{{ formatRiverDivision(entry.division) }}</td>
                  <td>
                    <span class="image-file">
                      <span class="file-symbol"></span>
                      {{ entry.imageName }}
                    </span>
                  </td>
                  <td>
                    <span class="level-tag" :class="`level-${entry.managementLevel}`">{{ entry.managementLevel }}</span>
                  </td>
                  <td>
                    <button type="button" class="map-link" @click="router.push({ path: '/overview', query: { focus: entry.id } })">
                      <LocationIcon />
                      一张图定位
                    </button>
                  </td>
                </tr>
              </template>
              <template v-else>
                <tr v-for="entry in paginatedEntries" :key="entry.id">
                  <td>
                    <button type="button" class="name-link">{{ entry.name }}</button>
                  </td>
                  <td class="mono">{{ entry.code }}</td>
                  <td>{{ entry.sectionName }}</td>
                  <td>{{ formatLakeArea(entry.length) }}</td>
                  <td>{{ entry.division }}</td>
                  <td>
                    <span class="image-file">
                      <span class="file-symbol"></span>
                      {{ entry.imageName }}
                    </span>
                  </td>
                  <td>
                    <span class="level-tag" :class="`level-${entry.managementLevel}`">{{ entry.managementLevel }}</span>
                  </td>
                </tr>
              </template>
              <tr v-if="!filteredEntries.length">
                <td :colspan="currentTab === 'river' ? 8 : 7" class="empty-table">未找到匹配的名录数据</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="table-footer">
          <span>数据来源：兵团河湖长制基础信息库</span>
          <div class="table-pagination" aria-label="名录分页">
            <span>共 {{ filteredEntries.length }} 条</span>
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

    <div v-if="toastText" class="toast-message">{{ toastText }}</div>
  </section>
</template>

<style scoped>
.directory-page {
  --water-primary: #59666d;
  --water-primary-soft: #edf0f1;
  --water-line: #d6dce0;
  --water-line-soft: #e5e9ec;
  --water-canvas: #f2f4f5;
  position: relative;
  min-height: 100%;
  padding: 20px;
  background:
    linear-gradient(90deg, rgba(76, 84, 90, 0.032) 1px, transparent 1px),
    linear-gradient(rgba(76, 84, 90, 0.032) 1px, transparent 1px),
    #f1f3f4;
  background-size: 22px 22px;
}

.directory-surface {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 130px);
}

.directory-toolbar {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.eyebrow {
  display: block;
  color: var(--water-primary);
  font-size: 10px;
  font-weight: 600;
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
  min-height: 300px;
  margin-bottom: 14px;
}

.statistics-panel {
  display: flex;
  min-width: 0;
  min-height: 300px;
  overflow: hidden;
  flex-direction: column;
  border: 0;
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 7px 20px rgba(20, 55, 67, 0.045);
}

.panel-head {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 54px;
  padding: 9px 13px;
  border-bottom: 1px solid var(--water-line-soft);
  background: linear-gradient(90deg, #f5f6f7 0%, #fff 72%);
}

.panel-mark {
  display: grid;
  flex: 0 0 32px;
  width: 32px;
  height: 32px;
  place-items: center;
  border: 1px solid rgba(78, 88, 95, 0.2);
  border-radius: 4px;
  color: var(--water-primary);
  background: #eff1f2;
  font-family: "STKaiti", "KaiTi", serif;
  font-size: 16px;
  font-weight: 700;
}

.panel-head h2 {
  margin: 0;
  color: #20343b;
  font-size: 14px;
  font-weight: 650;
}

.panel-head p {
  margin: 3px 0 0;
  color: #849197;
  font-size: 9px;
}

.summary-line {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
  min-height: 48px;
  padding: 8px 12px;
  border-bottom: 1px dashed #d7e3e7;
  color: #63737a;
  font-size: 10px;
  text-align: center;
}

.summary-line strong {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 18px;
  font-weight: 650;
}

.level-stat-list {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  justify-content: flex-start;
  padding: 2px 18px;
}

.level-stat-row {
  display: grid;
  flex: 1;
  grid-template-columns: 8px 1fr auto;
  align-items: center;
  gap: 10px;
  min-height: 38px;
  border-bottom: 1px dashed #dbe5e9;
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
  background: #a3abb0;
}

.marker-兵团级 {
  background: #4e5b62;
}

.marker-师级 {
  background: #717e85;
}

.marker-团级 {
  background: #99a3a9;
}

.marker-连级 {
  background: #c1c8cc;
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
  color: #667279;
  font-size: 12px;
}

.lake-chart-wrap {
  display: flex;
  flex: 1;
  min-height: 0;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 8px;
  padding: 8px 12px;
}

.lake-donut {
  position: relative;
  display: grid;
  width: min(126px, 62%);
  aspect-ratio: 1;
  place-items: center;
  border-radius: 50%;
  background: conic-gradient(var(--water-primary) 0 360deg);
  box-shadow: 0 10px 30px rgba(63, 70, 75, 0.1);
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
  font-size: 24px;
  line-height: 1;
}

.donut-center span {
  margin-top: 3px;
  font-size: 9px;
}

.lake-legend {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #5d6d74;
  font-size: 10px;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--water-primary);
}

.lake-legend strong {
  color: var(--water-primary);
  font-size: 11px;
}

.reservoir-filters {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 6px;
  padding: 7px 10px;
  border-bottom: 1px solid var(--water-line-soft);
  background: #f7f8f9;
}

.reservoir-filters label {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.reservoir-filters label > span {
  overflow: hidden;
  color: #6d7d84;
  font-size: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.reservoir-filters select {
  width: 100%;
  height: 28px;
  padding: 0 6px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  outline: none;
  color: #34464d;
  background: #fff;
  font-size: 9px;
}

.reservoir-filters select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(82, 91, 97, 0.08);
}

.reservoir-summary {
  display: flex;
  min-height: 40px;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 14px;
  border-bottom: 1px dashed #d7e3e7;
  color: #64747b;
  font-size: 10px;
}

.reservoir-summary strong {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 18px;
}

.reservoir-summary button {
  padding: 0;
  border: 0;
  color: var(--water-primary);
  background: transparent;
  font-size: 9px;
}

.reservoir-summary button:hover {
  text-decoration: underline;
}

.bar-chart {
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr);
  flex: 1;
  min-height: 108px;
  gap: 4px;
  padding: 10px 13px 6px 6px;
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
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: end;
  gap: 22px;
}

.bar-column {
  position: relative;
  width: min(42px, 72%);
  min-height: 1px;
  justify-self: center;
  border-radius: 3px 3px 0 0;
  background: linear-gradient(180deg, #87939a 0%, #5c686f 100%);
  box-shadow: 0 4px 10px rgba(62, 69, 74, 0.1);
  transition: height 180ms ease;
}

.bar-column b {
  position: absolute;
  top: -15px;
  left: 50%;
  color: #59666d;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 9px;
  font-weight: 600;
  transform: translateX(-50%);
}

.bar-column > span {
  position: absolute;
  inset: 0;
  border: 1px solid rgba(70, 78, 84, 0.13);
  border-radius: inherit;
}

.bar-labels {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  color: #5f7077;
  font-size: 9px;
  text-align: center;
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
  color: #3e4e55;
  background: #f1f3f4;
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
  background: #f4f5f6;
}

.directory-search:focus-within,
.level-filter:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(82, 91, 97, 0.08);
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
  background: #f4f5f6;
  font-size: 14px;
}

.table-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 14px;
  color: #77868d;
  background: #f7f8f9;
  font-size: 9px;
}

.table-scroll {
  min-height: 360px;
  overflow-x: auto;
}

.directory-table {
  width: 100%;
  min-width: 940px;
  border-collapse: collapse;
  table-layout: fixed;
}

.directory-table th {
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
  background: #f7f8f9;
}

.directory-table th:nth-child(1) {
  width: 125px;
}

.directory-table th:nth-child(2) {
  width: 120px;
}

.directory-table th:nth-child(3) {
  width: 125px;
}

.directory-table th:nth-child(4) {
  width: 65px;
}

.directory-table th:nth-child(5) {
  width: 180px;
}

.directory-table th:nth-child(6) {
  width: 125px;
}

.directory-table th:nth-child(7) {
  width: 95px;
}

.directory-table th:nth-child(8) {
  width: 105px;
}

.directory-table.lake-table {
  min-width: 940px;
}

.lake-table th:nth-child(1) {
  width: 130px;
}

.lake-table th:nth-child(2) {
  width: 125px;
}

.lake-table th:nth-child(3) {
  width: 145px;
}

.lake-table th:nth-child(4) {
  width: 100px;
}

.lake-table th:nth-child(5) {
  width: 170px;
}

.lake-table th:nth-child(6) {
  width: 170px;
}

.lake-table th:nth-child(7) {
  width: 100px;
}

.directory-table td:first-child {
  position: relative;
}

.directory-table td:first-child small {
  margin-left: 6px;
  color: #87949a;
  font-size: 14px;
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

.mono {
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 14px;
  white-space: nowrap;
}

.image-file {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  max-width: 100%;
  overflow: hidden;
  color: #47585f;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-symbol {
  position: relative;
  display: inline-block;
  flex: 0 0 12px;
  width: 12px;
  height: 14px;
  border: 1px solid var(--water-primary);
  border-radius: 1px;
}

.file-symbol::after {
  position: absolute;
  right: 2px;
  bottom: 3px;
  left: 2px;
  height: 1px;
  content: "";
  background: var(--water-primary);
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
  color: #435159;
  background: #e4e9ec;
}

.level-团级 {
  color: #635a49;
  background: #eeeae3;
}

.level-连级 {
  color: #536169;
  background: #ebeff1;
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
  background: #f7f8f9;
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
  color: #aebbc0;
  background: #f4f8f9;
  cursor: not-allowed;
}

.toast-message {
  position: fixed;
  top: 78px;
  left: 50%;
  z-index: 100;
  padding: 9px 15px;
  border: 1px solid #cbd2d6;
  border-radius: 4px;
  color: #49565d;
  background: #f0f2f3;
  box-shadow: 0 8px 24px rgba(52, 59, 64, 0.12);
  font-size: 11px;
  transform: translateX(-50%);
}

@media (max-width: 1100px) {
  .statistics-grid {
    grid-template-columns: 1fr;
  }

  .statistics-panel {
    min-height: 460px;
  }

  .lake-donut {
    width: 190px;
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

  .directory-toolbar {
    align-items: flex-start;
    flex-direction: column;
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
  .list-actions .secondary-action {
    flex: 1;
  }

  .reservoir-filters {
    grid-template-columns: 1fr;
  }
}
</style>
