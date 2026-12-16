<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  ChartLineIcon,
  CheckCircleIcon,
  DataDisplayIcon,
  LocationIcon,
  RefreshIcon,
  SearchIcon,
  TimeIcon,
} from 'tdesign-icons-vue-next'
import TablePagination from '@/components/TablePagination.vue'
import { useTablePagination } from '@/composables/useTablePagination'
import {
  monitoringDataSources,
  monitoringStationCategories,
  monitoringStations,
  type MonitoringStation,
} from '@/data/monitoring'

const route = useRoute()
const keyword = ref('')
const categoryFilter = ref('全部类别')
const sourceFilter = ref('全部来源')
const initialStation =
  monitoringStations.find((station) => station.id === route.query.station) ??
  monitoringStations[0]
const selectedStationId = ref(initialStation?.id ?? '')

const matchesFilters = (station: MonitoringStation) => {
  const search = keyword.value.trim().toLowerCase()
  const matchesKeyword =
    !search ||
    [
      station.name,
      station.code,
      station.region,
      station.waterName,
      station.category,
      station.dataSource,
    ].some((value) => value.toLowerCase().includes(search))

  return (
    matchesKeyword &&
    (categoryFilter.value === '全部类别' || station.category === categoryFilter.value) &&
    (sourceFilter.value === '全部来源' || station.dataSource === sourceFilter.value)
  )
}

const filteredStations = computed(() => monitoringStations.filter(matchesFilters))
const stationPageSize = 8
const {
  page: stationPage,
  pageRows: paginatedStations,
  resetPage: resetStationPage,
} = useTablePagination(filteredStations, stationPageSize)

const selectedStation = computed(
  () =>
    filteredStations.value.find((station) => station.id === selectedStationId.value) ??
    filteredStations.value[0] ??
    monitoringStations[0],
)

const selectStation = (station: MonitoringStation) => {
  selectedStationId.value = station.id
}

const goStationPage = (page: number) => {
  stationPage.value = page
  const firstStation = paginatedStations.value[0]
  if (firstStation) selectedStationId.value = firstStation.id
}

const resetFilters = () => {
  keyword.value = ''
  categoryFilter.value = '全部类别'
  sourceFilter.value = '全部来源'
}

watch(
  () => route.query.station,
  (stationId) => {
    if (
      typeof stationId === 'string' &&
      monitoringStations.some((station) => station.id === stationId)
    ) {
      selectedStationId.value = stationId
    }
  },
)

watch(filteredStations, (stations) => {
  resetStationPage()
  const firstStation = stations[0]
  if (firstStation) selectedStationId.value = firstStation.id
})

const onlineCount = monitoringStations.filter((station) => station.status === '在线').length
const attentionCount = monitoringStations.length - onlineCount
const dataPassRate = '96.8%'

const metricItems = computed(() => {
  if (!selectedStation.value) return []
  const metrics = selectedStation.value.metrics

  return [
    { label: '水位', value: metrics.waterLevel, note: '实时水位', tone: 'teal' },
    { label: '流量', value: metrics.flow, note: '瞬时流量', tone: 'blue' },
    { label: 'pH', value: metrics.ph, note: '水质酸碱度', tone: 'green' },
    {
      label: '溶解氧',
      value: metrics.dissolvedOxygen,
      note: '水体溶解氧',
      tone: 'blue',
    },
    { label: '浊度', value: metrics.turbidity, note: '水质浊度', tone: 'amber' },
    { label: '水温', value: metrics.temperature, note: '水体温度', tone: 'teal' },
  ]
})

const trendRows = computed(() => {
  if (!selectedStation.value) return []
  const base = Number.parseFloat(selectedStation.value.metrics.waterLevel) || 3.2
  const seed = Number.parseInt(selectedStation.value.id.slice(-3), 10) || 1

  return Array.from({ length: 24 }, (_, index) => {
    const hour = index
    const amplitude = 0.09 + (seed % 4) * 0.025
    const value = base + Math.sin((index + seed % 3) * 0.72) * amplitude
    return {
      time: `${String(hour).padStart(2, '0')}:00`,
      value: Number(value.toFixed(2)),
    }
  })
})

