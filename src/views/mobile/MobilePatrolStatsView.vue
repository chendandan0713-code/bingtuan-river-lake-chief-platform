<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ChartBarIcon,
  ChevronRightIcon,
} from 'tdesign-icons-vue-next'
import MobilePageHeader from '@/components/MobilePageHeader.vue'
import type { MobileIssueType } from '@/data/mobileIssues'

type Period = 'today' | 'week' | 'fortnight' | 'month' | 'year'
type MetricTone = 'blue' | 'orange' | 'purple' | 'red'

interface PatrolRecord {
  id: string
  workOrderNo: string
  river: string
  adminDivision: string
  patrolTime: string
  duration: string
  distance: string
  mode: '日常任务' | '自主巡河'
  status: '执行中' | '已完成'
  issueCount: number
}

interface RegionStat {
  name: string
  count: number
  records: PatrolRecord[]
}

interface IssueStat {
  label: MobileIssueType
  count: number
  tone: 'blue' | 'orange' | 'green' | 'red' | 'gray'
}

interface PeriodStat {
  updatedAt: string
  dailyOrders: number
  selfPatrols: number
  activePatrols: number
  participants: number
  regions: RegionStat[]
  issues: IssueStat[]
}

const periods: Array<{ key: Period; label: string }> = [
  { key: 'today', label: '今日' },
  { key: 'week', label: '近7天' },
  { key: 'fortnight', label: '近15天' },
  { key: 'month', label: '近1个月' },
  { key: 'year', label: '本年' },
]

const regionProfiles: Record<
  string,
  {
    division: string
    rivers: string[]
  }
> = {
  第八师本级: {
    division: '第八师本级',
    rivers: ['玛纳斯河 · 石河子段', '玛纳斯河 · 红山嘴段'],
  },
  '142团': {
    division: '第八师 / 142团',
    rivers: ['玛纳斯河 · 下野地北段', '金沟河 · 142团段'],
  },
  '143团': {
    division: '第八师 / 143团',
    rivers: ['玛纳斯河 · 红山嘴段', '宁家河 · 143团段'],
  },
  '144团': {
    division: '第八师 / 144团',
    rivers: ['玛纳斯河 · 石河子西段', '卡子湾水库'],
  },
  '147团': {
    division: '第八师 / 147团',
    rivers: ['玛纳斯河 · 莫索湾段', '夹河子水库'],
  },
}

function normalizePatrolTime(value: string) {
  if (/^\d{4}-\d{2}-\d{2}/.test(value)) return value
  if (value.startsWith('今天')) return `2026-12-15 ${value.slice(3)}`

  const matched = value.match(/^(\d{1,2})月(\d{1,2})日\s+(.+)$/)
  if (!matched) return value
  return `2026-${matched[1].padStart(2, '0')}-${matched[2].padStart(2, '0')} ${matched[3]}`
}

function makeRegion(name: string, count: number, recordTimes: string[]): RegionStat {
  const profile = regionProfiles[name]

  return {
    name,
    count,
    records:
      count === 0
        ? []
        : recordTimes.slice(0, Math.min(3, count)).map((time, index) => {
            const patrolTime = normalizePatrolTime(time)
            const mode = index % 2 === 0 ? '日常任务' : '自主巡河'
            const workOrderNo = `${mode === '日常任务' ? 'XH' : 'ZZ'}-${patrolTime
              .slice(0, 10)
              .replaceAll('-', '')}-${String(index + 1).padStart(3, '0')}`

            return {
              id: `${name}-${time}-${index}`,
              workOrderNo,
              river: profile.rivers[index % profile.rivers.length],
              adminDivision: profile.division,
              patrolTime,
              duration: ['1小时12分', '56分', '1小时28分'][index],
              distance: `${(2.6 + index * 1.2).toFixed(1)} km`,
              mode,
              status: index === 0 && count % 4 === 0 ? '执行中' : '已完成',
              issueCount: [2, 1, 0][index],
            }
          }),
  }
}

