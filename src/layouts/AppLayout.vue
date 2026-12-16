<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import {
  ApplicationIcon,
  Building1Icon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MapInformationIcon,
  MenuFoldIcon,
  MenuUnfoldIcon,
  MobileIcon,
  SystemSettingIcon,
  TaskLocationIcon,
} from 'tdesign-icons-vue-next'

const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)
const baseExpanded = ref(true)
const patrolExpanded = ref(true)
const userMenuOpen = ref(false)

const isOverview = computed(() => route.name === 'overview' || route.name === 'river-detail')
const isDirectory = computed(() => route.name === 'river-lake-directory')
const isChiefDirectory = computed(() => route.name === 'chief-directory')
const isRiverProject = computed(() => route.name === 'river-project')
const isPatrolStats = computed(() => route.name === 'patrol-stats')
const isPatrolCompletion = computed(() => route.name === 'patrol-completion')
const isPatrolPlan = computed(() => route.name === 'patrol-plan')
const isPatrolTask = computed(() => route.name === 'patrol-task')
const isPatrolIssue = computed(() => route.name === 'patrol-issue')
const isPatrolReport = computed(() => route.name === 'patrol-report')
const isPatrolSection = computed(
  () =>
    isPatrolStats.value ||
    isPatrolCompletion.value ||
    isPatrolPlan.value ||
    isPatrolTask.value ||
    isPatrolIssue.value ||
    isPatrolReport.value,
)

const navigate = (path: string) => {
  userMenuOpen.value = false
  if (path === '/overview') menuOpen.value = false
  router.push(path)
}

const closeFloatingMenus = () => {
  userMenuOpen.value = false
}

watch(
  () => route.fullPath,
  () => {
    userMenuOpen.value = false
    if (route.name === 'overview') menuOpen.value = false
  },
)

onMounted(() => {
  document.addEventListener('click', closeFloatingMenus)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', closeFloatingMenus)
})
</script>