const trendChart = computed(() => {
  const rows = trendRows.value
  if (!rows.length) {
    return { points: [], polyline: '', area: '' }
  }

  const values = rows.map((row) => row.value)
  const min = Math.min(...values) - 0.08
  const max = Math.max(...values) + 0.08
  const range = Math.max(max - min, 0.1)
  const left = 52
  const right = 704
  const top = 24
  const bottom = 150
  const points = rows.map((row, index) => ({
    ...row,
    x: left + (index * (right - left)) / Math.max(rows.length - 1, 1),
    y: top + ((max - row.value) / range) * (bottom - top),
  }))
  const polyline = points.map((point) => `${point.x},${point.y}`).join(' ')
  const area = `${left},${bottom} ${polyline} ${right},${bottom}`

  return { points, polyline, area }
})

const statusTone = (status: MonitoringStation['status']) => {
  if (status === '在线') return 'is-online'
  if (status === '异常') return 'is-warning'
  return 'is-offline'
}
</script>

<template>
  <section class="monitor-page">
    <header class="monitor-page-head">
      <div>
        <span class="monitor-page-icon"><DataDisplayIcon /></span>
        <div>
          <h1>监控数据</h1>
          <p>按监测站名称、类别和所在河湖查看实时监测数据。</p>
        </div>
      </div>
      <span class="monitor-update">
        <TimeIcon />
        数据更新时间 2026-12-15 16:40
      </span>
    </header>

    <div class="monitor-stat-grid">
      <article class="monitor-stat tone-teal">
        <span>接入监测站</span>
        <strong>{{ monitoringStations.length }}</strong>
        <small>覆盖兵团重点河湖断面</small>
      </article>
      <article class="monitor-stat tone-green">
        <span>在线站点</span>
        <strong>{{ onlineCount }}</strong>
        <small>实时数据正常回传</small>
      </article>
      <article class="monitor-stat tone-blue">
        <span>数据完整率</span>
        <strong>{{ dataPassRate }}</strong>
        <small>近 24 小时有效数据占比</small>
      </article>
      <article class="monitor-stat tone-amber">
        <span>需关注站点</span>
        <strong>{{ attentionCount }}</strong>
        <small>离线或数据异常</small>
      </article>
    </div>

    <div class="monitor-filter-bar">
      <label class="monitor-search">
        <SearchIcon />
        <input
          v-model="keyword"
          type="search"
          placeholder="搜索站点名称、编码、地区或河湖..."
          aria-label="搜索监测站点"
        />
      </label>
      <label class="monitor-select">
        <span class="sr-only">监测站类别</span>
        <select v-model="categoryFilter" aria-label="监测站类别">
          <option>全部类别</option>
          <option v-for="category in monitoringStationCategories" :key="category">
            {{ category }}
          </option>
        </select>
      </label>
      <label class="monitor-select">
        <span class="sr-only">数据来源</span>
        <select v-model="sourceFilter" aria-label="数据来源">
          <option>全部来源</option>
          <option v-for="source in monitoringDataSources" :key="source">{{ source }}</option>
        </select>
      </label>
      <button type="button" class="monitor-reset" @click="resetFilters">
        <RefreshIcon />
        重置
      </button>
      <span class="monitor-filter-count">匹配 {{ filteredStations.length }} 个站点</span>
    </div>

    <div class="monitor-workbench">
      <aside class="monitor-station-panel" aria-label="监测站点列表">
        <header>
          <div>
            <strong>监测站点</strong>
            <small>按站点名称展示监测入口</small>
          </div>
          <span>{{ filteredStations.length }}</span>
        </header>

        <div v-if="paginatedStations.length" class="monitor-station-list">
          <button
            v-for="station in paginatedStations"
            :key="station.id"
            type="button"
            class="monitor-station-card"
            :class="{ 'is-active': selectedStation.id === station.id }"
            @click="selectStation(station)"
          >
            <span class="station-state" :class="statusTone(station.status)"></span>
            <span class="station-card-copy">
              <strong>{{ station.name }}</strong>
              <small>{{ station.waterName }} · {{ station.category }}</small>
            </span>
            <span class="station-card-status" :class="statusTone(station.status)">
              {{ station.status }}
            </span>
          </button>
        </div>
        <div v-else class="monitor-station-empty">未找到匹配的监测站点</div>
        <div v-if="filteredStations.length" class="monitor-station-pagination">
          <TablePagination
            :page="stationPage"
            :total="filteredStations.length"
            :page-size="stationPageSize"
            label="监测站点分页"
            @update:page="goStationPage"
          />
        </div>
      </aside>

      <main v-if="selectedStation" class="monitor-live-panel">
        <header class="monitor-live-head">
          <div>
            <span class="monitor-live-kicker">站点实时数据</span>
            <h2>{{ selectedStation.name }}</h2>
            <p>
              <LocationIcon />
              {{ selectedStation.region }} · {{ selectedStation.waterName }}
            </p>
          </div>
          <span
            class="monitor-live-status"
            :class="statusTone(selectedStation.status)"
          >
            <i></i>
            {{ selectedStation.status }}
          </span>
        </header>

        <dl class="monitor-station-meta">
          <div>
            <dt>监测站编码</dt>
            <dd>{{ selectedStation.code }}</dd>
          </div>
          <div>
            <dt>监测站类别</dt>
            <dd>{{ selectedStation.category }}</dd>
          </div>
          <div>
            <dt>数据来源</dt>
            <dd>{{ selectedStation.dataSource }}</dd>
          </div>
          <div>
            <dt>目标水质</dt>
            <dd>{{ selectedStation.targetQuality }}</dd>
          </div>
          <div>
            <dt>经纬度</dt>
            <dd>{{ selectedStation.longitude }}°E · {{ selectedStation.latitude }}°N</dd>
          </div>
          <div>
            <dt>最近回传</dt>
            <dd>{{ selectedStation.updatedAt }}</dd>
          </div>
        </dl>

        <section class="monitor-metric-grid" aria-label="实时监测指标">
          <article
            v-for="metric in metricItems"
            :key="metric.label"
            class="monitor-metric"
            :class="`tone-${metric.tone}`"
          >
            <span>{{ metric.label }}</span>
            <strong>{{ metric.value }}</strong>
            <small>{{ metric.note }}</small>
          </article>
        </section>

        <section class="monitor-trend-card">
          <header>
            <div>
              <ChartLineIcon />
              <div>
                <strong>24 小时水位趋势</strong>
                <small>{{ selectedStation.name }}近期水位变化</small>
              </div>
            </div>
            <span>单位：m</span>
          </header>

          <svg viewBox="0 0 756 188" role="img" :aria-label="`${selectedStation.name}水位趋势图`">
            <defs>
              <linearGradient id="monitor-trend-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#1594ad" stop-opacity=".24" />
                <stop offset="1" stop-color="#1594ad" stop-opacity=".02" />
              </linearGradient>
            </defs>
            <line v-for="y in [24, 56, 88, 120, 150]" :key="y" x1="52" :y1="y" x2="704" :y2="y" class="trend-grid-line" />
            <polygon v-if="trendChart.area" :points="trendChart.area" fill="url(#monitor-trend-fill)" />
            <polyline
              v-if="trendChart.polyline"
              :points="trendChart.polyline"
              fill="none"
              stroke="#087f98"
              stroke-width="3"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <g v-for="(point, pointIndex) in trendChart.points" :key="point.time">
              <circle :cx="point.x" :cy="point.y" r="4" fill="#fff" stroke="#087f98" stroke-width="2.5">
                <title>{{ point.time }} · {{ point.value.toFixed(2) }} m</title>
              </circle>
              <text
                v-if="pointIndex % 3 === 0"
                :x="point.x"
                y="178"
                text-anchor="middle"
                class="trend-time-label"
              >
                {{ point.time }}
              </text>
            </g>
          </svg>
        </section>

        <section class="monitor-table-card">
          <header>
            <div>
              <CheckCircleIcon />
              <div>
                <strong>最新监测结果</strong>
                <small>水质、水位和流量数据汇总</small>
              </div>
            </div>
          </header>
          <div class="monitor-table-scroll">
            <table>
              <thead>
                <tr>
                  <th>指标</th>
                  <th>监测值</th>
                  <th>目标/阈值</th>
                  <th>评价</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>水位</td>
                  <td>{{ selectedStation.metrics.waterLevel }}</td>
                  <td>按站点特征水位控制</td>
                  <td><span class="quality-pass">正常</span></td>
                </tr>
                <tr>
                  <td>流量</td>
                  <td>{{ selectedStation.metrics.flow }}</td>
                  <td>生态流量保障</td>
                  <td><span class="quality-pass">正常</span></td>
                </tr>
                <tr>
                  <td>pH</td>
                  <td>{{ selectedStation.metrics.ph }}</td>
                  <td>6.0 - 9.0</td>
                  <td><span class="quality-pass">达标</span></td>
                </tr>
                <tr>
                  <td>溶解氧</td>
                  <td>{{ selectedStation.metrics.dissolvedOxygen }}</td>
                  <td>{{ selectedStation.targetQuality }}水质要求</td>
                  <td><span class="quality-pass">达标</span></td>
                </tr>
                <tr>
                  <td>浊度</td>
                  <td>{{ selectedStation.metrics.turbidity }}</td>
                  <td>≤ 20 NTU</td>
                  <td>
                    <span
                      :class="
                        Number.parseFloat(selectedStation.metrics.turbidity) > 15
                          ? 'quality-warning'
                          : 'quality-pass'
                      "
                    >
                      {{
                        Number.parseFloat(selectedStation.metrics.turbidity) > 15
                          ? '关注'
                          : '正常'
                      }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  </section>
</template>

<style scoped>
.monitor-page {
  min-height: 100%;
  padding: 18px 20px 20px;
  color: #2c4149;
}

.monitor-page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 12px;
  padding: 14px 16px;
  border: 1px solid #dbe8eb;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.96);
}

