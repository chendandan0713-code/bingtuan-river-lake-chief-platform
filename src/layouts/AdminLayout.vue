<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, type Component } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import {
  ApplicationIcon,
  BookOpenIcon,
  ChartLineIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DataBaseIcon,
  DataDisplayIcon,
  EarthIcon,
  InstitutionIcon,
  LayersIcon,
  LoginIcon,
  MapIcon,
  MapInformationIcon,
  MenuFoldIcon,
  MenuUnfoldIcon,
  MenuIcon,
  MobileIcon,
  PreciseMonitorIcon,
  SystemLogIcon,
  SystemSettingIcon,
  UserIcon,
  UsergroupIcon,
} from 'tdesign-icons-vue-next'

interface AdminNavItem {
  key: string
  label: string
  path?: string
  icon?: Component
  children?: AdminNavItem[]
}

interface AdminNavGroup {
  key: string
  label: string
  icon: Component
  children: AdminNavItem[]
}

const route = useRoute()
const router = useRouter()
const sidebarCollapsed = ref(false)
const mobileMenuOpen = ref(false)
const expanded = ref<Record<string, boolean>>({
  system: true,
  basic: true,
  monitor: true,
  logs: false,
})

const navGroups: AdminNavGroup[] = [
  {
    key: 'basic',
    label: '基础信息',
    icon: LayersIcon,
    children: [
      { key: 'water-rivers', label: '河流管理', path: '/admin/base/rivers', icon: MapIcon },
      { key: 'water-lakes', label: '湖泊管理', path: '/admin/base/lakes', icon: EarthIcon },
      {
        key: 'river-sections',
        label: '河段管理',
        path: '/admin/base/river-sections',
        icon: MapIcon,
      },
      {
        key: 'lake-sections',
        label: '湖片管理',
        path: '/admin/base/lake-sections',
        icon: EarthIcon,
      },
      {
        key: 'reservoirs',
        label: '水库管理',
        path: '/admin/base/reservoirs',
        icon: DataBaseIcon,
      },
      {
        key: 'reviews',
        label: '数据审核',
        path: '/admin/base/reviews',
        icon: CheckCircleIcon,
      },
    ],
  },
  {
    key: 'monitor',
    label: '数据监控',
    icon: DataDisplayIcon,
    children: [
      {
        key: 'monitoring-data',
        label: '监控数据',
        path: '/admin/data-monitor/data',
        icon: ChartLineIcon,
      },
      {
        key: 'monitoring-stations',
        label: '站点数据',
        path: '/admin/data-monitor/stations',
        icon: PreciseMonitorIcon,
      },
    ],
  },
  {
    key: 'system',
    label: '系统管理',
    icon: SystemSettingIcon,
    children: [
      { key: 'users', label: '用户管理', path: '/admin/system/users', icon: UserIcon },
      { key: 'roles', label: '角色管理', path: '/admin/system/roles', icon: UsergroupIcon },
      {
        key: 'organizations',
        label: '机构管理',
        path: '/admin/system/organizations',
        icon: InstitutionIcon,
      },
      {
        key: 'dictionaries',
        label: '字典管理',
        path: '/admin/system/dictionaries',
        icon: BookOpenIcon,
      },
      {
        key: 'logs',
        label: '日志管理',
        icon: SystemLogIcon,
        children: [
          {
            key: 'login-logs',
            label: '登录日志',
            path: '/admin/system/login-logs',
            icon: LoginIcon,
          },
          {
            key: 'operation-logs',
            label: '操作日志',
            path: '/admin/system/operation-logs',
            icon: SystemLogIcon,
          },
        ],
      },
      { key: 'menus', label: '菜单管理', path: '/admin/system/menus', icon: MenuIcon },
    ],
  },
]

const todayLabel = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Shanghai',
}).format(new Date())

const pageTitle = computed(() =>
  typeof route.meta.title === 'string' ? route.meta.title : '管理后台',
)
const sectionTitle = computed(() =>
  typeof route.meta.section === 'string' ? route.meta.section : '系统管理',
)
const isSandMining = computed(() => route.name === 'admin-sand-mining')

