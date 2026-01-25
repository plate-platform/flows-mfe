<script setup>
const integrations = [
  {
    name: 'GitHub Actions',
    description: 'Automate workflows with GitHub',
    icon: 'github',
    color: 'from-gray-600 to-gray-800'
  },
  {
    name: 'GitLab CI',
    description: 'Continuous integration with GitLab',
    icon: 'gitlab',
    color: 'from-orange-500 to-red-500'
  },
  {
    name: 'Bitbucket Pipelines',
    description: 'Build and deploy from Bitbucket',
    icon: 'bitbucket',
    color: 'from-blue-500 to-blue-600'
  },
  {
    name: 'Jenkins',
    description: 'Enterprise automation server',
    icon: 'jenkins',
    color: 'from-red-500 to-red-700'
  },
  {
    name: 'ArgoCD',
    description: 'GitOps continuous delivery',
    icon: 'argocd',
    color: 'from-orange-400 to-pink-500'
  },
  {
    name: 'Tekton',
    description: 'Cloud-native CI/CD pipelines',
    icon: 'tekton',
    color: 'from-blue-400 to-purple-500'
  },
  {
    name: 'CircleCI',
    description: 'Continuous integration platform',
    icon: 'circleci',
    color: 'from-green-500 to-teal-500'
  },
  {
    name: 'Azure DevOps',
    description: 'Microsoft DevOps services',
    icon: 'azure',
    color: 'from-blue-400 to-blue-600'
  }
]
</script>

<template>
  <div class="min-h-[60vh] flex flex-col items-center justify-center px-4">
    <!-- Coming Soon Badge -->
    <div class="mb-8">
      <span class="inline-flex items-center px-4 py-1.5 rounded-full text-sm font-medium bg-gradient-to-r from-cyan-500/10 to-blue-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800">
        <svg class="w-4 h-4 mr-2 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd" />
        </svg>
        Coming Soon
      </span>
    </div>

    <!-- Hero Content -->
    <div class="text-center max-w-2xl mx-auto mb-12">
      <h1 class="text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white tracking-tight mb-4">
        <span class="bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">Flows</span>
        <br class="sm:hidden" />
        CI/CD Pipelines
      </h1>
      <p class="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
        Unified pipeline management across all your favorite CI/CD tools. 
        Define once, deploy everywhere with powerful workflow orchestration.
      </p>
    </div>

    <!-- Feature Highlights -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto mb-12">
      <div class="text-center p-4">
        <div class="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h3 class="font-semibold text-slate-900 dark:text-white mb-1">Unified Interface</h3>
        <p class="text-sm text-slate-500 dark:text-slate-400">Manage all pipelines from one dashboard</p>
      </div>
      
      <div class="text-center p-4">
        <div class="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </div>
        <h3 class="font-semibold text-slate-900 dark:text-white mb-1">GitOps Ready</h3>
        <p class="text-sm text-slate-500 dark:text-slate-400">Declarative pipeline definitions</p>
      </div>
      
      <div class="text-center p-4">
        <div class="w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg">
          <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 class="font-semibold text-slate-900 dark:text-white mb-1">Smart Triggers</h3>
        <p class="text-sm text-slate-500 dark:text-slate-400">Event-driven automation</p>
      </div>
    </div>

    <!-- Available Integrations -->
    <div class="w-full max-w-4xl mx-auto">
      <h2 class="text-center text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-6">
        Available Integrations
      </h2>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div
          v-for="integration in integrations"
          :key="integration.name"
          class="group relative rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-200"
        >
          <div class="flex items-center gap-3">
            <div :class="['w-10 h-10 rounded-lg bg-gradient-to-br flex items-center justify-center shadow-sm', integration.color]">
              <!-- GitHub -->
              <svg v-if="integration.icon === 'github'" class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              <!-- GitLab -->
              <svg v-else-if="integration.icon === 'gitlab'" class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 0 1 4.82 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.49h8.1l2.44-7.51A.42.42 0 0 1 18.6 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.51L23 13.45a.84.84 0 0 1-.35.94z"/>
              </svg>
              <!-- Bitbucket -->
              <svg v-else-if="integration.icon === 'bitbucket'" class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M.778 1.213a.768.768 0 0 0-.768.892l3.263 19.811c.084.5.515.868 1.021.873H19.95a.772.772 0 0 0 .77-.646l3.27-20.03a.768.768 0 0 0-.768-.892zM14.52 15.53H9.522L8.17 8.466h7.561z"/>
              </svg>
              <!-- Jenkins -->
              <svg v-else-if="integration.icon === 'jenkins'" class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
              <!-- Default icon for others -->
              <svg v-else class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </div>
            <div class="min-w-0">
              <h3 class="font-medium text-slate-900 dark:text-white text-sm truncate">{{ integration.name }}</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 truncate">{{ integration.description }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- CTA -->
    <div class="mt-12 text-center">
      <p class="text-slate-500 dark:text-slate-400 mb-4">
        Want to be notified when Flows is ready?
      </p>
      <button class="btn btn-primary">
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        Notify Me
      </button>
    </div>
  </div>
</template>
