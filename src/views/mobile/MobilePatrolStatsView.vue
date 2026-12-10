<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  ChartBarIcon,
  ChevronRightIcon,
  TaskTimeIcon,
} from 'tdesign-icons-vue-next'
import MobilePageHeader from '@/components/MobilePageHeader.vue'
import {
  patrolBars,
  patrolRecords,
  patrolSummary,
} from '@/data/mobile'

type Period = 'month' | 'quarter' | 'year'

const period = ref<Period>('month')
const periods: Array<{ key: Period; label: string }> = [
  { key: 'month', label: '本月' },
  { key: 'quarter', label: '本季' },
  { key: 'year', label: '本年' },
]

const chartBars = computed(() => patrolBars[period.value])
</script>

<template>
  <div class="mobile-page mobile-patrol-stats-page">
    <MobilePageHeader
      title="巡河统计"
      subtitle="履职情况与问题趋势"
      back-to="/mobile/home"
    />

    <div class="mobile-page-scroll patrol-stats-scroll">
      <div class="stats-period-switch">
        <button
          v-for="item in periods"
          :key="item.key"
          type="button"
          :class="{ active: period === item.key }"
          @click="period = item.key"
        >
          {{ item.label }}
        </button>
      </div>

      <section class="stats-overview">
        <div class="stats-overview-head">
          <div>
            <span>巡河履职概览</span>
            <strong>数据截至 12月10日 10:30</strong>
          </div>
          <span class="stats-sync-state"><i></i> 已同步</span>
        </div>

        <div class="stats-summary-grid">
          <div
            v-for="item in patrolSummary"
            :key="item.label"
            class="stats-summary-item"
            :class="`tone-${item.tone}`"
          >
            <span>{{ item.label }}</span>
            <strong>{{ item.value }}<small>{{ item.unit }}</small></strong>
            <em>{{ item.trend }}</em>
          </div>
        </div>
      </section>

      <section class="stats-chart-panel">
        <header>
          <div>
            <span>巡河频次趋势</span>
            <strong>单位：次</strong>
          </div>
          <ChartBarIcon />
        </header>

        <div class="patrol-bar-chart">
          <div
            v-for="bar in chartBars"
            :key="bar.label"
            class="patrol-bar-column"
          >
            <span class="patrol-bar-value">{{ Math.round((bar.value / 100) * 12) }}</span>
            <div class="patrol-bar-track">
              <i :style="{ height: `${bar.value}%` }"></i>
            </div>
            <small>{{ bar.label }}</small>
          </div>
        </div>
      </section>

      <section class="stats-record-panel">
        <div class="mobile-section-head">
          <div>
            <span class="section-kicker">PATROL RECORD</span>
            <h2>最近巡河</h2>
          </div>
          <button type="button" class="section-link" @click="$router.push('/mobile/patrol')">
            巡河入口
            <ChevronRightIcon />
          </button>
        </div>

        <div class="patrol-record-list">
          <article v-for="record in patrolRecords" :key="record.id">
            <span class="patrol-record-icon">
              <TaskTimeIcon />
            </span>
            <div class="patrol-record-copy">
              <div>
                <strong>{{ record.river }}</strong>
                <i :class="`is-${record.tone}`">{{ record.status }}</i>
              </div>
              <span>{{ record.time }} · 巡河 {{ record.length }}</span>
              <p>{{ record.issue }}</p>
            </div>
            <ChevronRightIcon />
          </article>
        </div>
      </section>
    </div>
  </div>
</template>
