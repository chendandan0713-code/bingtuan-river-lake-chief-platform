<script setup lang="ts">
import { onBeforeUnmount, ref, type Component } from 'vue'
import { useRouter } from 'vue-router'
import {
  ChartBarIcon,
  ChevronRightIcon,
  ChatBubbleErrorIcon,
  CloseIcon,
  ClearIcon,
  DesktopIcon,
  FilePdfIcon,
  MapIcon,
  ScanIcon,
  TaskLocationIcon,
} from 'tdesign-icons-vue-next'
import {
  mobileMaterialAttachments,
  type MobileMaterialAttachment,
} from '@/data/mobile'

interface WorkItem {
  key: string
  title: string
  path: string
  icon: Component
  tone: 'teal' | 'green' | 'blue' | 'orange'
}

const router = useRouter()
const notice = ref('')
const selectedAttachment = ref<MobileMaterialAttachment | null>(null)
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

      <section class="mobile-section material-attachment-section">
        <div class="mobile-section-head">
          <div>
            <h2>资料附件</h2>
          </div>
          <span>{{ mobileMaterialAttachments.length }} 份资料</span>
        </div>

        <div class="material-attachment-list">
          <button
            v-for="attachment in mobileMaterialAttachments.slice(0, 2)"
            :key="attachment.id"
            type="button"
            class="material-attachment-item"
            @click="selectedAttachment = attachment"
          >
            <span class="material-attachment-icon">
              <FilePdfIcon />
            </span>
            <span class="material-attachment-copy">
              <span>{{ attachment.category }} · {{ attachment.updatedAt }}</span>
              <strong>{{ attachment.title }}</strong>
              <small>
                {{ attachment.fileType }} · {{ attachment.fileSize }} ·
                {{ attachment.fileName }}
              </small>
            </span>
            <span class="material-attachment-view">
              查看
              <ChevronRightIcon />
            </span>
          </button>
        </div>
      </section>
    </div>

    <Transition name="mobile-sheet">
      <div
        v-if="selectedAttachment"
        class="mobile-sheet-layer material-preview-layer"
        @click.self="selectedAttachment = null"
      >
        <section
          class="mobile-detail-sheet material-preview-sheet"
          role="dialog"
          aria-modal="true"
          aria-label="资料附件详情"
        >
          <div class="mobile-sheet-handle"></div>
          <header>
            <div>
              <span>资料附件</span>
              <h2>{{ selectedAttachment.title }}</h2>
              <p>{{ selectedAttachment.fileName }}</p>
            </div>
            <button
              type="button"
              aria-label="关闭资料附件"
              @click="selectedAttachment = null"
            >
              <CloseIcon />
            </button>
          </header>

          <div class="material-preview-scroll">
            <div class="material-preview-file">
              <span><FilePdfIcon /></span>
              <div>
                <strong>{{ selectedAttachment.category }}</strong>
                <small>
                  {{ selectedAttachment.fileType }} · {{ selectedAttachment.fileSize }} ·
                  更新于 {{ selectedAttachment.updatedAt }}
                </small>
              </div>
            </div>

            <article class="material-preview-document">
              <span>资料内容</span>
              <h3>{{ selectedAttachment.title }}</h3>
              <p>{{ selectedAttachment.description }}</p>
              <dl>
                <div>
                  <dt>资料类型</dt>
                  <dd>{{ selectedAttachment.category }}</dd>
                </div>
                <div>
                  <dt>文件格式</dt>
                  <dd>{{ selectedAttachment.fileType }}</dd>
                </div>
                <div>
                  <dt>文件大小</dt>
                  <dd>{{ selectedAttachment.fileSize }}</dd>
                </div>
                <div>
                  <dt>更新时间</dt>
                  <dd>{{ selectedAttachment.updatedAt }}</dd>
                </div>
              </dl>
            </article>
          </div>

          <footer class="material-preview-footer">
            <button type="button" @click="selectedAttachment = null">关闭</button>
          </footer>
        </section>
      </div>
    </Transition>

    <Transition name="mobile-toast">
      <div v-if="notice" class="mobile-toast">{{ notice }}</div>
    </Transition>
  </div>
</template>
