<template>
  <div class="space-y-8">
    <!-- Loading State -->
    <div v-if="loading" class="py-20">
      <LoadingSpinner text="Loading pipeline..." />
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="py-20 text-center">
      <div class="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mx-auto mb-4">
        <ExclamationCircleIcon class="w-8 h-8 text-red-600" />
      </div>
      <h2 class="text-lg font-semibold text-slate-900 dark:text-white mb-2">Pipeline Not Found</h2>
      <p class="text-sm text-slate-500 dark:text-slate-400 mb-4">{{ error }}</p>
      <Button variant="secondary" @click="$router.push('/pipelines')">
        Back to Pipelines
      </Button>
    </div>

    <!-- Pipeline Content -->
    <template v-else-if="pipeline">
      <!-- Page Header -->
      <div class="flex items-start justify-between">
        <div class="flex items-center gap-4">
          <button
            @click="$router.push('/pipelines')"
            class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <ArrowLeftIcon class="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </button>
          <div :class="[
            'h-14 w-14 rounded-xl flex items-center justify-center shadow-lg',
            getProviderGradient(pipeline.provider)
          ]">
            <RectangleStackIcon class="h-7 w-7 text-white" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h1 class="text-2xl font-bold text-slate-900 dark:text-white">{{ pipeline.name }}</h1>
              <Badge :variant="getProviderBadgeVariant(pipeline.provider)">
                {{ formatProvider(pipeline.provider) }}
              </Badge>
            </div>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {{ pipeline.description || 'No description' }}
            </p>
          </div>
        </div>
        <div class="flex items-center gap-3">
          <Button v-if="canUpdatePipeline" variant="secondary" size="md" @click="showEditModal = true">
            <template #icon>
              <PencilIcon class="h-4 w-4" />
            </template>
            Edit
          </Button>
          <Button v-if="canCreatePipeline" variant="primary" size="md" glow @click="showWorkflowModal = true">
            <template #icon>
              <PlusIcon class="h-4 w-4" />
            </template>
            Add Workflow
          </Button>
        </div>
      </div>

      <!-- Pipeline Info Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-5">
        <Card hover>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-cyan-100 dark:bg-cyan-900/40 flex items-center justify-center">
              <CubeIcon class="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Workflows</p>
              <p class="text-lg font-bold text-slate-900 dark:text-white">{{ workflows.length }}</p>
            </div>
          </div>
        </Card>

        <Card hover>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
              <PlayIcon class="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Total Runs</p>
              <p class="text-lg font-bold text-slate-900 dark:text-white">{{ runs.length }}</p>
            </div>
          </div>
        </Card>

        <Card hover>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
              <CheckCircleIcon class="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Success Rate</p>
              <p class="text-lg font-bold text-emerald-600 dark:text-emerald-400">{{ successRate }}%</p>
            </div>
          </div>
        </Card>

        <Card hover>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/40 flex items-center justify-center">
              <FolderIcon class="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p class="text-xs text-slate-500 dark:text-slate-400">Project</p>
              <p class="text-lg font-bold text-slate-900 dark:text-white truncate">{{ pipeline.project_id }}</p>
            </div>
          </div>
        </Card>
      </div>

      <!-- Workflows Section -->
      <Card :padding="false">
        <template #header>
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Workflows</h2>
              <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Manage workflow definitions and triggers</p>
            </div>
            <Button variant="primary" size="sm" @click="showWorkflowModal = true">
              <template #icon>
                <PlusIcon class="h-4 w-4" />
              </template>
              Add Workflow
            </Button>
          </div>
        </template>

        <EmptyState
          v-if="workflows.length === 0"
          title="No workflows yet"
          description="Create a workflow to define the steps in your pipeline"
        >
          <template #icon>
            <CubeIcon class="w-8 h-8 text-slate-400" />
          </template>
          <template #action>
            <Button variant="primary" @click="showWorkflowModal = true">
              <template #icon>
                <PlusIcon class="h-4 w-4" />
              </template>
              Create Workflow
            </Button>
          </template>
        </EmptyState>

        <ul v-else class="divide-y divide-slate-100 dark:divide-slate-800">
          <li v-for="workflow in workflows" :key="workflow.id" class="px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-4">
                <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center">
                  <CubeIcon class="w-5 h-5 text-white" />
                </div>
                <div>
                  <p class="text-sm font-semibold text-slate-900 dark:text-white">{{ workflow.name }}</p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">{{ workflow.steps?.length || 0 }} steps</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <Button variant="primary" size="sm" @click="triggerWorkflow(workflow)">
                  <template #icon>
                    <PlayIcon class="h-4 w-4" />
                  </template>
                  Run
                </Button>
              </div>
            </div>
          </li>
        </ul>
      </Card>

      <!-- Recent Runs Section -->
      <Card :padding="false">
        <template #header>
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Recent Runs</h2>
              <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Workflow execution history</p>
            </div>
            <RouterLink to="/runs" class="text-sm text-cyan-600 dark:text-cyan-400 hover:underline">
              View all runs
            </RouterLink>
          </div>
        </template>

        <EmptyState
          v-if="runs.length === 0"
          title="No runs yet"
          description="Trigger a workflow to see execution history"
        >
          <template #icon>
            <PlayIcon class="w-8 h-8 text-slate-400" />
          </template>
        </EmptyState>

        <ul v-else class="divide-y divide-slate-100 dark:divide-slate-800">
          <li v-for="run in runs.slice(0, 10)" :key="run.id" class="px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-4">
                <div :class="[
                  'w-10 h-10 rounded-lg flex items-center justify-center',
                  getRunStatusBg(run.status)
                ]">
                  <component :is="getRunStatusIcon(run.status)" class="w-5 h-5 text-white" />
                </div>
                <div>
                  <p class="text-sm font-medium text-slate-900 dark:text-white">
                    Run #{{ run.id?.slice(-6) || 'unknown' }}
                  </p>
                  <p class="text-xs text-slate-500 dark:text-slate-400">
                    {{ formatRelativeTime(run.started_at) }} · {{ run.trigger || 'manual' }}
                  </p>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <StatusBadge :status="run.status" />
                <RouterLink :to="`/runs/${run.id}`">
                  <Button variant="ghost" size="sm">
                    <template #icon>
                      <ArrowRightIcon class="h-4 w-4" />
                    </template>
                  </Button>
                </RouterLink>
              </div>
            </div>
          </li>
        </ul>
      </Card>
    </template>

    <!-- Create Workflow Modal -->
    <TransitionRoot appear :show="showWorkflowModal" as="template">
      <Dialog as="div" @close="showWorkflowModal = false" class="relative z-50">
        <TransitionChild
          as="template"
          enter="duration-300 ease-out"
          enter-from="opacity-0"
          enter-to="opacity-100"
          leave="duration-200 ease-in"
          leave-from="opacity-100"
          leave-to="opacity-0"
        >
          <div class="fixed inset-0 bg-black/50 backdrop-blur-sm" />
        </TransitionChild>

        <div class="fixed inset-0 overflow-y-auto">
          <div class="flex min-h-full items-center justify-center p-4">
            <TransitionChild
              as="template"
              enter="duration-300 ease-out"
              enter-from="opacity-0 scale-95"
              enter-to="opacity-100 scale-100"
              leave="duration-200 ease-in"
              leave-from="opacity-100 scale-100"
              leave-to="opacity-0 scale-95"
            >
              <DialogPanel class="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-xl transition-all">
                <div class="p-6">
                  <DialogTitle class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                    Create Workflow
                  </DialogTitle>

                  <form @submit.prevent="createWorkflow" class="space-y-4">
                    <div>
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Workflow Name
                      </label>
                      <input
                        v-model="newWorkflow.name"
                        type="text"
                        required
                        placeholder="e.g., Build & Test"
                        class="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Description
                      </label>
                      <textarea
                        v-model="newWorkflow.description"
                        rows="3"
                        placeholder="Describe the workflow..."
                        class="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div class="flex justify-end gap-3 pt-4">
                      <Button type="button" variant="secondary" @click="showWorkflowModal = false">
                        Cancel
                      </Button>
                      <Button type="submit" variant="primary" :loading="creatingWorkflow">
                        Create Workflow
                      </Button>
                    </div>
                  </form>
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionRoot,
  TransitionChild
} from '@headlessui/vue'
import { flowsApi } from '../services/flowsApi'
import { usePermissions } from '../composables/usePermissions'
import Card from '../components/common/Card.vue'
import Button from '../components/common/Button.vue'
import Badge from '../components/common/Badge.vue'
import StatusBadge from '../components/common/StatusBadge.vue'
import EmptyState from '../components/common/EmptyState.vue'
import LoadingSpinner from '../components/common/LoadingSpinner.vue'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  PlusIcon,
  PencilIcon,
  PlayIcon,
  RectangleStackIcon,
  CubeIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  FolderIcon,
  ExclamationCircleIcon,
  StopCircleIcon
} from '@heroicons/vue/24/outline'

