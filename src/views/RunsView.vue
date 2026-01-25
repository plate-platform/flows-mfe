<template>
  <div class="space-y-8">
    <!-- Page Header -->
    <PageHeader
      title="Workflow Runs"
      subtitle="Monitor and manage your workflow executions"
    >
      <template #actions>
        <SearchInput
          v-model="searchQuery"
          placeholder="Search runs..."
          class="w-64"
        />
        <select
          v-model="statusFilter"
          class="px-4 py-2 bg-slate-100 dark:bg-slate-800 border-0 rounded-xl text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500"
        >
          <option value="">All Statuses</option>
          <option value="running">Running</option>
          <option value="succeeded">Succeeded</option>
          <option value="failed">Failed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <Button variant="secondary" size="md" @click="fetchData">
          <template #icon>
            <ArrowPathIcon class="h-4 w-4" />
          </template>
          Refresh
        </Button>
      </template>
    </PageHeader>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-4 gap-5">
      <Card hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Total Runs</p>
            <p class="text-3xl font-bold text-slate-900 dark:text-white mt-1">{{ stats.total }}</p>
          </div>
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/50 dark:to-blue-800/40 flex items-center justify-center">
            <PlayIcon class="h-6 w-6 text-blue-600 dark:text-blue-400" />
          </div>
        </div>
      </Card>

      <Card hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Running</p>
            <p class="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-1">{{ stats.running }}</p>
          </div>
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/50 dark:to-blue-800/40 flex items-center justify-center">
            <ArrowPathIcon class="h-6 w-6 text-blue-600 dark:text-blue-400 animate-spin" />
          </div>
        </div>
      </Card>

      <Card hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Succeeded</p>
            <p class="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{{ stats.succeeded }}</p>
          </div>
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900/50 dark:to-emerald-800/40 flex items-center justify-center">
            <CheckCircleIcon class="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>
      </Card>

      <Card hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Failed</p>
            <p class="text-3xl font-bold text-red-600 dark:text-red-400 mt-1">{{ stats.failed }}</p>
          </div>
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900/50 dark:to-red-800/40 flex items-center justify-center">
            <XCircleIcon class="h-6 w-6 text-red-600 dark:text-red-400" />
          </div>
        </div>
      </Card>
    </div>

    <!-- Runs List -->
    <Card :padding="false">
      <template #header>
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-slate-900 dark:text-white">All Runs</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Workflow execution history</p>
          </div>
          <Badge variant="primary">{{ filteredRuns.length }} runs</Badge>
        </div>
      </template>

      <div v-if="loading" class="p-12">
        <LoadingSpinner text="Loading runs..." />
      </div>

      <EmptyState
        v-else-if="filteredRuns.length === 0"
        title="No runs found"
        description="Trigger a workflow to see execution history here."
      >
        <template #icon>
          <PlayIcon class="w-8 h-8 text-slate-400" />
        </template>
        <template #action>
          <Button variant="primary" @click="$router.push('/pipelines')">
            View Pipelines
          </Button>
        </template>
      </EmptyState>

      <ul v-else class="divide-y divide-slate-100 dark:divide-slate-800">
        <li v-for="run in filteredRuns" :key="run.id" class="group">
          <div class="flex items-center justify-between px-6 py-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all duration-200">
            <div class="flex items-center min-w-0 gap-x-4">
              <div :class="[
                'h-12 w-12 rounded-xl flex items-center justify-center shadow-lg',
                getRunStatusGradient(run.status)
              ]">
                <component :is="getRunStatusIcon(run.status)" class="h-6 w-6 text-white" />
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2">
                  <RouterLink
                    :to="`/runs/${run.id}`"
                    class="text-sm font-semibold text-slate-900 dark:text-white hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                  >
                    Run #{{ run.id?.slice(-8) || 'unknown' }}
                  </RouterLink>
                  <StatusBadge :status="run.status" />
                </div>
                <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  Workflow: {{ run.workflow_id || 'Unknown' }}
                </p>
                <div class="flex items-center gap-4 mt-1 text-xs text-slate-400">
                  <span class="flex items-center gap-1">
                    <ClockIcon class="w-3.5 h-3.5" />
                    Started {{ formatRelativeTime(run.started_at) }}
                  </span>
                  <span v-if="run.finished_at" class="flex items-center gap-1">
                    <CheckCircleIcon class="w-3.5 h-3.5" />
                    Duration: {{ formatDuration(run.started_at, run.finished_at) }}
                  </span>
                  <span class="flex items-center gap-1">
                    <BoltIcon class="w-3.5 h-3.5" />
                    {{ run.trigger || 'manual' }}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="flex items-center gap-3">
              <Button
                v-if="run.status === 'running'"
                variant="danger"
                size="sm"
                @click.stop="cancelRun(run)"
              >
                <template #icon>
                  <StopIcon class="h-4 w-4" />
                </template>
                Cancel
              </Button>
              <RouterLink :to="`/runs/${run.id}`">
                <Button variant="secondary" size="sm">
                  <template #icon>
                    <ArrowRightIcon class="h-4 w-4" />
                  </template>
                  View
                </Button>
              </RouterLink>
            </div>
          </div>
        </li>
      </ul>
    </Card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { flowsApi } from '../services/flowsApi'