const periodData: Record<Period, PeriodStat> = {
  today: {
    updatedAt: '12月15日 11:30',
    dailyOrders: 2,
    selfPatrols: 2,
    activePatrols: 4,
    participants: 4,
    regions: [
      makeRegion('第八师本级', 1, ['今天 09:42', '今天 08:35', '今天 07:50']),
      makeRegion('142团', 1, ['今天 09:18', '今天 08:20', '今天 07:45']),
      makeRegion('143团', 1, ['今天 09:06', '今天 08:12', '今天 07:38']),
      makeRegion('144团', 1, ['今天 08:56', '今天 08:05', '今天 07:30']),
      makeRegion('147团', 0, []),
    ],
    issues: [
      { label: '乱占', count: 1, tone: 'blue' },
      { label: '乱采', count: 0, tone: 'orange' },
      { label: '乱堆', count: 1, tone: 'green' },
      { label: '乱建', count: 1, tone: 'red' },
      { label: '其他', count: 1, tone: 'gray' },
    ],
  },
  week: {
    updatedAt: '12月15日 11:30',
    dailyOrders: 12,
    selfPatrols: 9,
    activePatrols: 17,
    participants: 18,
    regions: [
      makeRegion('第八师本级', 4, ['12月15日 09:42', '12月13日 14:10', '12月11日 10:30']),
      makeRegion('142团', 5, ['12月15日 09:18', '12月13日 10:25', '12月10日 16:20']),
      makeRegion('143团', 3, ['12月14日 15:06', '12月12日 09:35', '12月10日 08:40']),
      makeRegion('144团', 3, ['12月14日 10:56', '12月12日 16:15', '12月09日 14:30']),
      makeRegion('147团', 2, ['12月13日 08:45', '12月10日 11:10', '12月09日 09:25']),
    ],
    issues: [
      { label: '乱占', count: 4, tone: 'blue' },
      { label: '乱采', count: 2, tone: 'orange' },
      { label: '乱堆', count: 4, tone: 'green' },
      { label: '乱建', count: 3, tone: 'red' },
      { label: '其他', count: 2, tone: 'gray' },
    ],
  },
  fortnight: {
    updatedAt: '12月15日 11:30',
    dailyOrders: 23,
    selfPatrols: 14,
    activePatrols: 31,
    participants: 33,
    regions: [
      makeRegion('第八师本级', 7, ['12月15日 09:42', '12月08日 15:20', '12月02日 10:15']),
      makeRegion('142团', 8, ['12月15日 09:18', '12月07日 10:25', '12月01日 16:20']),
      makeRegion('143团', 6, ['12月14日 15:06', '12月06日 09:35', '12月02日 08:40']),
      makeRegion('144团', 5, ['12月14日 10:56', '12月05日 16:15', '12月01日 14:30']),
      makeRegion('147团', 5, ['12月13日 08:45', '12月04日 11:10', '12月02日 09:25']),
    ],
    issues: [
      { label: '乱占', count: 7, tone: 'blue' },
      { label: '乱采', count: 4, tone: 'orange' },
      { label: '乱堆', count: 7, tone: 'green' },
      { label: '乱建', count: 5, tone: 'red' },
      { label: '其他', count: 4, tone: 'gray' },
    ],
  },
  month: {
    updatedAt: '12月15日 11:30',
    dailyOrders: 38,
    selfPatrols: 22,
    activePatrols: 51,
    participants: 56,
    regions: [
      makeRegion('第八师本级', 11, ['12月15日 09:42', '12月08日 15:20', '11月28日 10:15']),
      makeRegion('142团', 13, ['12月15日 09:18', '12月07日 10:25', '11月26日 16:20']),
      makeRegion('143团', 10, ['12月14日 15:06', '12月06日 09:35', '11月25日 08:40']),
      makeRegion('144团', 9, ['12月14日 10:56', '12月05日 16:15', '11月24日 14:30']),
      makeRegion('147团', 8, ['12月13日 08:45', '12月04日 11:10', '11月22日 09:25']),
    ],
    issues: [
      { label: '乱占', count: 13, tone: 'blue' },
      { label: '乱采', count: 7, tone: 'orange' },
      { label: '乱堆', count: 12, tone: 'green' },
      { label: '乱建', count: 9, tone: 'red' },
      { label: '其他', count: 7, tone: 'gray' },
    ],
  },
  year: {
    updatedAt: '12月15日 11:30',
    dailyOrders: 462,
    selfPatrols: 197,
    activePatrols: 573,
    participants: 386,
    regions: [
      makeRegion('第八师本级', 124, ['12月15日 09:42', '11月28日 15:20', '10月16日 10:15']),
      makeRegion('142团', 139, ['12月15日 09:18', '11月26日 10:25', '10月15日 16:20']),
      makeRegion('143团', 108, ['12月14日 15:06', '11月25日 09:35', '10月12日 08:40']),
      makeRegion('144团', 91, ['12月14日 10:56', '11月24日 16:15', '10月09日 14:30']),
      makeRegion('147团', 111, ['12月13日 08:45', '11月22日 11:10', '10月06日 09:25']),
    ],
    issues: [
      { label: '乱占', count: 142, tone: 'blue' },
      { label: '乱采', count: 78, tone: 'orange' },
      { label: '乱堆', count: 137, tone: 'green' },
      { label: '乱建', count: 103, tone: 'red' },
      { label: '其他', count: 69, tone: 'gray' },
    ],
  },
}