// Setup permissions
const { canUpdatePipeline, canCreatePipeline, canTriggerRun, isEditor } = usePermissions()

const route = useRoute()

const loading = ref(true)
const error = ref(null)
const pipeline = ref(null)
const workflows = ref([])
const runs = ref([])
const showWorkflowModal = ref(false)
const showEditModal = ref(false)
const creatingWorkflow = ref(false)

const newWorkflow = ref({
  name: '',
  description: ''
})

const pipelineId = computed(() => route.params.id)

const successRate = computed(() => {
  if (runs.value.length === 0) return 0
  const successful = runs.value.filter(r => r.status === 'succeeded').length
  return Math.round((successful / runs.value.length) * 100)
})

function getProviderGradient(provider) {
  const gradients = {
    github_actions: 'bg-gradient-to-br from-gray-700 to-gray-900',
    gitlab_ci: 'bg-gradient-to-br from-orange-500 to-orange-600',
    jenkins: 'bg-gradient-to-br from-red-500 to-red-600',
    argocd: 'bg-gradient-to-br from-cyan-500 to-blue-500'
  }
  return gradients[provider] || 'bg-gradient-to-br from-slate-500 to-slate-600'
}

function getProviderBadgeVariant(provider) {
  const variants = {
    github_actions: 'default',
    gitlab_ci: 'warning',
    jenkins: 'danger',
    argocd: 'primary'
  }
  return variants[provider] || 'default'
}