.monitor-page-head > div {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 11px;
}

.monitor-page-icon {
  display: grid;
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 4px;
  color: var(--water-primary);
  background: #e8f4f7;
  font-size: 19px;
}

.monitor-page-head h1 {
  margin: 0;
  color: #1e3942;
  font-size: 18px;
  line-height: 1.3;
}

.monitor-page-head p {
  margin: 3px 0 0;
  color: #73858c;
  font-size: 11px;
}

.monitor-update {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
  color: #65777e;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
}

.monitor-update svg {
  color: var(--water-primary);
  font-size: 14px;
}

.monitor-stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.monitor-stat {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 5px 12px;
  min-width: 0;
  padding: 13px 15px;
  border: 1px solid #dce9ed;
  border-top: 3px solid currentColor;
  border-radius: 4px;
  background: #fff;
}

.monitor-stat span,
.monitor-stat small {
  color: #74858b;
  font-size: 10px;
}

.monitor-stat strong {
  color: currentColor;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 23px;
  line-height: 26px;
}

.monitor-stat small {
  grid-column: 1 / -1;
}

.tone-teal {
  color: #08778d;
}

.tone-green {
  color: #278158;
}

.tone-blue {
  color: #286f9e;
}

.tone-amber {
  color: #9a6b17;
}