const period = ref<Period>('month')
const selectedRegionName = ref('')

const currentData = computed(() => periodData[period.value])
const currentPeriodLabel = computed(
  () => periods.find((item) => item.key === period.value)?.label ?? '',
)
const totalWorkOrders = computed(
  () => currentData.value.dailyOrders + currentData.value.selfPatrols,
)
const dailyShare = computed(() =>
  totalWorkOrders.value === 0
    ? 0
    : Math.round((currentData.value.dailyOrders / totalWorkOrders.value) * 100),
)
const selfShare = computed(() => 100 - dailyShare.value)
const donutStyle = computed(() => ({
  background: `conic-gradient(#13a4b8 0 ${dailyShare.value}%, #ffb84d ${dailyShare.value}% 100%)`,
}))
const summaryMetrics = computed<
  Array<{ label: string; value: number; unit: string; tone: MetricTone }>
>(() => [
  {
    label: '日常工单次数',
    value: currentData.value.dailyOrders,
    unit: '次',
    tone: 'blue',
  },
  {
    label: '自主巡河（湖）次数',
    value: currentData.value.selfPatrols,
    unit: '次',
    tone: 'orange',
  },
  {
    label: '已开展巡河（湖）数量',
    value: currentData.value.activePatrols,
    unit: '次',
    tone: 'purple',
  },
  {
    label: '参与巡河（湖）人员',
    value: currentData.value.participants,
    unit: '人',
    tone: 'red',
  },
])
const maxRegionCount = computed(() =>
  Math.max(...currentData.value.regions.map((region) => region.count), 1),
)
const issueTotal = computed(() =>
  currentData.value.issues.reduce((total, issue) => total + issue.count, 0),
)
const maxIssueCount = computed(() =>
  Math.max(...currentData.value.issues.map((issue) => issue.count), 1),
)
const selectedRegion = computed(
  () =>
    currentData.value.regions.find(
      (region) => region.name === selectedRegionName.value,
    ) ?? null,
)

function selectPeriod(nextPeriod: Period) {
  period.value = nextPeriod
  selectedRegionName.value = ''
}

function regionBarWidth(count: number) {
  return `${Math.max(0, Math.round((count / maxRegionCount.value) * 100))}%`
}

function issueBarHeight(count: number) {
  return `${Math.max(4, Math.round((count / maxIssueCount.value) * 100))}%`
}
</script>