const isItemActive = (item: AdminNavItem): boolean => {
  if (item.path) return route.path === item.path
  return item.children?.some(isItemActive) ?? false
}

const isGroupActive = (group: AdminNavGroup): boolean =>
  group.children.some(isItemActive)

const toggleExpanded = (key: string) => {
  if (sidebarCollapsed.value) sidebarCollapsed.value = false
  expanded.value[key] = !expanded.value[key]
}

const navigate = (path?: string) => {
  if (!path) return
  mobileMenuOpen.value = false
  router.push(path)
}

const toggleSidebar = () => {
  if (window.innerWidth <= 900) {
    sidebarCollapsed.value = false
    mobileMenuOpen.value = !mobileMenuOpen.value
    return
  }
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const returnToPlatform = () => {
  router.push('/overview')
}

const closeMobileMenu = () => {
  mobileMenuOpen.value = false
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') mobileMenuOpen.value = false
}

watch(
  () => route.path,
  () => {
    mobileMenuOpen.value = false
  },
)

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="admin-shell">
    <header class="admin-topbar">
      <div class="admin-brand">
        <button
          type="button"
          class="sidebar-trigger"
          aria-label="切换管理菜单"
          @click="toggleSidebar"
        >
          <MenuFoldIcon v-if="!sidebarCollapsed" />
          <MenuUnfoldIcon v-else />
        </button>

        <button class="brand-mark" type="button" aria-label="返回平台一张图" @click="returnToPlatform">
          <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M2 12c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4.5-2.2 5-2.1" />
            <path d="M2 17c2.5-2.5 5-2.5 7.5 0s5 2.5 7.5 0 4.5-2.2 5-2.1" />
            <circle cx="12" cy="6" r="2.4" />
          </svg>
        </button>

        <div class="brand-copy">
          <strong>兵团河湖长制管理后台</strong>
        </div>
        <span class="admin-badge">系统管理</span>
      </div>

      <div class="admin-top-actions">
        <div class="admin-breadcrumb" aria-label="当前位置">
          <span>管理后台</span>
          <ChevronRightIcon />
          <span>{{ sectionTitle }}</span>
          <ChevronRightIcon />
          <strong>{{ pageTitle }}</strong>
        </div>
        <span class="environment-badge"><i></i> 原型环境</span>
        <button type="button" class="platform-link" @click="returnToPlatform">
          <MapInformationIcon />
          返回一张图
        </button>
        <button
          type="button"
          class="prototype-mobile-link"
          title="原型阶段快速进入移动端"
          @click="router.push('/mobile/home')"
        >
          <MobileIcon />
          <span>移动端</span>
        </button>
        <div class="admin-account">
          <span>陈</span>
          <div>
            <strong>陈志远</strong>
            <small>系统管理员</small>
          </div>
        </div>
      </div>
    </header>

    <section class="admin-workspace">
      <button
        v-if="mobileMenuOpen"
        type="button"
        class="sidebar-backdrop"
        aria-label="关闭管理菜单"
        @click="closeMobileMenu"
      ></button>

      <aside
        class="admin-sidebar"
        :class="{ collapsed: sidebarCollapsed, 'mobile-open': mobileMenuOpen }"
        aria-label="管理后台导航"
      >
        <div class="sidebar-head">
          <span v-if="!sidebarCollapsed">
            <MenuIcon />
            管理菜单
          </span>
          <button type="button" aria-label="收起管理菜单" @click="sidebarCollapsed = true">
            <ChevronLeftIcon />
          </button>
        </div>

        <nav class="admin-nav">
          <template v-for="group in navGroups" :key="group.key">
            <div class="nav-group">
              <button
                type="button"
                class="nav-group-head"
                :class="{ active: isGroupActive(group) }"
                :title="sidebarCollapsed ? group.label : undefined"
                :aria-expanded="expanded[group.key]"
                @click="toggleExpanded(group.key)"
              >
                <component :is="group.icon" />
                <span v-if="!sidebarCollapsed">{{ group.label }}</span>
                <ChevronDownIcon
                  v-if="!sidebarCollapsed"
                  class="group-chevron"
                  :class="{ open: expanded[group.key] }"
                />
              </button>

              <div
                v-if="!sidebarCollapsed"
                v-show="expanded[group.key]"
                class="nav-children"
              >
                <template v-for="item in group.children" :key="item.key">
                  <button
                    v-if="item.path"
                    type="button"
                    class="nav-child"
                    :class="{ active: isItemActive(item) }"
                    @click="navigate(item.path)"
                  >
                    <span class="nav-dot"></span>
                    <component :is="item.icon" v-if="item.icon" />
                    <span>{{ item.label }}</span>
                  </button>

                  <div v-else class="nav-nested">
                    <button
                      type="button"
                      class="nav-child nav-nested-head"
                      :class="{ active: isItemActive(item) }"
                      :aria-expanded="expanded[item.key]"
                      @click="toggleExpanded(item.key)"
                    >
                      <span class="nav-dot"></span>
                      <component :is="item.icon" v-if="item.icon" />
                      <span>{{ item.label }}</span>
                      <ChevronDownIcon
                        class="nested-chevron"
                        :class="{ open: expanded[item.key] }"
                      />
                    </button>
                    <div v-show="expanded[item.key]" class="nav-tertiary">
                      <button
                        v-for="child in item.children"
                        :key="child.key"
                        type="button"
                        class="nav-tertiary-item"
                        :class="{ active: isItemActive(child) }"
                        @click="navigate(child.path)"
                      >
                        <span></span>
                        {{ child.label }}
                      </button>
                    </div>
                  </div>
                </template>
              </div>
            </div>

            <template v-if="group.key === 'basic'">
              <button
                type="button"
                class="nav-group-head standalone"
                :class="{ active: isSandMining }"
                :title="sidebarCollapsed ? '采砂管理' : undefined"
                @click="navigate('/admin/sand-mining')"
              >
                <ApplicationIcon />
                <span v-if="!sidebarCollapsed">采砂管理</span>
              </button>
            </template>
          </template>
        </nav>

        <div v-if="!sidebarCollapsed" class="sidebar-foot">
          <span>平台版本</span>
          <strong>V2026.12</strong>
          <small>数据维护端</small>
        </div>
      </aside>

      <main class="admin-stage">
        <RouterView />
      </main>
    </section>

    <footer class="admin-status-strip">
      <span>登录账号：陈志远 · 系统管理员</span>
      <span>{{ todayLabel }} · 管理端数据更新时间 16:40</span>
    </footer>
  </div>
</template>

<style scoped>
.admin-shell {
  display: grid;
  grid-template-rows: 60px minmax(0, 1fr) 30px;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: var(--water-canvas);
}

.admin-topbar {
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-width: 0;
  padding: 0 16px 0 10px;
  border-bottom: 1px solid rgba(0, 103, 125, 0.1);
  background:
    linear-gradient(108deg, rgba(250, 253, 254, 0.98) 0%, rgba(232, 246, 249, 0.97) 54%, rgba(247, 252, 253, 0.99) 100%),
    radial-gradient(circle at 1px 1px, #d9e4e9 1px, transparent 0);
  background-size: auto, 16px 16px;
  box-shadow: 0 3px 10px rgba(15, 70, 85, 0.045);
}

.admin-brand,
.admin-top-actions {
  display: flex;
  align-items: center;
  min-width: 0;
}

.admin-brand {
  gap: 9px;
}

.sidebar-trigger {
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
}

.sidebar-trigger:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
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

.admin-badge {
  margin-left: 5px;
  padding: 4px 9px;
  border: 1px solid #a8c8d0;
  border-radius: 4px;
  color: var(--water-primary);
  background: #eef7fa;
  font-size: 12px;
  font-weight: 650;
  white-space: nowrap;
}

.admin-top-actions {
  justify-content: flex-end;
  gap: 12px;
}

.admin-breadcrumb {
  display: flex;
  align-items: center;
  gap: 5px;
  max-width: 410px;
  color: #7a898f;
  font-size: 11px;
  white-space: nowrap;
}

.admin-breadcrumb svg {
  color: #a5b1b6;
  font-size: 11px;
}

.admin-breadcrumb strong {
  overflow: hidden;
  color: #33464e;
  font-weight: 600;
  text-overflow: ellipsis;
}

.environment-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #617178;
  font-size: 11px;
  white-space: nowrap;
}

.environment-badge i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--water-green);
  box-shadow: 0 0 0 3px rgba(42, 155, 101, 0.12);
}

