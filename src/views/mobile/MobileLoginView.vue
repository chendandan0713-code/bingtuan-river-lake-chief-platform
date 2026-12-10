<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { BrowseIcon, BrowseOffIcon, LockOnIcon, UserIcon } from 'tdesign-icons-vue-next'
import {
  MOBILE_ACCOUNT_KEY,
  saveMobileSession,
} from '@/utils/mobileSession'

const route = useRoute()
const router = useRouter()
const account = ref(localStorage.getItem(MOBILE_ACCOUNT_KEY) || 'chenzhiyuan')
const password = ref('123456')
const rememberAccount = ref(true)
const showPassword = ref(false)
const submitting = ref(false)
const errorMessage = ref('')
const helperMessage = ref('')
let submitTimer: number | undefined

const submitLogin = () => {
  errorMessage.value = ''
  helperMessage.value = ''

  if (!account.value.trim() || !password.value.trim()) {
    errorMessage.value = '请输入账号和密码'
    return
  }

  submitting.value = true
  submitTimer = window.setTimeout(() => {
    saveMobileSession(account.value.trim())
    if (!rememberAccount.value) localStorage.removeItem(MOBILE_ACCOUNT_KEY)

    const redirect =
      typeof route.query.redirect === 'string' &&
      route.query.redirect.startsWith('/mobile/')
        ? route.query.redirect
        : '/mobile/home'
    router.replace(redirect)
  }, 380)
}

const showPasswordHelp = () => {
  helperMessage.value = '请联系兵团河长办系统管理员重置密码'
}

onBeforeUnmount(() => {
  if (submitTimer) window.clearTimeout(submitTimer)
})
</script>

<template>
  <div class="mobile-page mobile-login-page">
    <section class="login-hero">
      <div class="login-brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
          <path d="M2 12c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4.5-2.2 5-2.1" />
          <path d="M2 17c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4.5-2.2 5-2.1" />
          <circle cx="12" cy="6" r="2.4" />
        </svg>
      </div>
      <div class="login-hero-copy">
        <span>新疆生产建设兵团</span>
        <h1>河湖长制移动端</h1>
        <p>巡河履职 · 协同处置 · 全过程留痕</p>
      </div>
      <div class="login-hero-status">
        <span><i></i> 系统运行正常</span>
        <strong>V2026.12</strong>
      </div>
    </section>

    <section class="login-sheet">
      <div class="login-sheet-title">
        <div>
          <h2>账号登录</h2>
          <p>进入兵团河湖长制移动工作台</p>
        </div>
        <span class="prototype-badge">移动端原型</span>
      </div>

      <form class="login-form" @submit.prevent="submitLogin">
        <label class="mobile-field">
          <span>账号</span>
          <div class="mobile-field-control" :class="{ invalid: errorMessage }">
            <UserIcon />
            <input
              v-model="account"
              type="text"
              autocomplete="username"
              placeholder="请输入账号"
              aria-label="账号"
            />
          </div>
        </label>

        <label class="mobile-field">
          <span>密码</span>
          <div class="mobile-field-control" :class="{ invalid: errorMessage }">
            <LockOnIcon />
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="请输入密码"
              aria-label="密码"
            />
            <button
              type="button"
              class="password-visibility"
              :aria-label="showPassword ? '隐藏密码' : '显示密码'"
              @click="showPassword = !showPassword"
            >
              <BrowseOffIcon v-if="showPassword" />
              <BrowseIcon v-else />
            </button>
          </div>
        </label>

        <p v-if="errorMessage" class="login-feedback is-error">{{ errorMessage }}</p>
        <p v-else-if="helperMessage" class="login-feedback">{{ helperMessage }}</p>

        <div class="login-options">
          <label class="mobile-checkbox">
            <input v-model="rememberAccount" type="checkbox" />
            <span></span>
            记住账号
          </label>
          <button type="button" @click="showPasswordHelp">忘记密码</button>
        </div>

        <button type="submit" class="mobile-primary-button login-submit" :disabled="submitting">
          <span v-if="submitting" class="button-spinner"></span>
          {{ submitting ? '正在登录' : '登录工作台' }}
        </button>
      </form>

      <div class="login-footnote">
        <span>兵团河长办</span>
        <i></i>
        <span>移动巡查工作平台</span>
      </div>
    </section>
  </div>
</template>
