<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  AddIcon,
  ChartLineIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ExportIcon,
  LocationIcon,
  PreciseMonitorIcon,
  RefreshIcon,
  SearchIcon,
} from 'tdesign-icons-vue-next'
import {
  createMonitoringMetrics,
  monitoringDataSources,
  monitoringStationCategories,
  monitoringStations,
  type MonitoringStation,
} from '@/data/monitoring'

const router = useRouter()
const stations = ref<MonitoringStation[]>(
  monitoringStations.map((station) => ({
    ...station,
    metrics: { ...station.metrics },
  })),
)

const searchText = ref('')
const categoryFilter = ref('全部类别')
const sourceFilter = ref('全部来源')
const statusFilter = ref('全部状态')
const appliedFilters = reactive({
  search: '',
  category: '全部类别',
  source: '全部来源',
  status: '全部状态',
})
const currentPage = ref(1)
const pageSize = 14

const filteredStations = computed(() => {
  const keyword = appliedFilters.search.trim().toLowerCase()

  return stations.value.filter((station) => {
    const matchesKeyword =
      !keyword ||
      [
        station.name,
        station.code,
        station.region,
        station.category,
        station.waterName,
        station.dataSource,
      ].some((value) => value.toLowerCase().includes(keyword))

    return (
      matchesKeyword &&
      (appliedFilters.category === '全部类别' ||
        station.category === appliedFilters.category) &&
      (appliedFilters.source === '全部来源' ||
        station.dataSource === appliedFilters.source) &&
      (appliedFilters.status === '全部状态' || station.status === appliedFilters.status)
    )
  })
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredStations.value.length / pageSize)),
)

const paginatedStations = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredStations.value.slice(start, start + pageSize)
})

const pageNumbers = computed(() =>
  Array.from({ length: totalPages.value }, (_, index) => index + 1),
)

const onlineCount = computed(
  () => stations.value.filter((station) => station.status === '在线').length,
)
const attentionCount = computed(() => stations.value.length - onlineCount.value)

const applyFilters = () => {
  appliedFilters.search = searchText.value
  appliedFilters.category = categoryFilter.value
  appliedFilters.source = sourceFilter.value
  appliedFilters.status = statusFilter.value
  currentPage.value = 1
}

const resetFilters = () => {
  searchText.value = ''
  categoryFilter.value = '全部类别'
  sourceFilter.value = '全部来源'
  statusFilter.value = '全部状态'
  applyFilters()
}

const createBlankStation = (): MonitoringStation => ({
  id: '',
  code: '',
  name: '',
  region: '',
  category: '省控断面',
  waterName: '',
  targetQuality: 'Ⅲ类',
  dataSource: '环保',
  longitude: '',
  latitude: '',
  remark: '',
  sort: stations.value.length + 1,
  status: '在线',
  updatedAt: '2026-12-15 16:40',
  metrics: createMonitoringMetrics(stations.value.length),
})

const modalOpen = ref(false)
const editingId = ref('')
const form = reactive<MonitoringStation>(createBlankStation())
const toastText = ref('')
let toastTimer = 0

const showToast = (text: string) => {
  toastText.value = text
  window.clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toastText.value = ''
  }, 2200)
}

const openCreate = () => {
  editingId.value = ''
  Object.assign(form, createBlankStation())
  form.id = `station-${Date.now()}`
  form.code = `BT-MON-${new Date().getFullYear()}-${String(stations.value.length + 1).padStart(4, '0')}`
  modalOpen.value = true
}

const openEdit = (station: MonitoringStation) => {
  editingId.value = station.id
  Object.assign(form, station, { metrics: { ...station.metrics } })
  modalOpen.value = true
}

const selectLocation = () => {
  if (!form.longitude) form.longitude = '84.1024'
  if (!form.latitude) form.latitude = '41.8635'
  showToast('已选择站点当前位置')
}

const saveStation = () => {
  if (!form.name.trim() || !form.region.trim() || !form.waterName.trim()) {
    showToast('请填写监测站名称、所在地区和河湖名称')
    return
  }

  const nextStation: MonitoringStation = {
    ...form,
    name: form.name.trim(),
    region: form.region.trim(),
    waterName: form.waterName.trim(),
    code: form.code.trim(),
    longitude: form.longitude.trim(),
    latitude: form.latitude.trim(),
    remark: form.remark.trim(),
    updatedAt: '2026-12-15 16:40',
    metrics: { ...form.metrics },
  }

  if (editingId.value) {
    const index = stations.value.findIndex((station) => station.id === editingId.value)
    if (index >= 0) stations.value[index] = nextStation
    showToast('监测站信息已保存')
  } else {
    stations.value.unshift(nextStation)
    currentPage.value = 1
    showToast('监测站已新增')
  }

  modalOpen.value = false
}

