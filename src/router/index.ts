import { nextTick } from 'vue'
import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'
import MobileAppLayout from '@/layouts/MobileAppLayout.vue'
import AdminManagementView from '@/views/admin/AdminManagementView.vue'
import AdminPlaceholderView from '@/views/admin/AdminPlaceholderView.vue'
import MonitoringDataView from '@/views/admin/MonitoringDataView.vue'
import MonitoringStationView from '@/views/admin/MonitoringStationView.vue'
import ChiefDirectoryView from '@/views/ChiefDirectoryView.vue'
import DirectoryView from '@/views/DirectoryView.vue'
import OverviewView from '@/views/OverviewView.vue'
import PatrolOperationsView from '@/views/PatrolOperationsView.vue'
import PatrolReportView from '@/views/PatrolReportView.vue'
import PatrolTaskView from '@/views/PatrolTaskView.vue'
import RiverProjectView from '@/views/RiverProjectView.vue'
import RiverDetailView from '@/views/RiverDetailView.vue'
import MobileDirectoryView from '@/views/mobile/MobileDirectoryView.vue'
import MobileHomeView from '@/views/mobile/MobileHomeView.vue'
import MobileLoginView from '@/views/mobile/MobileLoginView.vue'
import MobileMessagesView from '@/views/mobile/MobileMessagesView.vue'
import MobilePatrolStatsView from '@/views/mobile/MobilePatrolStatsView.vue'
import MobilePatrolView from '@/views/mobile/MobilePatrolView.vue'
import MobileProfileView from '@/views/mobile/MobileProfileView.vue'
import { hasMobileSession } from '@/utils/mobileSession'