import PageHeader from '../components/common/PageHeader.vue'
import Card from '../components/common/Card.vue'
import Button from '../components/common/Button.vue'
import Badge from '../components/common/Badge.vue'
import StatusBadge from '../components/common/StatusBadge.vue'
import SearchInput from '../components/common/SearchInput.vue'
import EmptyState from '../components/common/EmptyState.vue'
import LoadingSpinner from '../components/common/LoadingSpinner.vue'
import {
  PlayIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  StopIcon,
  ArrowRightIcon,
  BoltIcon,
  StopCircleIcon
} from '@heroicons/vue/24/outline'

const loading = ref(true)
const runs = ref([])
const searchQuery = ref('')
const statusFilter = ref('')

const stats = computed(() => ({
  total: runs.value.length,
  running: runs.value.filter(r => r.status === 'running').length,
  succeeded: runs.value.filter(r => r.status === 'succeeded').length,
  failed: runs.value.filter(r => r.status === 'failed').length
}))

const filteredRuns = computed(() => {
  let filtered = [...runs.value]
  
  // Apply status filter
  if (statusFilter.value) {
    filtered = filtered.filter(r => r.status === statusFilter.value)
  }
  
  // Apply search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(r =>
      r.id?.toLowerCase().includes(query) ||
      r.workflow_id?.toLowerCase().includes(query) ||
      r.trigger?.toLowerCase().includes(query)
    )
  }
  
  // Sort by start time descending
  return filtered.sort((a, b) => new Date(b.started_at) - new Date(a.started_at))
})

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
    running: ArrowPathIcon,
    pending: ClockIcon,
    cancelled: StopCircleIcon
  }
  return icons[status] || ClockIcon
}

function formatRelativeTime(dateString) {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  
  if (diffMins < 1) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString()
}

function formatDuration(startStr, endStr) {
  if (!startStr || !endStr) return 'N/A'
  const start = new Date(startStr)
  const end = new Date(endStr)
  const diffMs = end - start
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  
  if (diffHours > 0) return `${diffHours}h ${diffMins % 60}m`
  if (diffMins > 0) return `${diffMins}m ${diffSecs % 60}s`
  return `${diffSecs}s`
}

async function fetchData() {
  try {
    loading.value = true
    const data = await flowsApi.listRuns()
    runs.value = Array.isArray(data) ? data : []
  } catch (err) {
    console.error('Failed to fetch runs:', err)
  } finally {
    loading.value = false
  }
}

async function cancelRun(run) {
  if (!confirm('Are you sure you want to cancel this run?')) return
  
  try {
    await flowsApi.cancelRun(run.id)
    await fetchData()
  } catch (err) {
    console.error('Failed to cancel run:', err)
    alert('Failed to cancel run: ' + err.message)
  }
}

onMounted(() => {
  fetchData()
})
</script>
