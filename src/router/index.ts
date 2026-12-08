import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import AppLayout from '@/layouts/AppLayout.vue'
import ChiefDirectoryView from '@/views/ChiefDirectoryView.vue'
import DirectoryView from '@/views/DirectoryView.vue'
import OverviewView from '@/views/OverviewView.vue'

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
