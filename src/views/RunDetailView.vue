<template>
  <div class="space-y-8">
    <!-- Loading State -->
    <div v-if="loading" class="py-20">
      <LoadingSpinner text="Loading run details..." />
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="py-20 text-center">
      <div class="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
        <ExclamationCircleIcon class="w-8 h-8 text-red-600" />
      </div>
      <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-2">Run Not Found</h2>
      <p class="text-sm text-slate-500 dark:text-slate-400 mb-4">{{ error }}</p>
      <Button variant="secondary" @click="$router.push('/runs')">
        Back to Runs
      </Button>
    </div>

    <!-- Run Content -->
    <template v-else-if="run">
      <!-- Page Header -->
      <div class="flex items-start justify-between">
        <div class="flex items-center gap-4">
          <button
            @click="$router.push('/runs')"
            class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeftIcon class="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </button>
          <div :class="[
            'h-14 w-14 rounded-xl flex items-center justify-center shadow-lg',
            getRunStatusGradient(run.status)
          ]">
            <component :is="getRunStatusIcon(run.status)" class="h-7 w-7 text-white" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h1 class="text-2xl font-bold text-slate-900 dark:text-white">
                Run #{{ run.id?.slice(-8) || 'unknown' }}
              </h1>
              <StatusBadge :status="run.status" />
            </div>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Workflow: {{ run.workflow_id || 'Unknown' }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <Button
            v-if="run.status === 'running'"
            variant="danger"
            size="md"
            @click="cancelRun"
          >
            <template #icon>
              <StopIcon class="h-4 w-4" />
            </template>
            Cancel Run
          </Button>
          <Button variant="secondary" size="md" @click="fetchData">
            <template #icon>
              <ArrowPathIcon class="h-4 w-4" />
            </template>
            Refresh
          </Button>
        </div>
      </div>

      <!-- Run Info Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <Card hover>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
              <BoltIcon class="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Trigger</p>
              <p class="text-sm font-bold text-slate-900 dark:text-white capitalize">{{ run.trigger || 'Manual' }}</p>
            </div>
          </div>
        </Card>

        <Card hover>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-cyan-100 dark:bg-cyan-900/40 flex items-center justify-center">
              <ClockIcon class="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Started</p>
              <p class="text-sm font-bold text-slate-900 dark:text-white">{{ formatDateTime(run.started_at) }}</p>
            </div>
          </div>
        </Card>

        <Card hover>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
              <CheckCircleIcon class="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Finished</p>
              <p class="text-sm font-bold text-slate-900 dark:text-white">{{ run.finished_at ? formatDateTime(run.finished_at) : 'In Progress' }}</p>
            </div>
          </div>
        </Card>

        <Card hover>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center">
              <ClockIcon class="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Duration</p>
              <p class="text-sm font-bold text-slate-900 dark:text-white">{{ formatDuration(run.started_at, run.finished_at) }}</p>
            </div>
          </div>
        </Card>
      </div>

      <!-- Steps Section -->
      <Card>
        <template #header>
          <div>
            <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Steps</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Execution progress for each step</p>
          </div>
        </template>

        <EmptyState
          v-if="!run.steps || run.steps.length === 0"
          title="No steps"
          description="This workflow has no steps defined"
        >
          <template #icon>
            <CubeIcon class="w-8 h-8 text-slate-400" />
          </template>
        </EmptyState>

        <div v-else class="space-y-4">
          <div
            v-for="(step, index) in run.steps"
            :key="step.id || index"
            class="flex items-start gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800"
          >
            <div class="flex-shrink-0">
              <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold">
                {{ index + 1 }}
              </div>
            </div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <p class="text-sm font-semibold text-slate-900 dark:text-white">{{ step.name }}</p>
                <Badge size="xs">{{ step.type }}</Badge>
              </div>
              <p v-if="step.condition" class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Condition: {{ step.condition }}
              </p>
              <p v-if="step.timeout_mins" class="text-xs text-slate-400 mt-1">
                Timeout: {{ step.timeout_mins }} min
              </p>
            </div>
          </div>
        </div>
      </Card>

      <!-- Logs Section -->
      <Card>
        <template #header>
          <div>
            <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Logs</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Execution output and messages</p>
          </div>
        </template>

        <EmptyState
          v-if="!run.logs || run.logs.length === 0"
          title="No logs yet"
          description="Logs will appear here as the workflow executes"
        >
          <template #icon>
            <DocumentTextIcon class="w-8 h-8 text-slate-400" />
          </template>
        </EmptyState>

        <div v-else class="font-mono text-sm bg-slate-900 dark:bg-black rounded-xl p-4 max-h-96 overflow-y-auto">
          <div
            v-for="(log, index) in run.logs"
            :key="index"
            class="flex gap-3 py-1"
          >
            <span class="text-slate-500 flex-shrink-0">{{ formatLogTime(log.timestamp) }}</span>
            <span :class="getLogLevelClass(log.level)">{{ log.message }}</span>
          </div>
        </div>
      </Card>

      <!-- Metadata Section -->
      <Card v-if="run.metadata && Object.keys(run.metadata).length > 0">
        <template #header>
          <div>
            <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Metadata</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Additional run information</p>
          </div>
        </template>

        <div class="font-mono text-sm bg-slate-50 dark:bg-slate-800 rounded-xl p-4 overflow-x-auto">
          <pre class="text-slate-700 dark:text-slate-300">{{ JSON.stringify(run.metadata, null, 2) }}</pre>
        </div>
      </Card>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { flowsApi } from '../services/flowsApi'
import Card from '../components/common/Card.vue'
import Button from '../components/common/Button.vue'
import Badge from '../components/common/Badge.vue'
import StatusBadge from '../components/common/StatusBadge.vue'
import EmptyState from '../components/common/EmptyState.vue'
import LoadingSpinner from '../components/common/LoadingSpinner.vue'
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  StopIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  BoltIcon,
  CubeIcon,
  DocumentTextIcon,
  ExclamationCircleIcon,
  PlayIcon,
  StopCircleIcon
} from '@heroicons/vue/24/outline'