.monitor-filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding: 11px 12px;
  border: 1px solid #dce9ed;
  border-radius: 4px;
  background: #fff;
}

.monitor-search {
  display: flex;
  width: min(380px, 100%);
  height: 34px;
  align-items: center;
  gap: 7px;
  padding: 0 10px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: #6b7d84;
  background: #f5fafb;
}

.monitor-search:focus-within,
.monitor-select select:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.12);
}

.monitor-search svg {
  flex: 0 0 16px;
  font-size: 16px;
}

.monitor-search input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  color: #33474e;
  background: transparent;
  font-size: 13px;
}

.monitor-select select {
  height: 34px;
  padding: 0 9px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  outline: 0;
  color: #40545b;
  background: #f5fafb;
  font-size: 12px;
}

.monitor-reset {
  display: inline-flex;
  height: 34px;
  align-items: center;
  gap: 5px;
  padding: 0 11px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: #5f737a;
  background: #f5fafb;
  font-size: 12px;
}

.monitor-reset:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #fff;
}

.monitor-reset svg {
  font-size: 14px;
}

.monitor-filter-count {
  margin-left: auto;
  color: #7b8c92;
  font-size: 10px;
}

.monitor-workbench {
  display: grid;
  grid-template-columns: 270px minmax(0, 1fr);
  align-items: stretch;
  gap: 12px;
}