const router = createRouter({
  history: import.meta.env.PROD
    ? createWebHashHistory(import.meta.env.BASE_URL)
    : createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: AppLayout,
      children: [
        {
          path: '',
          redirect: '/overview',
        },
        {
          path: 'overview',
          name: 'overview',
          component: OverviewView,
          meta: { title: '一张图', section: '一张图' },
        },
        {
          path: 'overview/rivers/:riverId',
          name: 'river-detail',
          component: RiverDetailView,
          meta: { title: '河流详情', section: '一张图' },
        },
        {
          path: 'base/river-lake',
          name: 'river-lake-directory',
          component: DirectoryView,
          meta: { title: '河湖库名录', section: '基础信息' },
        },
        {
          path: 'base/chiefs',
          name: 'chief-directory',
          component: ChiefDirectoryView,
          meta: { title: '河湖长名录', section: '基础信息' },
        },
        {
          path: 'projects/river-crossing',
          name: 'river-project',
          component: RiverProjectView,
          meta: { title: '涉河项目', section: '涉河项目' },
        },
        {
          path: 'patrol/stats',
          name: 'patrol-stats',
          component: PatrolOperationsView,
          meta: { title: '巡河（湖）统计', section: '巡河巡湖', patrolModule: 'stats' },
        },
        {
          path: 'patrol/completion',
          name: 'patrol-completion',
          component: PatrolOperationsView,
          meta: { title: '巡河（湖）情况', section: '巡河巡湖', patrolModule: 'completion' },
        },
        {
          path: 'patrol/plans',
          name: 'patrol-plan',
          component: PatrolOperationsView,
          meta: { title: '巡河（湖）计划', section: '巡河巡湖', patrolModule: 'plans' },
        },
        {
          path: 'patrol/tasks',
          name: 'patrol-task',
          component: PatrolTaskView,
          meta: { title: '巡河（湖）工单', section: '巡河巡湖' },
        },
        {
          path: 'patrol/issues',
          name: 'patrol-issue',
          component: PatrolOperationsView,
          meta: { title: '巡河（湖）问题', section: '巡河巡湖', patrolModule: 'issues' },
        },
        {
          path: 'patrol/reports',
          name: 'patrol-report',
          component: PatrolReportView,
          meta: { title: '巡河（湖）报表', section: '巡河巡湖' },
        },
      ],
    },
    {
      path: '/admin',
      component: AdminLayout,
      redirect: '/admin/system/users',
      children: [
        {
          path: 'system/users',
          name: 'admin-users',
          component: AdminManagementView,
          meta: { title: '用户管理', section: '系统管理', module: 'users' },
        },
        {
          path: 'system/roles',
          name: 'admin-roles',
          component: AdminManagementView,
          meta: { title: '角色管理', section: '系统管理', module: 'roles' },
        },
        {
          path: 'system/organizations',
          name: 'admin-organizations',
          component: AdminManagementView,
          meta: { title: '机构管理', section: '系统管理', module: 'organizations' },
        },
        {
          path: 'system/dictionaries',
          name: 'admin-dictionaries',
          component: AdminManagementView,
          meta: { title: '字典管理', section: '系统管理', module: 'dictionaries' },
        },
        {
          path: 'system/login-logs',
          name: 'admin-login-logs',
          component: AdminManagementView,
          meta: { title: '登录日志', section: '系统管理 / 日志管理', module: 'login-logs' },
        },
        {
          path: 'system/operation-logs',
          name: 'admin-operation-logs',
          component: AdminManagementView,
          meta: { title: '操作日志', section: '系统管理 / 日志管理', module: 'operation-logs' },
        },
        {
          path: 'system/menus',
          name: 'admin-menus',
          component: AdminManagementView,
          meta: { title: '菜单管理', section: '系统管理', module: 'menus' },
        },
        {
          path: 'base/rivers',
          name: 'admin-rivers',
          component: AdminManagementView,
          meta: { title: '河流管理', section: '基础信息', module: 'water-rivers' },
        },
        {
          path: 'base/lakes',
          name: 'admin-lakes',
          component: AdminManagementView,
          meta: { title: '湖泊管理', section: '基础信息', module: 'water-lakes' },
        },
        {
          path: 'base/river-sections',
          name: 'admin-river-sections',
          component: AdminManagementView,
          meta: { title: '河段管理', section: '基础信息', module: 'rivers' },
        },
        {
          path: 'base/lake-sections',
          name: 'admin-lake-sections',
          component: AdminManagementView,
          meta: { title: '湖片管理', section: '基础信息', module: 'lakes' },
        },
        {
          path: 'base/reservoirs',
          name: 'admin-reservoirs',
          component: AdminManagementView,
          meta: { title: '水库管理', section: '基础信息', module: 'reservoirs' },
        },
        {
          path: 'base/reviews',
          name: 'admin-reviews',
          component: AdminManagementView,
          meta: { title: '数据审核', section: '基础信息', module: 'reviews' },
        },
        {
          path: 'data-monitor/data',
          name: 'admin-monitoring-data',
          component: MonitoringDataView,
          meta: { title: '监控数据', section: '数据监控', module: 'monitoring-data' },
        },
        {
          path: 'data-monitor/stations',
          name: 'admin-monitoring-stations',
          component: MonitoringStationView,
          meta: { title: '站点数据', section: '数据监控', module: 'monitoring-stations' },
        },
        {
          path: 'sand-mining',
          name: 'admin-sand-mining',
          component: AdminPlaceholderView,
          meta: { title: '采砂管理', section: '采砂管理', module: 'sand-mining' },
        },
      ],
    },
    {
      path: '/mobile',
      component: MobileAppLayout,
      redirect: '/mobile/home',
      children: [
        {
          path: 'login',
          name: 'mobile-login',
          component: MobileLoginView,
          meta: { title: '账号登录', hideTabbar: true },
        },
        {
          path: 'home',
          name: 'mobile-home',
          component: MobileHomeView,
          meta: { title: '首页', mobileTab: 'home' },
        },
        {
          path: 'messages',
          name: 'mobile-messages',
          component: MobileMessagesView,
          meta: { title: '消息', mobileTab: 'messages' },
        },
        {
          path: 'profile',
          name: 'mobile-profile',
          component: MobileProfileView,
          meta: { title: '我的', mobileTab: 'profile' },
        },
        {
          path: 'directory',
          name: 'mobile-directory',
          component: MobileDirectoryView,
          meta: { title: '河湖库名录', mobileTab: 'home', hideTabbar: true },
        },
        {
          path: 'patrol',
          name: 'mobile-patrol',
          component: MobilePatrolView,
          meta: { title: '河湖巡河', mobileTab: 'home', hideTabbar: true },
        },
        {
          path: 'self-patrol',
          name: 'mobile-self-patrol',
          component: MobilePatrolView,
          meta: { title: '自主巡河', mobileTab: 'home', hideTabbar: true },
        },
        {
          path: 'issues',
          name: 'mobile-issues',
          component: MobilePatrolView,
          meta: { title: '问题记录', mobileTab: 'home', hideTabbar: true },
        },
        {
          path: 'patrol-stats',
          name: 'mobile-patrol-stats',
          component: MobilePatrolStatsView,
          meta: { title: '巡河统计', mobileTab: 'home', hideTabbar: true },
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/overview',
    },
  ],
})

router.afterEach(async (to) => {
  const pageTitle = typeof to.meta.title === 'string' ? to.meta.title : '综合管理'
  document.title = to.path.startsWith('/mobile')
    ? `${pageTitle} - 兵团河湖长制移动端`
    : `${pageTitle} - 新疆生产建设兵团河湖长制综合管理信息平台`

  if (to.path.startsWith('/mobile')) {
    await nextTick()
    document
      .querySelectorAll<HTMLElement>('.mobile-page-scroll')
      .forEach((element) => {
        element.scrollTop = 0
      })
  }
})

router.beforeEach((to) => {
  if (!to.path.startsWith('/mobile')) return true

  const authenticated = hasMobileSession()
  if (to.path === '/mobile/login') {
    return authenticated ? '/mobile/home' : true
  }

  if (!authenticated) {
    return {
      path: '/mobile/login',
      query: { redirect: to.fullPath },
    }
  }

  return true
})

export default router
