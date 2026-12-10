<script setup lang="ts">
import { computed, ref, watch, type Component } from 'vue'
import { useRoute } from 'vue-router'
import {
  CheckIcon,
  InfoCircleIcon,
  NotificationIcon,
  TaskLocationIcon,
} from 'tdesign-icons-vue-next'
import { mobileAnnouncements, type MobileAnnouncement } from '@/data/mobile'

const route = useRoute()
const categories = ['全部', '通知公告', '巡河提醒', '系统消息'] as const
type Category = (typeof categories)[number]

const activeCategory = ref<Category>('全部')
const expandedId = ref('')
const messages = mobileAnnouncements

const categoryIcons: Record<MobileAnnouncement['category'], Component> = {
  通知公告: NotificationIcon,
  巡河提醒: TaskLocationIcon,
  系统消息: InfoCircleIcon,
}

const filteredMessages = computed(() => {
  if (activeCategory.value === '全部') return messages
  return messages.filter((item) => item.category === activeCategory.value)
})

const unreadCount = computed(() => messages.filter((item) => item.unread).length)

const categoryCount = (category: Category) => {
  if (category === '全部') return messages.length
  return messages.filter((item) => item.category === category).length
}

const applyQueryCategory = () => {
  const queryCategory = route.query.category
  activeCategory.value =
    typeof queryCategory === 'string' && categories.includes(queryCategory as Category)
      ? (queryCategory as Category)
      : '全部'
}

const openMessage = (message: MobileAnnouncement) => {
  message.unread = false
  expandedId.value = expandedId.value === message.id ? '' : message.id
}

const markAllRead = () => {
  messages.forEach((message) => {
    message.unread = false
  })
}

watch(() => route.query.category, applyQueryCategory, { immediate: true })
</script>

<template>
  <div class="mobile-page mobile-messages-page">
    <header class="mobile-messages-header">
      <div>
        <span class="section-kicker">MESSAGE CENTER</span>
        <h1>消息</h1>
        <p>{{ unreadCount ? `有 ${unreadCount} 条消息待查看` : '消息已全部查看' }}</p>
      </div>
      <button type="button" class="message-readall" :disabled="!unreadCount" @click="markAllRead">
        <CheckIcon />
        全部已读
      </button>
    </header>

    <div class="message-filter">
      <button
        v-for="category in categories"
        :key="category"
        type="button"
        :class="{ active: activeCategory === category }"
        @click="activeCategory = category"
      >
        {{ category }}
        <span>{{ categoryCount(category) }}</span>
      </button>
    </div>

    <div class="mobile-page-scroll message-scroll">
      <div v-if="filteredMessages.length" class="message-list">
        <article
          v-for="message in filteredMessages"
          :key="message.id"
          class="message-card"
          :class="{ unread: message.unread, expanded: expandedId === message.id }"
        >
          <button type="button" class="message-card-main" @click="openMessage(message)">
            <span class="message-icon" :class="`is-${message.category}`">
              <component :is="categoryIcons[message.category]" />
            </span>
            <span class="message-copy">
              <span class="message-meta">
                <i>{{ message.category }}</i>
                <small>{{ message.date }}</small>
                <em v-if="message.unread">未读</em>
              </span>
              <strong>{{ message.title }}</strong>
              <span class="message-summary">{{ message.summary }}</span>
            </span>
          </button>

          <div v-if="expandedId === message.id" class="message-detail">
            <p>
              请相关责任河湖长按照通知要求完成巡查、问题核实与处置反馈。涉及安全风险的点位须即时上报，并在移动端保留现场记录。
            </p>
            <button type="button">查看详情</button>
          </div>
        </article>
      </div>

      <div v-else class="mobile-empty-state">
        <InfoCircleIcon />
        <strong>暂无相关消息</strong>
        <span>当前分类下没有新的通知</span>
      </div>
    </div>
  </div>
</template>
