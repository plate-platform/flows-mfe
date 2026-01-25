import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('../views/DashboardView.vue'),
    meta: { title: 'Dashboard' }
  },
  {
    path: '/pipelines',
    name: 'Pipelines',
    component: () => import('../views/PipelinesView.vue'),
    meta: { title: 'Pipelines' }
  },
  {
    path: '/pipelines/:id',
    name: 'PipelineDetail',
    component: () => import('../views/PipelineDetailView.vue'),
    meta: { title: 'Pipeline Details' }
  },
  {
    path: '/runs',
    name: 'Runs',
    component: () => import('../views/RunsView.vue'),
    meta: { title: 'Workflow Runs' }
  },
  {
    path: '/runs/:id',
    name: 'RunDetail',
    component: () => import('../views/RunDetailView.vue'),
    meta: { title: 'Run Details' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