<template>
  <div class="platform-shell">
    <header class="topbar">
      <div class="brand-area">
        <button
          type="button"
          class="menu-trigger"
          :aria-label="menuOpen ? '收起左侧菜单' : '展开左侧菜单'"
          :aria-expanded="menuOpen"
          @click.stop="menuOpen = !menuOpen"
        >
          <MenuFoldIcon v-if="menuOpen" />
          <MenuUnfoldIcon v-else />
        </button>

        <button class="brand-mark" type="button" aria-label="返回一张图" @click="navigate('/overview')">
          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M2 12c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4.5-2.2 5-2.1" />
            <path d="M2 17c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4.5-2.2 5-2.1" />
            <circle cx="12" cy="6" r="2.4" />
          </svg>
        </button>

        <div class="brand-copy">
          <strong>新疆生产建设兵团河湖长制综合管理信息平台</strong>
        </div>
      </div>

      <div class="topbar-right">
        <button
          type="button"
          class="prototype-mobile-link"
          title="原型阶段快速进入移动端"
          @click="navigate('/mobile/home')"
        >
          <MobileIcon />
          <span>移动端</span>
        </button>
        <div class="user-wrap">
          <button
            type="button"
            class="user-trigger"
            :aria-expanded="userMenuOpen"
            aria-haspopup="menu"
            @click.stop="userMenuOpen = !userMenuOpen"
          >
            <span class="user-avatar">陈</span>
            <span class="user-copy">
              <strong>陈志远</strong>
              <small>兵团河长办</small>
            </span>
            <ChevronDownIcon class="user-chevron" />
          </button>

          <div v-if="userMenuOpen" class="user-menu" role="menu">
            <div class="user-menu-head">
              <strong>陈志远</strong>
              <span>兵团级河湖长 · 在线</span>
            </div>
            <button
              type="button"
              role="menuitem"
              class="admin-entry"
              @click="navigate('/admin/system/users')"
            >
              <SystemSettingIcon />
              <span>管理后台</span>
              <ChevronRightIcon class="admin-entry-arrow" />
            </button>
            <button type="button" role="menuitem">个人中心</button>
            <button type="button" role="menuitem" class="danger">退出登录</button>
          </div>
        </div>
      </div>
    </header>

    <section class="workspace">
      <aside class="sidebar" :class="{ 'is-open': menuOpen }" aria-label="主导航">
        <div class="sidebar-inner">
          <div class="rail-head">
            <span>功能视图</span>
            <button type="button" aria-label="收起菜单" @click="menuOpen = false">
              <ChevronLeftIcon />
            </button>
          </div>

          <nav class="side-nav">
            <button
              type="button"
              class="nav-item"
              :class="{ active: isOverview }"
              :aria-current="isOverview ? 'page' : undefined"
              @click="navigate('/overview')"
            >
              <MapInformationIcon />
              <span>一张图</span>
            </button>

            <button
              type="button"
              class="nav-item nav-parent"
              :class="{ active: isDirectory || isChiefDirectory }"
              :aria-expanded="baseExpanded"
              @click="baseExpanded = !baseExpanded"
            >
              <Building1Icon />
              <span>基础信息</span>
              <ChevronDownIcon class="nav-chevron" :class="{ open: baseExpanded }" />
            </button>

            <div v-show="baseExpanded" class="sub-nav">
              <button
                type="button"
                class="sub-nav-item"
                :class="{ active: isDirectory }"
                @click="navigate('/base/river-lake')"
              >
                <span class="sub-line"></span>
                <span>河湖库名录</span>
              </button>
              <button
                type="button"
                class="sub-nav-item"
                :class="{ active: isChiefDirectory }"
                @click="navigate('/base/chiefs')"
              >
                <span class="sub-line"></span>
                <span>河湖长名录</span>
              </button>
            </div>

            <button
              type="button"
              class="nav-item"
              :class="{ active: isRiverProject }"
              :aria-current="isRiverProject ? 'page' : undefined"
              @click="navigate('/projects/river-crossing')"
            >
              <ApplicationIcon />
              <span>涉河项目</span>
            </button>

            <button
              type="button"
              class="nav-item nav-parent"
              :class="{ active: isPatrolSection }"
              :aria-expanded="patrolExpanded"
              @click="patrolExpanded = !patrolExpanded"
            >
              <TaskLocationIcon />
              <span>巡河巡湖</span>
              <ChevronDownIcon class="nav-chevron" :class="{ open: patrolExpanded }" />
            </button>

            <div v-show="patrolExpanded" class="sub-nav">
              <button
                type="button"
                class="sub-nav-item"
                :class="{ active: isPatrolStats }"
                @click="navigate('/patrol/stats')"
              >
                <span class="sub-line"></span>
                <span>巡河（湖）统计</span>
              </button>
              <button
                type="button"
                class="sub-nav-item"
                :class="{ active: isPatrolPlan }"
                @click="navigate('/patrol/plans')"
              >
                <span class="sub-line"></span>
                <span>巡河（湖）计划</span>
              </button>
              <button
                type="button"
                class="sub-nav-item"
                :class="{ active: isPatrolTask }"
                @click="navigate('/patrol/tasks')"
              >
                <span class="sub-line"></span>
                <span>巡河（湖）工单</span>
              </button>
              <button
                type="button"
                class="sub-nav-item"
                :class="{ active: isPatrolIssue }"
                @click="navigate('/patrol/issues')"
              >
                <span class="sub-line"></span>
                <span>巡河（湖）问题</span>
              </button>
              <button
                type="button"
                class="sub-nav-item"
                :class="{ active: isPatrolReport }"
                @click="navigate('/patrol/reports')"
              >
                <span class="sub-line"></span>
                <span>巡河（湖）报表</span>
              </button>
            </div>
          </nav>

        </div>
      </aside>

      <main class="main-stage" :class="{ 'is-map-stage': isOverview }">
        <RouterView />
      </main>
    </section>

    <footer class="status-strip">
      <div>
        <span v-if="isOverview">中心坐标：E 86°04'52" · N 43°52'18"</span>
        <span v-else-if="isPatrolSection">巡护协同：计划编排 / 工单执行 / 问题闭环　数据同步：移动端 / PC 端</span>
        <span v-else-if="isRiverProject">项目监管：许可申请 / 批复结论 / 建设状态全流程留痕</span>
        <span v-else>名录版本：BT-2026.12　行政区划标准：兵 / 师 / 团 / 连四级编码</span>
      </div>
      <div>
        <span v-if="isOverview">坐标系：CGCS2000 / 高斯-克吕格</span>
        <span v-else-if="isPatrolSection">数据更新时间：2026-12-09 14:20</span>
        <span v-else-if="isRiverProject">台账更新时间：2026-12-09 16:40</span>
        <span v-else>数据更新时间：2026-12-08 14:20</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.platform-shell {
  display: grid;
  grid-template-rows: 60px minmax(0, 1fr) 30px;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: var(--water-canvas);
}

