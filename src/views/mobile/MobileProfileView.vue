<script setup lang="ts">
import { onBeforeUnmount, ref, type Component } from 'vue'
import { useRouter } from 'vue-router'
import {
  ChevronRightIcon,
  MapIcon,
  PoweroffIcon,
  SecuredIcon,
  SettingIcon,
  TaskTimeIcon,
  UserSettingIcon,
} from 'tdesign-icons-vue-next'
import { clearMobileSession } from '@/utils/mobileSession'

interface ProfileMenuItem {
  key: string
  label: string
  caption: string
  icon: Component
  path?: string
}

const router = useRouter()
const notice = ref('')
let noticeTimer: number | undefined

const menuItems: ProfileMenuItem[] = [
  {
    key: 'patrols',
    label: '我的巡河',
    caption: '查看巡河记录与问题处置',
    icon: TaskTimeIcon,
    path: '/mobile/patrol-stats',
  },
  {
    key: 'waters',
    label: '责任河湖',
    caption: '玛纳斯河、博斯腾湖',
    icon: MapIcon,
    path: '/mobile/directory',
  },
  {
    key: 'security',
    label: '账号与安全',
    caption: '密码、登录设备与安全设置',
    icon: SecuredIcon,
  },
  {
    key: 'settings',
    label: '通用设置',
    caption: '消息提醒与数据更新',
    icon: SettingIcon,
  },
]

const showNotice = (message: string) => {
  notice.value = message
  if (noticeTimer) window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => {
    notice.value = ''
  }, 1800)
}

const openMenu = (item: ProfileMenuItem) => {
  if (item.path) {
    router.push(item.path)
    return
  }
  showNotice(`${item.label}功能将在后续版本接入`)
}

const logout = () => {
  clearMobileSession()
  router.replace('/mobile/login')
}

onBeforeUnmount(() => {
  if (noticeTimer) window.clearTimeout(noticeTimer)
})
</script>

<template>
  <div class="mobile-page mobile-profile-page">
    <div class="mobile-page-scroll">
      <header class="profile-header">
        <span class="section-kicker">PERSONAL CENTER</span>
        <h1>我的</h1>
        <button
          type="button"
          class="mobile-icon-button profile-setting"
          aria-label="个人设置"
          @click="showNotice('个人设置功能将在后续版本接入')"
        >
          <UserSettingIcon />
        </button>
      </header>

      <section class="profile-user-card">
        <div class="profile-avatar">陈</div>
        <div class="profile-user-copy">
          <div>
            <h2>陈志远</h2>
            <span>兵团级河湖长</span>
          </div>
          <p>兵团河长办 · 河湖管理处</p>
          <small><i></i> 已认证账号</small>
        </div>
      </section>

      <section class="profile-stat-grid">
        <div>
          <strong>2</strong>
          <span>责任河湖</span>
        </div>
        <div>
          <strong>18</strong>
          <span>本月巡河</span>
        </div>
        <div>
          <strong>83<small>%</small></strong>
          <span>问题办结率</span>
        </div>
      </section>

      <section class="profile-menu">
        <button
          v-for="item in menuItems"
          :key="item.key"
          type="button"
          class="profile-menu-item"
          @click="openMenu(item)"
        >
          <span class="profile-menu-icon">
            <component :is="item.icon" />
          </span>
          <span class="profile-menu-copy">
            <strong>{{ item.label }}</strong>
            <small>{{ item.caption }}</small>
          </span>
          <ChevronRightIcon />
        </button>
      </section>

      <section class="profile-version">
        <span>兵团河湖长制移动端</span>
        <strong>V2026.12.10</strong>
      </section>

      <button type="button" class="profile-logout" @click="logout">
        <PoweroffIcon />
        退出登录
      </button>
    </div>

    <Transition name="mobile-toast">
      <div v-if="notice" class="mobile-toast">{{ notice }}</div>
    </Transition>
  </div>
</template>
