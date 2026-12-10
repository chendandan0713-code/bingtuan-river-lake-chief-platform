<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import {
  BatteryIcon,
  ChatIcon,
  HomeIcon,
  UserIcon,
  WifiIcon,
} from 'tdesign-icons-vue-next'
import { mobileAnnouncements } from '@/data/mobile'

const route = useRoute()
const router = useRouter()
const currentTime = ref('')
let clockTimer: number | undefined

const tabs = [
  { key: 'home', label: '首页', path: '/mobile/home', icon: HomeIcon },
  { key: 'messages', label: '消息', path: '/mobile/messages', icon: ChatIcon },
  { key: 'profile', label: '我的', path: '/mobile/profile', icon: UserIcon },
]

const activeTab = computed(() => String(route.meta.mobileTab ?? 'home'))
const hideTabbar = computed(() => Boolean(route.meta.hideTabbar))
const unreadMessageCount = computed(
  () => mobileAnnouncements.filter((item) => item.unread).length,
)

const updateClock = () => {
  currentTime.value = new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'Asia/Shanghai',
  }).format(new Date())
}

const navigate = (path: string) => {
  if (route.path !== path) router.push(path)
}

onMounted(() => {
  updateClock()
  clockTimer = window.setInterval(updateClock, 30_000)
})

onBeforeUnmount(() => {
  if (clockTimer) window.clearInterval(clockTimer)
})
</script>

<template>
  <div class="mobile-preview-shell">
    <div
      class="mobile-device"
      :class="{
        'is-login': route.path === '/mobile/login',
        'is-mobile-home': route.path === '/mobile/home',
      }"
    >
      <div class="mobile-runtime-bar">
        <strong>{{ currentTime }}</strong>
        <span>兵团河湖长制</span>
        <div class="runtime-icons">
          <WifiIcon />
          <BatteryIcon />
        </div>
      </div>

      <main class="mobile-stage">
        <RouterView />
      </main>

      <nav v-if="!hideTabbar" class="mobile-tabbar" aria-label="移动端主导航">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          type="button"
          class="mobile-tabbar-item"
          :class="{ active: activeTab === tab.key }"
          :aria-current="activeTab === tab.key ? 'page' : undefined"
          @click="navigate(tab.path)"
        >
          <span class="tab-icon-wrap">
            <component :is="tab.icon" />
            <i v-if="tab.key === 'messages' && unreadMessageCount" class="tab-unread">
              {{ unreadMessageCount }}
            </i>
          </span>
          <span>{{ tab.label }}</span>
        </button>
      </nav>
    </div>
  </div>
</template>