function formatProvider(provider) {
  const names = {
    github_actions: 'GitHub Actions',
    gitlab_ci: 'GitLab CI',
    jenkins: 'Jenkins',
    argocd: 'ArgoCD'
  }
  return names[provider] || provider
}

function getRunStatusBg(status) {
  const statusBgs = {
    succeeded: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
    failed: 'bg-gradient-to-br from-red-500 to-red-600',
    running: 'bg-gradient-to-br from-blue-500 to-blue-600',
    pending: 'bg-gradient-to-br from-amber-500 to-amber-600',
    cancelled: 'bg-gradient-to-br from-slate-500 to-slate-600'
  }
  return statusBgs[status] || statusBgs.pending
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

async function fetchData() {
  try {
    loading.value = true
    error.value = null
    
    const pipelineData = await flowsApi.getPipeline(pipelineId.value)
    pipeline.value = pipelineData
    
    const [workflowsData, runsData] = await Promise.all([
      flowsApi.listWorkflows(pipelineId.value).catch(() => []),
      flowsApi.listRuns().catch(() => [])
    ])
    
    workflows.value = Array.isArray(workflowsData) ? workflowsData : []
    // Filter runs for this pipeline's workflows
    const workflowIds = new Set(workflows.value.map(w => w.id))
    runs.value = (Array.isArray(runsData) ? runsData : [])
      .filter(r => workflowIds.has(r.workflow_id))
      .sort((a, b) => new Date(b.started_at) - new Date(a.started_at))
  } catch (err) {
    console.error('Failed to fetch pipeline:', err)
    error.value = err.message
  } finally {
    loading.value = false
  }
}

async function createWorkflow() {
  try {
    creatingWorkflow.value = true
    await flowsApi.createWorkflow({
      ...newWorkflow.value,
      pipeline_id: pipelineId.value,
      steps: []
    })
    showWorkflowModal.value = false
    newWorkflow.value = { name: '', description: '' }
    await fetchData()
  } catch (err) {
    console.error('Failed to create workflow:', err)
    alert('Failed to create workflow: ' + err.message)
  } finally {
    creatingWorkflow.value = false
  }
}

async function triggerWorkflow(workflow) {
  try {
    await flowsApi.triggerWorkflow(workflow.id)
    alert('Workflow triggered successfully!')
    await fetchData()
  } catch (err) {
    console.error('Failed to trigger workflow:', err)
    alert('Failed to trigger workflow: ' + err.message)
  }
}

watch(pipelineId, () => {
  fetchData()
})

onMounted(() => {
  fetchData()
})
</script>
