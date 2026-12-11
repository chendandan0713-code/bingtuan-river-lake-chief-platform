<script setup lang="ts">
import { computed, onBeforeUnmount, ref, type Component } from 'vue'
import { useRouter } from 'vue-router'
import {
  CalendarIcon,
  ChartBarIcon,
  ChevronRightIcon,
  ChatBubbleErrorIcon,
  ClearIcon,
  DesktopIcon,
  MapIcon,
  NotificationIcon,
  ScanIcon,
  TaskLocationIcon,
} from 'tdesign-icons-vue-next'
import { mobileAnnouncements } from '@/data/mobile'

interface WorkItem {
  key: string
  title: string
  path: string
  icon: Component
  tone: 'teal' | 'green' | 'blue' | 'orange'
}

const router = useRouter()
const notice = ref('')
let noticeTimer: number | undefined

const workItems: WorkItem[] = [
  {
    key: 'directory',
    title: '河湖库名录',
    path: '/mobile/directory',
    icon: MapIcon,
    tone: 'teal',
  },
  {
    key: 'patrol',
    title: '河湖巡河',
    path: '/mobile/patrol',
    icon: TaskLocationIcon,
    tone: 'green',
  },
  {
    key: 'stats',
    title: '巡河统计',
    path: '/mobile/patrol-stats',
    icon: ChartBarIcon,
    tone: 'blue',
  },
  {
    key: 'complaint',
    title: '问题记录',
    path: '/mobile/issues',
    icon: ChatBubbleErrorIcon,
    tone: 'orange',
  },
  {
    key: 'sanluan',
    title: '清四乱',
    path: '',
    icon: ClearIcon,
    tone: 'green',
  },
  {
    key: 'image-review',
    title: '图斑复核',
    path: '',
    icon: ScanIcon,
    tone: 'blue',
  },
]

const unreadCount = computed(
  () => mobileAnnouncements.filter((item) => item.unread).length,
)

const openMessages = (category?: string) => {
  router.push({
    path: '/mobile/messages',
    query: category ? { category } : undefined,
  })
}

const openWorkItem = (item: WorkItem) => {
  if (item.path) {
    router.push(item.path)
    return
  }

  notice.value = `${item.title}功能待接入`
  if (noticeTimer) window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => {
    notice.value = ''
  }, 1800)
}

onBeforeUnmount(() => {
  if (noticeTimer) window.clearTimeout(noticeTimer)
})
</script>

<template>
  <div class="mobile-page mobile-home-page">
    <div class="mobile-page-scroll">
      <section class="home-hero-panel">
        <header class="mobile-home-header">
          <div class="mobile-home-brand">
            <span class="mobile-home-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round">
                <path d="M2 12c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4.5-2.2 5-2.1" />
                <path d="M2 17c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4.5-2.2 5-2.1" />
                <circle cx="12" cy="6" r="2.4" />
              </svg>
            </span>
            <div>
              <strong>兵团河湖长制</strong>
              <small>移动工作台</small>
            </div>
          </div>
          <div class="mobile-home-actions">
            <button
              type="button"
              class="mobile-admin-entry"
              title="原型阶段快速进入管理端"
              @click="router.push('/admin/system/users')"
            >
              <DesktopIcon />
              <span>管理端</span>
            </button>
            <button
              type="button"
              class="mobile-icon-button home-notification"
              aria-label="查看消息"
              @click="openMessages()"
            >
              <NotificationIcon />
              <i v-if="unreadCount">{{ unreadCount }}</i>
            </button>
          </div>
        </header>

        <section class="home-brief">
          <div class="home-brief-top">
            <div class="home-greeting">
              <h1>陈志远，上午好</h1>
              <p>兵团级河湖长 · 兵团河长办</p>
            </div>
          </div>

          <div class="home-stats-card">
            <div class="home-stat-item">
              <strong>2<small>处</small></strong>
              <span>责任河湖</span>
            </div>
            <div class="home-stat-item">
              <strong>18<small>次</small></strong>
              <span>本月巡河</span>
            </div>
            <div class="home-stat-item">
              <strong>6<small>项</small></strong>
              <span>发现问题</span>
            </div>
            <div class="home-stat-item">
              <strong>83<small>%</small></strong>
              <span>问题办结率</span>
            </div>
          </div>
        </section>
      </section>

      <section class="mobile-section work-section">
        <div class="mobile-section-head">
          <div>
            <h2>工作区</h2>
          </div>
        </div>

        <div class="work-entry-grid">
          <button
            v-for="item in workItems"
            :key="item.key"
            type="button"
            class="work-entry"
            :class="`tone-${item.tone}`"
            @click="openWorkItem(item)"
          >
            <span class="work-entry-icon">
              <component :is="item.icon" />
            </span>
            <strong>{{ item.title }}</strong>
          </button>
        </div>
      </section>

      <section class="mobile-section announcement-section">
        <div class="mobile-section-head">
          <div>
            <h2>公告</h2>
          </div>
          <button type="button" class="section-link" @click="openMessages()">
            查看全部
            <ChevronRightIcon />
          </button>
        </div>

        <div class="announcement-list">
          <button
            v-for="item in mobileAnnouncements.slice(0, 2)"
            :key="item.id"
            type="button"
            class="announcement-item"
            @click="openMessages(item.category)"
          >
            <span class="announcement-date">
              <strong>{{ item.date.split('-')[1] }}</strong>
              <small>12月</small>
            </span>
            <span class="announcement-copy">
              <span>
                <i>{{ item.category }}</i>
                <em v-if="item.unread">未读</em>
              </span>
              <strong>{{ item.title }}</strong>
              <small>{{ item.summary }}</small>
            </span>
            <ChevronRightIcon />
          </button>
        </div>
      </section>

      <section class="home-duty-tip">
        <CalendarIcon />
        <div>
          <strong>本周履职提醒</strong>
          <span>玛纳斯河石河子段巡河任务待签收</span>
        </div>
        <button type="button" @click="openMessages('巡河提醒')">查看</button>
      </section>
    </div>

    <Transition name="mobile-toast">
      <div v-if="notice" class="mobile-toast">{{ notice }}</div>
    </Transition>
  </div>
</template>