<template>
  <div class="mobile-page mobile-patrol-stats-page">
    <template v-if="selectedRegion">
      <MobilePageHeader
        title="巡河记录"
        back-to=""
        @back="selectedRegionName = ''"
      />

      <div class="mobile-page-scroll stats-record-page-scroll">
        <div class="stats-record-page-list">
          <article
            v-for="record in selectedRegion.records"
            :key="record.id"
            class="patrol-task-card patrol-task-card-main stats-record-card"
          >
            <header>
              <div>
                <span>工单编码</span>
                <strong>{{ record.workOrderNo }}</strong>
              </div>
              <i
                class="patrol-task-status"
                :class="record.status === '已完成' ? 'is-done' : 'is-live'"
              >
                {{ record.status }}
              </i>
            </header>

            <div class="patrol-task-route">
              <div>
                <strong>{{ record.river }}</strong>
              </div>
            </div>

            <div class="patrol-task-meta">
              <div>
                <span>行政区划</span>
                <strong>{{ record.adminDivision }}</strong>
              </div>
              <div>
                <span>工单类型</span>
                <strong>{{ record.mode }}</strong>
              </div>
              <div>
                <span>巡河时间</span>
                <strong>{{ record.patrolTime }}</strong>
              </div>
              <div>
                <span>巡河时长</span>
                <strong>{{ record.duration }}</strong>
              </div>
              <div>
                <span>巡河里程</span>
                <strong>{{ record.distance }}</strong>
              </div>
              <div>
                <span>发现问题</span>
                <strong>{{ record.issueCount }} 个</strong>
              </div>
            </div>

            <footer class="patrol-history-card-footer">
              <button type="button">
                查看巡河轨迹与关联问题
                <ChevronRightIcon />
              </button>
            </footer>
          </article>
        </div>
      </div>
    </template>

    <template v-else>
      <MobilePageHeader
        title="巡河统计"
        subtitle="全域履职情况与问题趋势"
        back-to="/mobile/home"
      />

      <div class="mobile-page-scroll patrol-stats-scroll">
        <div class="stats-period-switch" role="tablist" aria-label="统计时间范围">
          <button
            v-for="item in periods"
            :key="item.key"
            type="button"
            role="tab"
            :aria-selected="period === item.key"
            :class="{ active: period === item.key }"
            @click="selectPeriod(item.key)"
          >
            {{ item.label }}
          </button>
        </div>

        <section class="stats-overview">
          <header class="stats-card-head">
            <div>
              <span>{{ currentPeriodLabel }} · 全域汇总</span>
              <h2>全区巡河情况</h2>
            </div>
            <span class="stats-sync-state">
              <i></i>
              已同步
            </span>
          </header>

          <div class="stats-overview-meta">
            <span>工单方式构成</span>
            <small>数据截至 {{ currentData.updatedAt }}</small>
          </div>

          <div class="stats-composition">
            <div class="stats-donut" :style="donutStyle" aria-hidden="true">
              <div>
                <strong>{{ totalWorkOrders }}</strong>
                <small>巡河工单</small>
              </div>
            </div>
            <div class="stats-composition-legend">
              <div class="is-daily">
                <span><i></i>日常工单</span>
                <strong>{{ currentData.dailyOrders }}<small>次</small></strong>
                <em>{{ dailyShare }}%</em>
              </div>
              <div class="is-self">
                <span><i></i>自主巡河（湖）</span>
                <strong>{{ currentData.selfPatrols }}<small>次</small></strong>
                <em>{{ selfShare }}%</em>
              </div>
            </div>
          </div>

          <div class="stats-summary-grid">
            <article
              v-for="metric in summaryMetrics"
              :key="metric.label"
              class="stats-summary-item"
              :class="`tone-${metric.tone}`"
            >
              <span>{{ metric.label }}</span>
              <strong>{{ metric.value }}<small>{{ metric.unit }}</small></strong>
            </article>
          </div>
        </section>

        <section class="stats-region-panel">
          <header class="stats-card-head">
            <div>
              <span>当前行政区划及下级 · 单位：次</span>
              <h2>巡河次数统计</h2>
            </div>
            <ChartBarIcon />
          </header>

          <div class="stats-region-list">
            <button
              v-for="region in currentData.regions"
              :key="region.name"
              type="button"
              :disabled="region.count === 0"
              :aria-label="`查看${region.name}${currentPeriodLabel}巡河记录`"
              @click="selectedRegionName = region.name"
            >
              <span>{{ region.name }}</span>
              <i class="stats-region-track">
                <b :style="{ width: regionBarWidth(region.count) }"></b>
              </i>
              <strong>{{ region.count }}</strong>
              <ChevronRightIcon />
            </button>
          </div>
        </section>

        <section class="stats-problem-panel">
          <header class="stats-card-head">
            <div>
              <h2>问题统计</h2>
            </div>
            <div class="stats-issue-total">
              <strong>{{ issueTotal }}</strong>
              <span>项</span>
            </div>
          </header>

          <div class="stats-issue-chart">
            <div
              v-for="issue in currentData.issues"
              :key="issue.label"
              class="stats-issue-column"
              :class="`tone-${issue.tone}`"
            >
              <strong>{{ issue.count }}</strong>
              <div class="stats-issue-bar">
                <i :style="{ height: issueBarHeight(issue.count) }"></i>
              </div>
              <span>{{ issue.label }}</span>
            </div>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>