.monitor-station-panel,
.monitor-live-panel {
  min-width: 0;
  overflow: hidden;
  border: 1px solid #dce9ed;
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 5px 18px rgba(20, 55, 67, 0.035);
}

.monitor-station-panel {
  display: flex;
  min-height: 610px;
  flex-direction: column;
}

.monitor-station-panel > header,
.monitor-trend-card > header,
.monitor-table-card > header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 13px;
  border-bottom: 1px solid #e4edef;
}

.monitor-station-panel > header > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.monitor-station-panel header strong,
.monitor-trend-card header strong,
.monitor-table-card header strong {
  color: #26414a;
  font-size: 13px;
}

.monitor-station-panel header small,
.monitor-trend-card header small,
.monitor-table-card header small {
  color: #819096;
  font-size: 9px;
}

.monitor-station-panel > header > span {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 11px;
}

.monitor-station-list {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 7px;
}

.monitor-station-pagination {
  flex: 0 0 auto;
  padding: 10px 12px;
  border-top: 1px solid #dce8eb;
  background: #f7fafb;
}

.monitor-station-card {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto;
  gap: 8px;
  width: 100%;
  align-items: center;
  padding: 10px 9px;
  border: 1px solid transparent;
  border-bottom-color: #edf2f4;
  border-radius: 4px;
  color: #394f57;
  background: transparent;
  text-align: left;
}

.monitor-station-card:hover {
  background: #f5fafb;
}

.monitor-station-card.is-active {
  border-color: #b6d8df;
  background: #eef8fa;
  box-shadow: inset 3px 0 0 var(--water-primary);
}

.station-state {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #9aadb3;
}

.station-state.is-online {
  background: #2a9b65;
  box-shadow: 0 0 0 3px rgba(42, 155, 101, 0.1);
}

.station-state.is-warning {
  background: #c28a23;
}

.station-state.is-offline {
  background: #9caeb4;
}

.station-card-copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
}

.station-card-copy strong {
  overflow: hidden;
  color: #223b43;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.station-card-copy small {
  overflow: hidden;
  color: #78898f;
  font-size: 9px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.station-card-status,
.monitor-live-status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  font-size: 9px;
  font-weight: 600;
  white-space: nowrap;
}

.station-card-status {
  min-width: 38px;
  height: 21px;
  padding: 0 6px;
}

.is-online {
  color: #24734d;
  background: #e7f5ed;
}

.is-warning {
  color: #966514;
  background: #fbf1dc;
}

.is-offline {
  color: #66767c;
  background: #edf2f4;
}

.monitor-station-empty {
  display: grid;
  flex: 1;
  min-height: 300px;
  place-items: center;
  color: #8a999f;
  font-size: 12px;
}

.monitor-live-panel {
  padding: 15px;
}

.monitor-live-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.monitor-live-kicker {
  color: var(--water-primary);
  font-size: 10px;
  font-weight: 650;
}

.monitor-live-head h2 {
  margin: 4px 0 6px;
  color: #1a3640;
  font-size: 20px;
  line-height: 1.3;
}

.monitor-live-head p {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 0;
  color: #6f8188;
  font-size: 11px;
}

.monitor-live-head p svg {
  color: var(--water-primary);
  font-size: 14px;
}

.monitor-live-status {
  gap: 5px;
  min-width: 58px;
  height: 26px;
  margin-top: 3px;
  padding: 0 9px;
  font-size: 10px;
}

