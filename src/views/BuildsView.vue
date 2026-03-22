<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-950">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="flex items-center justify-between mb-8">
        <div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-white mb-2">Builds</h1>
          <p class="text-slate-600 dark:text-slate-400">Monitor container image builds</p>
        </div>
        <RouterLink to="/import"
                    class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition">
          + Create Flow
        </RouterLink>
      </div>

      <!-- Stats -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div class="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <div class="text-sm text-slate-600 dark:text-slate-400">Total Builds</div>
          <div class="text-3xl font-bold text-slate-900 dark:text-white mt-1">{{ builds.length }}</div>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <div class="text-sm text-slate-600 dark:text-slate-400">Building</div>
          <div class="text-3xl font-bold text-blue-600 mt-1">{{ buildsByStatus('building') }}</div>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <div class="text-sm text-slate-600 dark:text-slate-400">Succeeded</div>
          <div class="text-3xl font-bold text-green-600 mt-1">{{ buildsByStatus('succeeded') }}</div>
        </div>
        <div class="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <div class="text-sm text-slate-600 dark:text-slate-400">Failed</div>
          <div class="text-3xl font-bold text-red-600 mt-1">{{ buildsByStatus('failed') }}</div>
        </div>
      </div>

      <!-- Builds List -->
      <div class="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800">
        <div v-if="loading" class="text-center py-12 text-slate-500">Loading builds...</div>
        <div v-else-if="builds.length === 0" class="text-center py-12">
          <svg class="w-16 h-16 text-slate-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p class="text-slate-600 dark:text-slate-400 mb-4">No builds yet</p>
          <RouterLink to="/import" class="text-blue-600 hover:underline">Import your first project</RouterLink>
        </div>
        <div v-else class="divide-y divide-slate-200 dark:divide-slate-800">
          <div v-for="build in builds" :key="build.id"
               class="p-6 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
               @click="viewBuild(build.id)">
            <div class="flex items-center justify-between">
              <div class="flex-1">
                <div class="flex items-center space-x-3">
                  <h3 class="text-lg font-semibold text-slate-900 dark:text-white">{{ build.name }}</h3>
                  <span :class="getStatusClass(build.status)" class="px-2 py-1 text-xs font-medium rounded">
                    {{ build.status }}
                  </span>
                </div>
                <div class="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {{ build.repository?.full_name || 'Unknown repository' }}
                </div>
                <div class="mt-2 flex items-center space-x-4 text-sm text-slate-500">
                  <span class="flex items-center">
                    <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    {{ build.image_tag }}
                  </span>
                  <span>{{ build.branch }}</span>
                  <span v-if="build.last_build_time">
                    Built {{ formatRelativeTime(build.last_build_time) }}
                  </span>
                </div>
              </div>
              <div class="flex items-center space-x-2">
                <button @click.stop="refreshBuild(build.id)"
                        class="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                        title="Refresh status">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
                <button @click.stop="triggerBuild(build.id)"
                        :disabled="build.status === 'building'"
                        class="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-lg text-sm font-medium transition">
                  Rebuild
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import flowsApi from '../services/flowsApi'

const router = useRouter()
const builds = ref([])
const loading = ref(false)

onMounted(async () => {
  await loadBuilds()
  // Auto-refresh every 30 seconds
  setInterval(loadBuilds, 30000)
})

async function loadBuilds() {
  try {
    loading.value = true
    builds.value = await flowsApi.listBuilds()
  } catch (err) {
    console.error('Failed to load builds:', err)
  } finally {
    loading.value = false
  }
}

function buildsByStatus(status) {
  return builds.value.filter(b => b.status === status).length
}

function getStatusClass(status) {
  const classes = {
    'pending': 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
    'building': 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
    'succeeded': 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
    'failed': 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
  }
  return classes[status] || classes.pending
}

async function refreshBuild(id) {
  try {
    const updated = await flowsApi.getBuild(id)
    const index = builds.value.findIndex(b => b.id === id)
    if (index !== -1) {
      builds.value[index] = updated
    }
  } catch (err) {
    console.error('Failed to refresh build:', err)
  }
}

async function triggerBuild(id) {
  try {
    await flowsApi.triggerBuild(id)
    await refreshBuild(id)
  } catch (err) {
    console.error('Failed to trigger build:', err)
  }
}

function viewBuild(id) {
  router.push({ name: 'BuildDetail', params: { id } })
}

function formatRelativeTime(timestamp) {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  return `${diffDays}d ago`
}
</script>
