<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-950">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div v-if="loading" class="text-center py-12 text-slate-500">Loading...</div>
      <div v-else-if="build">
        <!-- Header -->
        <div class="mb-8">
          <RouterLink to="/builds" class="text-sm text-blue-600 hover:underline mb-2 inline-block">
            ← Back to Builds
          </RouterLink>
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-slate-900 dark:text-white mb-2">{{ build.name }}</h1>
              <p class="text-slate-600 dark:text-slate-400">{{ build.repository?.full_name }}</p>
            </div>
            <span :class="getStatusClass(build.status)" class="px-4 py-2 text-sm font-medium rounded-lg">
              {{ build.status }}
            </span>
          </div>
        </div>

        <!-- Build Info -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div class="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6">
            <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">Configuration</h2>
            <dl class="space-y-3">
              <div>
                <dt class="text-sm text-slate-600 dark:text-slate-400">Image Tag</dt>
                <dd class="text-sm font-mono text-slate-900 dark:text-white mt-1">{{ build.image_tag }}</dd>
              </div>
              <div>
                <dt class="text-sm text-slate-600 dark:text-slate-400">Branch</dt>
                <dd class="text-sm text-slate-900 dark:text-white mt-1">{{ build.branch }}</dd>
              </div>
              <div v-if="build.sub_path">
                <dt class="text-sm text-slate-600 dark:text-slate-400">Sub Path</dt>
                <dd class="text-sm text-slate-900 dark:text-white mt-1">{{ build.sub_path }}</dd>
              </div>
              <div>
                <dt class="text-sm text-slate-600 dark:text-slate-400">Builder</dt>
                <dd class="text-sm text-slate-900 dark:text-white mt-1">{{ build.builder_name }}</dd>
              </div>
            </dl>
          </div>

          <div class="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6">
            <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">Build Status</h2>
            <dl class="space-y-3">
              <div>
                <dt class="text-sm text-slate-600 dark:text-slate-400">Status</dt>
                <dd class="text-sm text-slate-900 dark:text-white mt-1">{{ build.status }}</dd>
              </div>
              <div v-if="build.last_build_time">
                <dt class="text-sm text-slate-600 dark:text-slate-400">Last Build</dt>
                <dd class="text-sm text-slate-900 dark:text-white mt-1">{{ formatDateTime(build.last_build_time) }}</dd>
              </div>
              <div v-if="build.last_image">
                <dt class="text-sm text-slate-600 dark:text-slate-400">Last Image</dt>
                <dd class="text-sm font-mono text-slate-900 dark:text-white mt-1 break-all">{{ build.last_image }}</dd>
              </div>
              <div v-if="build.error_message">
                <dt class="text-sm text-slate-600 dark:text-slate-400">Error</dt>
                <dd class="text-sm text-red-600 mt-1">{{ build.error_message }}</dd>
              </div>
            </dl>
          </div>
        </div>

        <!-- Actions -->
        <div class="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6">
          <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">Actions</h2>
          <div class="flex space-x-4">
            <button @click="triggerBuild" :disabled="build.status === 'building'"
                    class="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-lg font-medium transition">
              {{ build.status === 'building' ? 'Building...' : 'Trigger Rebuild' }}
            </button>
            <button @click="refreshStatus"
                    class="px-6 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-900 dark:text-white rounded-lg font-medium transition">
              Refresh Status
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import flowsApi from '../services/flowsApi'

const route = useRoute()
const build = ref(null)
const loading = ref(false)

onMounted(async () => {
  await loadBuild()
  // Auto-refresh every 15 seconds
  setInterval(loadBuild, 15000)
})

async function loadBuild() {
  try {
    loading.value = true
    build.value = await flowsApi.getBuild(route.params.id)
  } catch (err) {
    console.error('Failed to load build:', err)
  } finally {
    loading.value = false
  }
}

async function triggerBuild() {
  try {
    await flowsApi.triggerBuild(build.value.id)
    await loadBuild()
  } catch (err) {
    console.error('Failed to trigger build:', err)
  }
}

async function refreshStatus() {
  await loadBuild()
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

function formatDateTime(timestamp) {
  return new Date(timestamp).toLocaleString()
}
</script>