const route = useRoute()

const loading = ref(true)
const error = ref(null)
const run = ref(null)

const runId = computed(() => route.params.id)

function getRunStatusGradient(status) {
  const gradients = {
    succeeded: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
    failed: 'bg-gradient-to-br from-red-500 to-red-600',
    running: 'bg-gradient-to-br from-blue-500 to-blue-600',
    pending: 'bg-gradient-to-br from-amber-500 to-amber-600',
    cancelled: 'bg-gradient-to-br from-slate-500 to-slate-600'
  }
  return gradients[status] || gradients.pending
}

function getRunStatusIcon(status) {
  const icons = {
    succeeded: CheckCircleIcon,
    failed: XCircleIcon,
    running: PlayIcon,
    pending: ClockIcon,
    cancelled: StopCircleIcon
  }
  return icons[status] || ClockIcon
}

function formatDateTime(dateString) {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatDuration(startStr, endStr) {
  if (!startStr) return 'N/A'
  const start = new Date(startStr)
  const end = endStr ? new Date(endStr) : new Date()
  const diffMs = end - start
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  
  if (diffHours > 0) return `${diffHours}h ${diffMins % 60}m ${diffSecs % 60}s`
  if (diffMins > 0) return `${diffMins}m ${diffSecs % 60}s`
  return `${diffSecs}s`
}

function formatLogTime(timestamp) {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

function getLogLevelClass(level) {
  const classes = {
    info: 'text-slate-300',
    warn: 'text-amber-400',
    error: 'text-red-400'
  }
  return classes[level] || classes.info
}

async function fetchData() {
  try {
    loading.value = true
    error.value = null
    
    const data = await flowsApi.getRun(runId.value)
    run.value = data
  } catch (err) {
    console.error('Failed to fetch run:', err)
    error.value = err.message
  } finally {
    loading.value = false
  }
}

async function cancelRun() {
  if (!confirm('Are you sure you want to cancel this run?')) return
  
  try {
    await flowsApi.cancelRun(runId.value)
    await fetchData()
  } catch (err) {
    console.error('Failed to cancel run:', err)
    alert('Failed to cancel run: ' + err.message)
  }
}

watch(runId, () => {
  fetchData()
})

onMounted(() => {
  fetchData()
})
</script>
