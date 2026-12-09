import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'
import AdminManagementView from '@/views/admin/AdminManagementView.vue'
import AdminPlaceholderView from '@/views/admin/AdminPlaceholderView.vue'
import ChiefDirectoryView from '@/views/ChiefDirectoryView.vue'
import DirectoryView from '@/views/DirectoryView.vue'
import OverviewView from '@/views/OverviewView.vue'
import PatrolTaskView from '@/views/PatrolTaskView.vue'
import RiverProjectView from '@/views/RiverProjectView.vue'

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
          path: 'patrol/tasks',
          name: 'patrol-task',
          component: PatrolTaskView,
          meta: { title: '巡河（湖）任务', section: '巡河巡湖' },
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
          meta: { title: '河流管理', section: '基础信息', module: 'rivers' },
        },
        {
          path: 'base/lakes',
          name: 'admin-lakes',
          component: AdminManagementView,
          meta: { title: '湖泊管理', section: '基础信息', module: 'lakes' },
        },
        {
          path: 'base/reservoirs',
          name: 'admin-reservoirs',
          component: AdminManagementView,
          meta: { title: '水库管理', section: '基础信息', module: 'reservoirs' },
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
      path: '/:pathMatch(.*)*',
      redirect: '/overview',
    },
  ],
})

router.afterEach((to) => {
  const pageTitle = typeof to.meta.title === 'string' ? to.meta.title : '综合管理'
  document.title = `${pageTitle} - 新疆生产建设兵团河湖长制综合管理信息平台`
})

export default router