.topbar {
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-width: 0;
  padding: 0 16px 0 10px;
  border-bottom: 1px solid rgba(0, 103, 125, 0.08);
  background:
    linear-gradient(108deg, rgba(250, 253, 254, 0.96) 0%, rgba(232, 246, 249, 0.96) 54%, rgba(247, 252, 253, 0.98) 100%),
    radial-gradient(circle at 1px 1px, #d9e4e9 1px, transparent 0);
  background-size: auto, 16px 16px;
  box-shadow: 0 3px 10px rgba(15, 70, 85, 0.045);
}

.brand-area {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.menu-trigger {
  display: grid;
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  place-items: center;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: var(--water-ink);
  background: #fff;
  font-size: 20px;
  transition: background-color 160ms ease, border-color 160ms ease;
}

.menu-trigger:hover {
  border-color: var(--water-primary);
  background: var(--water-primary-soft);
}

.brand-mark {
  display: grid;
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  place-items: center;
  border: 0;
  border-radius: 4px;
  color: #fff;
  background: var(--water-primary);
}

.brand-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.brand-copy strong {
  overflow: hidden;
  color: var(--water-ink);
  font-size: 16px;
  font-weight: 650;
  line-height: 21px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.prototype-mobile-link {
  display: inline-flex;
  height: 32px;
  align-items: center;
  gap: 5px;
  padding: 0 10px;
  border: 1px dashed #79aeb9;
  border-radius: 4px;
  color: var(--water-primary);
  background: rgba(238, 248, 250, 0.9);
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.prototype-mobile-link svg {
  font-size: 15px;
}

.prototype-mobile-link:hover {
  border-style: solid;
  border-color: var(--water-primary);
  background: #fff;
}

.user-wrap {
  position: relative;
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 4px 9px 4px 5px;
  border: 1px solid var(--water-line);
  border-radius: 24px;
  color: var(--water-ink);
  background: #eef7ff;
}

.user-trigger:hover {
  background: #e5f2fb;
}

.user-avatar {
  display: grid;
  width: 29px;
  height: 29px;
  place-items: center;
  border-radius: 50%;
  color: #fff;
  background: var(--water-primary);
  font-size: 12px;
  font-weight: 700;
}

.user-copy {
  display: flex;
  align-items: baseline;
  gap: 5px;
  min-width: 0;
  white-space: nowrap;
}

.user-copy strong {
  font-size: 12px;
  font-weight: 600;
}

.user-copy small {
  color: #56666d;
  font-size: 11px;
}

.user-chevron {
  font-size: 13px;
  opacity: 0.7;
}

.user-menu {
  position: absolute;
  top: calc(100% + 7px);
  right: 0;
  display: flex;
  flex-direction: column;
  width: 196px;
  padding: 5px;
  border: 1px solid var(--water-line);
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 12px 30px rgba(18, 44, 54, 0.15);
}

.user-menu-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 7px 9px 9px;
  border-bottom: 1px solid var(--water-line-soft);
}

.user-menu-head strong {
  font-size: 12px;
}

.user-menu-head span {
  color: #75838a;
  font-size: 10px;
}

.user-menu button {
  height: 32px;
  padding: 0 9px;
  border: 0;
  border-radius: 4px;
  color: #34434a;
  background: transparent;
  font-size: 12px;
  text-align: left;
}

.user-menu button:hover {
  background: var(--water-primary-soft);
}

.user-menu button.admin-entry {
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr) 14px;
  align-items: center;
  gap: 7px;
  height: 38px;
  margin: 4px 0 3px;
  border-bottom: 1px solid var(--water-line-soft);
  border-radius: 4px 4px 0 0;
  color: var(--water-primary);
  font-weight: 650;
}

.user-menu button.admin-entry > svg:first-child {
  font-size: 16px;
}

.admin-entry-arrow {
  font-size: 13px;
  opacity: 0.72;
}

.user-menu button.danger {
  color: var(--water-danger);
}

.workspace {
  position: relative;
  display: flex;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.sidebar {
  flex: 0 0 0;
  width: 0;
  min-width: 0;
  overflow: hidden;
  border-right: 0;
  background: #fff;
  transition: flex-basis 180ms ease, width 180ms ease;
}

.sidebar.is-open {
  flex-basis: 238px;
  width: 238px;
  box-shadow: 6px 0 16px rgba(42, 48, 52, 0.055);
}

.sidebar-inner {
  display: flex;
  flex-direction: column;
  width: 238px;
  height: 100%;
  padding: 12px 9px 10px;
}

.rail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 6px 8px 8px;
  color: #728188;
  font-size: 14px;
}

.rail-head button {
  display: grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border: 0;
  border-radius: 4px;
  color: #66757d;
  background: transparent;
  font-size: 15px;
}

.rail-head button:hover {
  color: var(--water-primary);
  background: var(--water-primary-soft);
}

.side-nav {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.nav-item,
.sub-nav-item {
  display: flex;
  align-items: center;
  width: 100%;
  border: 0;
  text-align: left;
}

.nav-item {
  gap: 9px;
  height: 42px;
  margin-bottom: 3px;
  padding: 0 10px;
  border-radius: 4px;
  color: #3d4e55;
  background: transparent;
  font-size: 14px;
}

.nav-item > svg {
  flex: 0 0 18px;
  font-size: 18px;
}

.nav-item:hover {
  color: var(--water-primary);
  background: linear-gradient(90deg, rgba(0, 118, 142, 0.12), rgba(0, 118, 142, 0.035));
}

.nav-item.active {
  color: var(--water-primary);
  background: #fff;
  box-shadow: 0 4px 12px rgba(0, 103, 125, 0.09);
}

.nav-parent.active:not(:hover) {
  color: var(--water-primary);
  background: #fff;
}

.nav-parent.active:hover {
  background: #fff;
}

.nav-parent.active > svg {
  color: var(--water-primary);
}

.nav-chevron {
  margin-left: auto;
  font-size: 13px;
  transition: transform 160ms ease;
}

.nav-chevron.open {
  transform: rotate(180deg);
}

.sub-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 1px 0 8px 10px;
}

.sub-nav-item {
  gap: 8px;
  height: 34px;
  padding: 0 9px;
  border-radius: 4px;
  color: #5c6c73;
  background: transparent;
  font-size: 14px;
  font-weight: 600;
  line-height: 34px;
}

.sub-line {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #b7c3c8;
}

.sub-nav-item:hover {
  color: var(--water-primary);
  background: linear-gradient(90deg, rgba(0, 118, 142, 0.08), rgba(0, 118, 142, 0.02));
}

.sub-nav-item.active {
  color: var(--water-primary);
  background: #fff;
  box-shadow: 0 3px 9px rgba(0, 103, 125, 0.07);
}

.sub-nav-item.active .sub-line {
  background: var(--water-primary);
  box-shadow: 0 0 0 3px rgba(0, 103, 125, 0.1);
}

.main-stage {
  position: relative;
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  background: var(--water-canvas);
}

.main-stage.is-map-stage {
  overflow: hidden;
}

.status-strip {
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  min-width: 0;
  padding: 0 16px;
  border-top: 1px solid var(--water-line);
  color: #52636b;
  background: #eef7ff;
  font-family: "Cascadia Mono", "Consolas", "Microsoft YaHei", monospace;
  font-size: 10px;
  white-space: nowrap;
}

@media (max-width: 1180px) {
  .brand-copy strong {
    max-width: 480px;
    font-size: 14px;
  }
}

@media (max-width: 820px) {
  .platform-shell {
    grid-template-rows: 56px minmax(0, 1fr) 28px;
  }

  .user-copy {
    display: none;
  }

  .brand-copy strong {
    max-width: 380px;
    font-size: 13px;
  }

  .sidebar.is-open {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: 25;
    box-shadow: 12px 0 30px rgba(17, 37, 43, 0.15);
  }
}

@media (max-width: 560px) {
  .topbar-right {
    gap: 8px;
  }

  .prototype-mobile-link {
    width: 32px;
    justify-content: center;
    padding: 0;
  }

  .prototype-mobile-link span {
    display: none;
  }

  .brand-copy strong {
    max-width: 190px;
  }

  .brand-mark {
    display: none;
  }

  .status-strip {
    gap: 8px;
    padding: 0 8px;
    font-size: 8px;
  }

  .status-strip > div:last-child {
    display: none;
  }
}
</style>