const viewMonitoringData = (station: MonitoringStation) => {
  router.push({
    path: '/admin/data-monitor/data',
    query: { station: station.id },
  })
}

const exportStations = () => {
  const headers = ['监测站编码', '监测站名称', '所在地区', '监测站类别', '所在河湖', '目标水质', '数据来源', '状态']
  const rows = filteredStations.value.map((station) => [
    station.code,
    station.name,
    station.region,
    station.category,
    station.waterName,
    station.targetQuality,
    station.dataSource,
    station.status,
  ])
  const csv = [headers, ...rows]
    .map((line) => line.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(','))
    .join('\r\n')
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = '监测站点数据_2026-12-15.csv'
  link.click()
  URL.revokeObjectURL(url)
  showToast('站点数据已导出')
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && modalOpen.value) modalOpen.value = false
}

onMounted(() => document.addEventListener('keydown', handleKeydown))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown)
  window.clearTimeout(toastTimer)
})
</script>

<template>
  <section class="station-page">
    <div class="station-stat-grid">
      <article class="station-stat tone-teal">
        <span>监测站总数</span>
        <strong>{{ stations.length }}</strong>
        <small>覆盖河流、湖泊和水库监测断面</small>
      </article>
      <article class="station-stat tone-green">
        <span>在线站点</span>
        <strong>{{ onlineCount }}</strong>
        <small>数据正常回传</small>
      </article>
      <article class="station-stat tone-blue">
        <span>数据来源</span>
        <strong>{{ monitoringDataSources.length }}</strong>
        <small>环保、水利和兵团自建数据</small>
      </article>
      <article class="station-stat tone-amber">
        <span>需关注</span>
        <strong>{{ attentionCount }}</strong>
        <small>离线或异常站点</small>
      </article>
    </div>

    <div class="data-list-card station-list-card">
      <div class="data-list-toolbar">
        <div class="data-list-title">
          <span class="data-list-title-icon"><PreciseMonitorIcon /></span>
          <div class="data-list-title-copy">
            <strong>站点数据</strong>
            <small>当前展示 {{ filteredStations.length }} 条站点记录</small>
          </div>
        </div>

        <div class="data-list-actions station-actions">
          <label class="data-list-search">
            <SearchIcon />
            <input
              v-model="searchText"
              type="search"
              placeholder="搜索站点名称、地区、河湖或编码..."
              aria-label="搜索站点名称、地区、河湖或编码"
              @keyup.enter="applyFilters"
            />
          </label>
          <label class="data-list-filter">
            <span class="sr-only">数据来源</span>
            <select v-model="sourceFilter" aria-label="数据来源">
              <option>全部来源</option>
              <option v-for="source in monitoringDataSources" :key="source">{{ source }}</option>
            </select>
          </label>
          <label class="data-list-filter">
            <span class="sr-only">监测站类别</span>
            <select v-model="categoryFilter" aria-label="监测站类别">
              <option>全部类别</option>
              <option v-for="category in monitoringStationCategories" :key="category">
                {{ category }}
              </option>
            </select>
          </label>
          <label class="data-list-filter">
            <span class="sr-only">运行状态</span>
            <select v-model="statusFilter" aria-label="运行状态">
              <option>全部状态</option>
              <option>在线</option>
              <option>离线</option>
              <option>异常</option>
            </select>
          </label>
          <button type="button" class="data-list-query" @click="applyFilters">
            <SearchIcon />
            查询
          </button>
          <button type="button" class="data-list-reset" @click="resetFilters">
            <RefreshIcon />
            重置
          </button>
          <button type="button" class="station-export" @click="exportStations">
            <ExportIcon />
            导出
          </button>
          <button type="button" class="station-add" @click="openCreate">
            <AddIcon />
            新增站点
          </button>
        </div>
      </div>

      <div class="data-list-scroll">
        <table class="data-list-table station-table">
          <thead>
            <tr>
              <th class="data-list-index">序号</th>
              <th style="min-width: 210px">监测站名称</th>
              <th style="min-width: 170px">所在地区</th>
              <th style="min-width: 120px">监测站类别</th>
              <th style="min-width: 150px">所在河（湖）</th>
              <th style="min-width: 100px">目标水质</th>
              <th style="min-width: 100px">数据来源</th>
              <th class="data-list-action-column station-action-column">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(station, index) in paginatedStations" :key="station.id">
              <td class="data-list-index">
                {{ String((currentPage - 1) * pageSize + index + 1).padStart(2, '0') }}
              </td>
              <td>
                <span class="station-name-cell">
                  <i :class="`is-${station.status === '在线' ? 'online' : station.status === '异常' ? 'warning' : 'offline'}`"></i>
                  <span>
                    <strong>{{ station.name }}</strong>
                    <small>{{ station.code }}</small>
                  </span>
                </span>
              </td>
              <td><span class="data-list-text">{{ station.region }}</span></td>
              <td><span class="data-list-text">{{ station.category }}</span></td>
              <td><span class="data-list-text">{{ station.waterName }}</span></td>
              <td>
                <span class="quality-tag">{{ station.targetQuality }}</span>
              </td>
              <td><span class="data-list-text">{{ station.dataSource }}</span></td>
              <td class="data-list-action-column station-action-column">
                <div class="station-row-actions">
                  <button
                    type="button"
                    class="data-list-row-action"
                    @click="viewMonitoringData(station)"
                  >
                    查看数据
                  </button>
                  <button
                    type="button"
                    class="data-list-row-action"
                    @click="openEdit(station)"
                  >
                    编辑
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="!paginatedStations.length">
              <td colspan="8" class="data-list-empty">未找到匹配的监测站点</td>
            </tr>
          </tbody>
        </table>
      </div>

      <footer class="data-list-footer">
        <span>数据来源：兵团河湖长制综合管理信息平台 · 监测站点台账</span>
        <div class="data-list-pagination" aria-label="站点数据分页">
          <span class="data-list-page-total">共 {{ filteredStations.length }} 条</span>
          <button
            type="button"
            class="data-list-page-button"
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
            class="data-list-page-button"
            :class="{ 'is-active': currentPage === page }"
            :aria-label="`第 ${page} 页`"
            :aria-current="currentPage === page ? 'page' : undefined"
            @click="currentPage = page"
          >
            {{ page }}
          </button>
          <button
            type="button"
            class="data-list-page-button"
            aria-label="下一页"
            :disabled="currentPage >= totalPages"
            @click="currentPage += 1"
          >
            <ChevronRightIcon />
          </button>
        </div>
      </footer>
    </div>

    <Teleport to="body">
      <div v-if="modalOpen" class="station-dialog-backdrop" @click.self="modalOpen = false">
        <form class="station-dialog" @submit.prevent="saveStation">
          <header>
            <div>
              <span>数据监控 / 站点数据</span>
              <h2>{{ editingId ? '编辑监测站' : '新增监测站' }}</h2>
            </div>
            <button type="button" aria-label="关闭" @click="modalOpen = false">
              <CloseIcon />
            </button>
          </header>

          <div class="station-dialog-body">
            <label class="station-field">
              <span>监测站编码</span>
              <input v-model="form.code" type="text" readonly />
            </label>
            <label class="station-field">
              <span><em>*</em>监测站名称</span>
              <input v-model="form.name" type="text" placeholder="请输入监测站名称" />
            </label>
            <label class="station-field">
              <span><em>*</em>所在地区</span>
              <input v-model="form.region" type="text" placeholder="请输入所在地区" />
            </label>
            <label class="station-field">
              <span><em>*</em>监测站类别</span>
              <select v-model="form.category">
                <option
                  v-for="category in monitoringStationCategories"
                  :key="category"
                  :value="category"
                >
                  {{ category }}
                </option>
              </select>
            </label>
            <label class="station-field">
              <span><em>*</em>河湖名称</span>
              <input v-model="form.waterName" type="text" placeholder="请输入所在河湖名称" />
            </label>
            <label class="station-field">
              <span>目标水质</span>
              <select v-model="form.targetQuality">
                <option>Ⅰ类</option>
                <option>Ⅱ类</option>
                <option>Ⅲ类</option>
                <option>Ⅳ类</option>
                <option>Ⅴ类</option>
              </select>
            </label>
            <div class="station-field station-field-wide">
              <span>经纬度</span>
              <div class="station-coordinate-row">
                <label>
                  <i>经度</i>
                  <input v-model="form.longitude" type="text" placeholder="89.7647" />
                </label>
                <label>
                  <i>纬度</i>
                  <input v-model="form.latitude" type="text" placeholder="47.2080" />
                </label>
                <button type="button" @click="selectLocation">
                  <LocationIcon />
                  选择位置
                </button>
              </div>
            </div>
            <label class="station-field">
              <span><em>*</em>数据来源</span>
              <select v-model="form.dataSource">
                <option
                  v-for="source in monitoringDataSources"
                  :key="source"
                  :value="source"
                >
                  {{ source }}
                </option>
              </select>
            </label>
            <label class="station-field">
              <span>运行状态</span>
              <select v-model="form.status">
                <option value="在线">在线</option>
                <option value="离线">离线</option>
                <option value="异常">异常</option>
              </select>
            </label>
            <label class="station-field station-field-wide">
              <span>备注</span>
              <textarea v-model="form.remark" rows="3" placeholder="请输入备注"></textarea>
            </label>
            <label class="station-field">
              <span>排序</span>
              <input v-model.number="form.sort" type="number" min="1" />
            </label>
          </div>

          <footer>
            <button type="button" class="station-cancel" @click="modalOpen = false">取消</button>
            <button type="submit" class="station-save">
              <ChartLineIcon />
              保存站点
            </button>
          </footer>
        </form>
      </div>
    </Teleport>

    <div v-if="toastText" class="station-toast">{{ toastText }}</div>
  </section>