.platform-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--water-line);
  border-radius: 4px;
  color: #40525a;
  background: rgba(255, 255, 255, 0.84);
  font-size: 11px;
  white-space: nowrap;
}

.platform-link:hover {
  border-color: var(--water-primary);
  color: var(--water-primary);
  background: #fff;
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
  background: #eef8fa;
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

.admin-account {
  display: flex;
  align-items: center;
  gap: 7px;
  padding-left: 2px;
}

.admin-account > span {
  display: grid;
  width: 31px;
  height: 31px;
  place-items: center;
  border-radius: 50%;
  color: #fff;
  background: var(--water-primary);
  font-size: 12px;
  font-weight: 700;
}

.admin-account div {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.admin-account strong {
  color: #253a42;
  font-size: 11px;
  white-space: nowrap;
}

.admin-account small {
  color: #7a898f;
  font-size: 9px;
  white-space: nowrap;
}

.admin-workspace {
  position: relative;
  display: flex;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
}

.admin-sidebar {
  z-index: 25;
  display: flex;
  flex: 0 0 238px;
  width: 238px;
  min-height: 0;
  flex-direction: column;
  border-right: 1px solid #d9e7eb;
  background: #fff;
  box-shadow: 5px 0 16px rgba(34, 57, 65, 0.04);
  transition: flex-basis 180ms ease, width 180ms ease, transform 180ms ease;
}

.admin-sidebar.collapsed {
  flex-basis: 64px;
  width: 64px;
}

.sidebar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 50px;
  padding: 0 10px 0 15px;
  border-bottom: 1px solid #edf3f5;
  color: #6c7c83;
  font-size: 12px;
}

.sidebar-head > span {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.sidebar-head > span svg {
  color: var(--water-primary);
  font-size: 15px;
}

.sidebar-head button {
  display: grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border: 0;
  border-radius: 4px;
  color: #7a898f;
  background: transparent;
  font-size: 15px;
}

.sidebar-head button:hover {
  color: var(--water-primary);
  background: var(--water-primary-soft);
}

.collapsed .sidebar-head {
  justify-content: center;
  padding: 0;
}

.collapsed .sidebar-head button {
  transform: rotate(180deg);
}

.admin-nav {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 10px 8px;
}

.nav-group {
  margin-bottom: 5px;
}

.nav-group-head {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  height: 42px;
  padding: 0 10px;
  border: 0;
  border-radius: 4px;
  color: #3a4e56;
  background: transparent;
  font-size: 13px;
  text-align: left;
}

.nav-group-head > svg:first-child {
  flex: 0 0 18px;
  color: #60747c;
  font-size: 18px;
}

.nav-group-head:hover,
.nav-group-head.active {
  color: var(--water-primary);
  background: linear-gradient(90deg, rgba(0, 118, 142, 0.11), rgba(0, 118, 142, 0.025));
}

.nav-group-head.active > svg:first-child {
  color: var(--water-primary);
}

.nav-group-head.standalone {
  margin-top: 3px;
}

.collapsed .nav-group-head {
  justify-content: center;
  padding: 0;
}

.group-chevron {
  margin-left: auto;
  color: #7f8d93;
  font-size: 12px;
  transition: transform 160ms ease;
}

.group-chevron.open {
  transform: rotate(180deg);
}

.nav-children {
  padding: 3px 0 5px 9px;
}

.nav-child {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 35px;
  padding: 0 9px;
  border: 0;
  border-radius: 4px;
  color: #5a6b72;
  background: transparent;
  font-size: 12px;
  text-align: left;
}

.nav-child:hover {
  color: var(--water-primary);
  background: #f0f8fb;
}

.nav-child.active {
  color: var(--water-primary);
  background: #eef8fb;
  box-shadow: inset 3px 0 0 var(--water-primary);
  font-weight: 650;
}

.nav-child > svg {
  flex: 0 0 15px;
  font-size: 15px;
}

.nav-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: #b3c1c6;
}

.nav-child.active .nav-dot {
  background: var(--water-primary);
  box-shadow: 0 0 0 3px rgba(0, 103, 125, 0.1);
}

.nested-chevron {
  margin-left: auto;
  color: #809097;
  font-size: 11px;
  transition: transform 160ms ease;
}

.nested-chevron.open {
  transform: rotate(180deg);
}

.nav-tertiary {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 2px 0 3px 41px;
}

.nav-tertiary-item {
  display: flex;
  align-items: center;
  gap: 7px;
  height: 31px;
  padding: 0 8px;
  border: 0;
  border-radius: 4px;
  color: #68787f;
  background: transparent;
  font-size: 11px;
  text-align: left;
}

.nav-tertiary-item span {
  width: 11px;
  height: 1px;
  background: #c6d2d6;
}

.nav-tertiary-item:hover {
  color: var(--water-primary);
  background: #f3f9fb;
}

.nav-tertiary-item.active {
  color: var(--water-primary);
  background: #edf7fa;
  font-weight: 650;
}

.nav-tertiary-item.active span {
  background: var(--water-primary);
}

.nav-divider {
  height: 1px;
  margin: 9px 9px;
  background: #e4edef;
}

.sidebar-foot {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 2px;
  margin: 0 11px 11px;
  padding: 10px 11px;
  border: 1px solid #dce9ed;
  border-radius: 4px;
  background: #f7fbfc;
}

.sidebar-foot span,
.sidebar-foot small {
  color: #819096;
  font-size: 9px;
}

.sidebar-foot strong {
  color: var(--water-primary);
  font-family: "Cascadia Mono", "Consolas", monospace;
  font-size: 10px;
}

.sidebar-foot small {
  grid-column: 1 / -1;
}

.admin-stage {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  background:
    linear-gradient(90deg, rgba(0, 103, 125, 0.028) 1px, transparent 1px),
    linear-gradient(rgba(0, 103, 125, 0.028) 1px, transparent 1px),
    var(--water-canvas);
  background-size: 22px 22px;
}

.admin-status-strip {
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

.sidebar-backdrop {
  display: none;
}

@media (max-width: 1220px) {
  .admin-breadcrumb,
  .environment-badge {
    display: none;
  }
}

@media (max-width: 900px) {
  .admin-shell {
    grid-template-rows: 56px minmax(0, 1fr) 28px;
  }

  .admin-badge,
  .admin-account div {
    display: none;
  }

  .brand-copy strong {
    max-width: 430px;
    font-size: 14px;
  }

  .admin-sidebar,
  .admin-sidebar.collapsed {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 238px;
    flex-basis: 238px;
    transform: translateX(-102%);
    box-shadow: 12px 0 30px rgba(17, 37, 43, 0.15);
  }

  .admin-sidebar.mobile-open {
    transform: translateX(0);
  }

  .admin-sidebar.collapsed .sidebar-head {
    justify-content: space-between;
    padding: 0 10px 0 15px;
  }

  .admin-sidebar.collapsed .sidebar-head button {
    transform: none;
  }

  .sidebar-head button {
    display: none;
  }

  .admin-sidebar.collapsed .nav-group-head {
    justify-content: flex-start;
    padding: 0 10px;
  }

  .sidebar-backdrop {
    position: absolute;
    inset: 0;
    z-index: 20;
    display: block;
    border: 0;
    background: rgba(15, 32, 38, 0.22);
  }
}

@media (max-width: 620px) {
  .admin-topbar {
    padding-right: 9px;
  }

  .brand-mark,
  .platform-link {
    display: none;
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
    max-width: 205px;
    font-size: 12px;
  }

  .admin-account > span {
    width: 30px;
    height: 30px;
  }

  .admin-status-strip {
    padding: 0 8px;
    font-size: 8px;
  }

  .admin-status-strip span:last-child {
    display: none;
  }
}
</style>
