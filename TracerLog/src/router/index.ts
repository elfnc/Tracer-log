import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/pages/DashboardPage.vue'),
    },
    {
      path: '/workspace',
      name: 'workspace',
      component: () => import('@/pages/WorkspacePage.vue'),
    },
    {
      path: '/kanban',
      redirect: '/workspace',
    },
    {
      path: '/report',
      redirect: '/workspace',
    },
    {
      path: '/history',
      name: 'history',
      component: () => import('@/pages/HistoryPage.vue'),
    },
    {
      path: '/work/:id',
      name: 'work-detail',
      component: () => import('@/pages/WorkDetailPage.vue'),
    },
    {
      path: '/admin-report',
      name: 'admin-report',
      component: () => import('@/modules/admin-report/pages/AdminReportPage.vue'),
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/pages/SettingsPage.vue'),
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/NotFoundPage.vue'),
    },
  ],
})

export default router