.monitor-live-status i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.monitor-station-meta {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 14px 0 0;
  border: 1px solid #e1ebed;
  border-radius: 4px;
  background: #f8fbfc;
}

.monitor-station-meta > div {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
  padding: 10px 11px;
  border-right: 1px solid #e3ecef;
  border-bottom: 1px solid #e3ecef;
}

.monitor-station-meta > div:nth-child(3n) {
  border-right: 0;
}

.monitor-station-meta > div:nth-last-child(-n + 3) {
  border-bottom: 0;
}

.monitor-station-meta dt {
  color: #7d8d93;
  font-size: 9px;
}

.monitor-station-meta dd {
  overflow: hidden;
  margin: 0;
  color: #344c54;
  font-size: 11px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.monitor-metric-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
  margin-top: 12px;
}

.monitor-metric {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 5px;
  padding: 11px;
  border: 1px solid #e1eaed;
  border-radius: 4px;
  background: #fff;
}

.monitor-metric span,
.monitor-metric small {
  color: #7d8d93;
  font-size: 9px;
}

.monitor-metric strong {
  overflow: hidden;
  color: currentColor;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.monitor-trend-card,
.monitor-table-card {
  margin-top: 12px;
  overflow: hidden;
  border: 1px solid #e1eaed;
  border-radius: 4px;
  background: #fff;
}

.monitor-trend-card > header > div,
.monitor-table-card > header > div {
  display: flex;
  align-items: center;
  gap: 8px;
}

.monitor-trend-card > header svg,
.monitor-table-card > header svg {
  color: var(--water-primary);
  font-size: 16px;
}

.monitor-trend-card > header > div > div,
.monitor-table-card > header > div > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.monitor-trend-card > header > span {
  color: #829197;
  font-size: 9px;
}

.monitor-trend-card > svg {
  display: block;
  width: 100%;
  height: 188px;
  padding: 6px 8px 0;
}

.trend-grid-line {
  stroke: #e6eef0;
  stroke-width: 1;
  stroke-dasharray: 4 5;
}

.trend-time-label {
  fill: #85949a;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 8px;
}

.monitor-table-scroll {
  overflow-x: auto;
}

.monitor-table-card table {
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
}

.monitor-table-card th {
  height: 38px;
  padding: 0 12px;
  color: #5e7279;
  background: #eef7f9;
  font-size: 11px;
  text-align: left;
}

.monitor-table-card td {
  height: 40px;
  padding: 0 12px;
  border-top: 1px solid #e8eff1;
  color: #3c5159;
  font-size: 11px;
}

.quality-pass,
.quality-warning {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  height: 22px;
  padding: 0 7px;
  border-radius: 10px;
  font-size: 9px;
  font-weight: 600;
}

.quality-pass {
  color: #27764f;
  background: #e8f5ee;
}

.quality-warning {
  color: #956815;
  background: #fbf1dd;
}

@media (max-width: 1280px) {
  .monitor-metric-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1000px) {
  .monitor-workbench {
    grid-template-columns: 1fr;
  }

  .monitor-station-panel {
    min-height: 0;
  }

  .monitor-station-list {
    display: grid;
    max-height: 270px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .monitor-page {
    padding: 12px;
  }

  .monitor-page-head {
    align-items: flex-start;
    flex-direction: column;
  }

  .monitor-stat-grid,
  .monitor-metric-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .monitor-filter-count {
    width: 100%;
    margin-left: 0;
  }

  .monitor-station-list {
    grid-template-columns: 1fr;
  }

  .monitor-station-meta {
    grid-template-columns: 1fr;
  }

  .monitor-station-meta > div,
  .monitor-station-meta > div:nth-child(3n),
  .monitor-station-meta > div:nth-last-child(-n + 3) {
    border-right: 0;
    border-bottom: 1px solid #e3ecef;
  }

  .monitor-station-meta > div:last-child {
    border-bottom: 0;
  }

  .monitor-live-panel {
    padding: 12px;
  }
}
</style>
