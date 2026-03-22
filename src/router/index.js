import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/builds'
  },
  {
    path: '/builds',
    name: 'Builds',
    component: () => import('../views/BuildsView.vue'),
    meta: { title: 'Builds' }
  },
  {
    path: '/import',
    name: 'Import',
    component: () => import('../views/ImportView.vue'),
    meta: { title: 'Create Flow' }
  },
  {
    path: '/deploy-image',
    name: 'DeployImage',
    component: () => import('../views/ImageDeployView.vue'),
    meta: { title: 'Deploy Container Image' }
  },
  {
    path: '/builds/:id',
    name: 'BuildDetail',
    component: () => import('../views/BuildDetailView.vue'),
    meta: { title: 'Build Details' }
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

// Detect if running inside shell (embedded mode)
// When embedded, shell mounts at /flows, so we need base path
const isEmbedded = window.self !== window.top || window.__PLATE_SHELL__ === true
const base = isEmbedded ? '/flows' : '/'

console.log('[Flows Router] Configuration:', { isEmbedded, base })

const router = createRouter({
  history: createWebHistory(base),
  routes
})

// Debug routing
router.beforeEach((to, from) => {
  console.log('[Flows Router] Navigating:', { from: from.fullPath, to: to.fullPath, base })
  return true
})

// Update document title on route change
router.afterEach((to) => {
  console.log('[Flows Router] Route changed to:', to.fullPath)
  document.title = to.meta.title 
    ? `${to.meta.title} - Flows` 
    : 'Flows Management'
  
  // When embedded in shell, notify parent of route changes so browser URL updates
  if (isEmbedded && window.parent !== window) {
    const fullPath = base + to.fullPath
    console.log('[Flows Router] Notifying parent of route change:', fullPath)
    window.parent.postMessage({
      type: 'plate:mfe:route-change',
      mfe: 'flows',
      path: fullPath
    }, '*')
  }
})

export default router