</template>

<style scoped>
.station-page {
  position: relative;
  min-height: 100%;
  padding: 18px 20px 20px;
}

.station-stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}

.station-stat {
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

.station-stat span,
.station-stat small {
  color: #73858c;
  font-size: 10px;
}

.station-stat strong {
  color: currentColor;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 23px;
  line-height: 26px;
}

.station-stat small {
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

.station-list-card {
  min-height: calc(100vh - 156px);
}

.station-actions {
  flex: 1;
  justify-content: flex-end;
}

.station-actions .data-list-search {
  width: 270px;
}

.station-export,
.station-add {
  display: inline-flex;
  height: 34px;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 0 11px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.station-export {
  border: 1px solid var(--water-line);
  color: #52666d;
  background: #fff;
}

.station-export:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
}

.station-add {
  border: 1px solid var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.station-add:hover {
  background: var(--water-primary-hover);
}

.station-export svg,
.station-add svg {
  font-size: 14px;
}

.station-table {
  min-width: 1180px;
}

.station-table .station-action-column {
  width: 154px;
}

.station-name-cell {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 8px;
}

.station-name-cell > i {
  flex: 0 0 7px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #9caeb4;
}

.station-name-cell > i.is-online {
  background: #2a9b65;
  box-shadow: 0 0 0 3px rgba(42, 155, 101, 0.1);
}

.station-name-cell > i.is-warning {
  background: #c28a23;
}

.station-name-cell > i.is-offline {
  background: #9caeb4;
}

.station-name-cell > span {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 3px;
}

.station-name-cell strong {
  overflow: hidden;
  color: #223a42;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.station-name-cell small {
  color: #88979c;
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 8px;
}

.quality-tag {
  display: inline-flex;
  min-width: 45px;
  height: 23px;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  color: #216d4a;
  background: #e8f5ee;
  font-size: 9px;
  font-weight: 600;
}

.station-row-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
}

.station-row-actions .data-list-row-action {
  padding: 0 6px;
  font-size: 11px;
}

.station-dialog-backdrop {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: grid;
  padding: 18px;
  place-items: center;
  background: rgba(16, 36, 43, 0.38);
  backdrop-filter: blur(2px);
}

.station-dialog {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  width: min(760px, calc(100vw - 24px));
  max-height: calc(100vh - 36px);
  overflow: hidden;
  border: 1px solid #bcd4da;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 24px 70px rgba(12, 37, 45, 0.28);
}

.station-dialog > header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding: 15px 18px;
  border-bottom: 1px solid #dce8eb;
  background: linear-gradient(108deg, #f8fcfd, #e9f5f7);
}

.station-dialog > header span {
  color: #72868d;
  font-size: 10px;
}

.station-dialog > header h2 {
  margin: 3px 0 0;
  color: #1d3942;
  font-size: 18px;
}

.station-dialog > header button {
  display: grid;
  flex: 0 0 30px;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 1px solid #bfd4da;
  border-radius: 4px;
  color: #5f747b;
  background: rgba(255, 255, 255, 0.9);
}

.station-dialog > header button:hover {
  color: var(--water-primary);
}

.station-dialog-body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-content: start;
  gap: 14px 16px;
  padding: 18px;
  overflow: auto;
}

.station-field {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.station-field > span {
  color: #526870;
  font-size: 11px;
  font-weight: 600;
}

.station-field > span em {
  margin-right: 3px;
  color: #c54747;
  font-style: normal;
}

.station-field > input,
.station-field > select,
.station-field > textarea,
.station-coordinate-row input {
  width: 100%;
  min-width: 0;
  border: 1px solid #cbdadd;
  border-radius: 4px;
  outline: 0;
  color: #30474f;
  background: #fbfdfd;
  font-size: 12px;
}

.station-field > input,
.station-field > select,
.station-coordinate-row input {
  height: 36px;
  padding: 0 10px;
}

.station-field > textarea {
  min-height: 72px;
  padding: 8px 10px;
  resize: vertical;
}

.station-field > input:focus,
.station-field > select:focus,
.station-field > textarea:focus,
.station-coordinate-row input:focus {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.station-field > input[readonly] {
  color: #6f8086;
  background: #f1f5f6;
}

.station-field-wide {
  grid-column: 1 / -1;
}

.station-coordinate-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto;
  gap: 8px;
}

.station-coordinate-row label {
  display: grid;
  grid-template-columns: 48px minmax(0, 1fr);
  min-width: 0;
  overflow: hidden;
  border: 1px solid #cbdadd;
  border-radius: 4px;
  background: #fbfdfd;
}

.station-coordinate-row label:focus-within {
  border-color: var(--water-primary);
  box-shadow: 0 0 0 2px rgba(0, 103, 125, 0.1);
}

.station-coordinate-row i {
  display: flex;
  align-items: center;
  justify-content: center;
  border-right: 1px solid #d9e4e7;
  color: #72858c;
  background: #f3f7f8;
  font-size: 10px;
  font-style: normal;
}

.station-coordinate-row input {
  border: 0;
  border-radius: 0;
  box-shadow: none !important;
}

.station-coordinate-row button {
  display: inline-flex;
  height: 36px;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 0 11px;
  border: 1px solid var(--water-primary);
  border-radius: 4px;
  color: #fff;
  background: var(--water-primary);
  font-size: 11px;
  white-space: nowrap;
}

.station-dialog > footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 18px;
  border-top: 1px solid #dce8eb;
  background: #f7fbfc;
}

.station-cancel,
.station-save {
  display: inline-flex;
  height: 34px;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 0 14px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.station-cancel {
  border: 1px solid #bdced3;
  color: #52666d;
  background: #fff;
}

.station-save {
  border: 1px solid var(--water-primary);
  color: #fff;
  background: var(--water-primary);
}

.station-save:hover {
  background: var(--water-primary-hover);
}

.station-toast {
  position: fixed;
  right: 24px;
  bottom: 48px;
  z-index: 130;
  padding: 9px 14px;
  border-radius: 4px;
  color: #fff;
  background: rgba(25, 55, 64, 0.94);
  font-size: 12px;
  box-shadow: 0 10px 28px rgba(18, 43, 50, 0.2);
}

@media (max-width: 1180px) {
  .station-actions {
    justify-content: flex-start;
  }
}

@media (max-width: 760px) {
  .station-page {
    padding: 12px;
  }

  .station-stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .station-list-card {
    min-height: calc(100vh - 132px);
  }

  .station-dialog-backdrop {
    padding: 8px;
  }

  .station-dialog {
    width: calc(100vw - 16px);
    max-height: calc(100vh - 16px);
  }

  .station-dialog-body {
    grid-template-columns: 1fr;
    padding: 14px;
  }

  .station-field-wide {
    grid-column: auto;
  }

  .station-coordinate-row {
    grid-template-columns: 1fr;
  }
}
</style>
