<template>
  <div class="space-y-8">
    <!-- Page Header -->
    <PageHeader
      title="Pipelines"
      subtitle="Manage your CI/CD pipelines and automation workflows"
    >
      <template #actions>
        <SearchInput
          v-model="searchQuery"
          placeholder="Search pipelines..."
          class="w-64"
        />
        <Button v-if="canCreatePipeline" variant="primary" size="md" glow @click="showCreateModal = true">
          <template #icon>
            <PlusIcon class="h-4 w-4" />
          </template>
          New Pipeline
        </Button>
      </template>
    </PageHeader>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
      <Card hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Total Pipelines</p>
            <p class="text-3xl font-bold text-slate-900 dark:text-white mt-1">{{ stats.total }}</p>
          </div>
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-100 to-cyan-200 dark:from-cyan-900/50 dark:to-cyan-800/40 flex items-center justify-center">
            <RectangleStackIcon class="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
          </div>
        </div>
      </Card>

      <Card hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Active</p>
            <p class="text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{{ stats.active }}</p>
          </div>
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900/50 dark:to-emerald-800/40 flex items-center justify-center">
            <CheckCircleIcon class="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>
      </Card>

      <Card hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Providers</p>
            <p class="text-3xl font-bold text-slate-900 dark:text-white mt-1">{{ stats.providers }}</p>
          </div>
          <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900/50 dark:to-purple-800/40 flex items-center justify-center">
            <CloudIcon class="h-6 w-6 text-purple-600 dark:text-purple-400" />
          </div>
        </div>
      </Card>
    </div>

    <!-- Pipelines List -->
    <Card :padding="false">
      <template #header>
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-lg font-semibold text-slate-900 dark:text-white">All Pipelines</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Configure and manage your CI/CD pipelines</p>
          </div>
          <Badge variant="primary">{{ filteredPipelines.length }} pipelines</Badge>
        </div>
      </template>

      <div v-if="loading" class="p-12">
        <LoadingSpinner text="Loading pipelines..." />
      </div>

      <EmptyState
        v-else-if="filteredPipelines.length === 0"
        title="No pipelines yet"
        description="Create your first pipeline to automate your CI/CD workflows."
      >
        <template #icon>
          <RectangleStackIcon class="w-8 h-8 text-slate-400" />
        </template>
        <template #action>
          <Button v-if="canCreatePipeline" variant="primary" @click="showCreateModal = true">
            <template #icon>
              <PlusIcon class="h-4 w-4" />
            </template>
            Create Pipeline
          </Button>
        </template>
      </EmptyState>

      <ul v-else class="divide-y divide-slate-100 dark:divide-slate-800">
        <li v-for="pipeline in filteredPipelines" :key="pipeline.id" class="group">
          <div class="flex items-center justify-between px-6 py-5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all duration-200">
            <div class="flex items-center min-w-0 gap-x-4">
              <div :class="[
                'h-12 w-12 rounded-xl flex items-center justify-center shadow-lg',
                getProviderGradient(pipeline.provider)
              ]">
                <component :is="getProviderIcon(pipeline.provider)" class="h-6 w-6 text-white" />
              </div>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2">
                  <RouterLink
                    :to="`/pipelines/${pipeline.id}`"
                    class="text-sm font-semibold text-slate-900 dark:text-white hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors truncate"
                  >
                    {{ pipeline.name }}
                  </RouterLink>
                  <Badge :variant="getProviderBadgeVariant(pipeline.provider)" size="xs">
                    {{ formatProvider(pipeline.provider) }}
                  </Badge>
                </div>
                <p class="text-sm text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {{ pipeline.description || 'No description' }}
                </p>
                <div class="flex items-center gap-4 mt-1 text-xs text-slate-400">
                  <span class="flex items-center gap-1">
                    <FolderIcon class="w-3.5 h-3.5" />
                    {{ pipeline.project_id || 'No project' }}
                  </span>
                  <span class="flex items-center gap-1">
                    <ClockIcon class="w-3.5 h-3.5" />
                    Created {{ formatDate(pipeline.created_at) }}
                  </span>
                </div>
              </div>
            </div>
            
            <div class="flex items-center gap-3">
              <Button v-if="canTriggerRun" variant="ghost" size="sm" @click.stop="triggerPipeline(pipeline)">
                <template #icon>
                  <PlayIcon class="h-4 w-4" />
                </template>
                Run
              </Button>
              <RouterLink :to="`/pipelines/${pipeline.id}`">
                <Button variant="secondary" size="sm">
                  <template #icon>
                    <ArrowRightIcon class="h-4 w-4" />
                  </template>
                  View
                </Button>
              </RouterLink>
              <button
                v-if="canDeletePipeline"
                @click.stop="confirmDelete(pipeline)"
                class="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <TrashIcon class="h-4 w-4" />
              </button>
            </div>
          </div>
        </li>
      </ul>
    </Card>

    <!-- Create Pipeline Modal -->
    <TransitionRoot appear :show="showCreateModal" as="template">
      <Dialog as="div" @close="showCreateModal = false" class="relative z-50">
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
                    Create New Pipeline
                  </DialogTitle>

                  <form @submit.prevent="createPipeline" class="space-y-4">
                    <div>
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Pipeline Name
                      </label>
                      <input
                        v-model="newPipeline.name"
                        type="text"
                        required
                        placeholder="e.g., Build & Deploy"
                        class="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Description
                      </label>
                      <textarea
                        v-model="newPipeline.description"
                        rows="3"
                        placeholder="Describe what this pipeline does..."
                        class="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Project ID
                      </label>
                      <input
                        v-model="newPipeline.project_id"
                        type="text"
                        required
                        placeholder="e.g., my-app"
                        class="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                      />
                    </div>

                    <div>
                      <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                        Provider
                      </label>
                      <select
                        v-model="newPipeline.provider"
                        required
                        class="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                      >
                        <option value="github_actions">GitHub Actions</option>
                        <option value="gitlab_ci">GitLab CI</option>
                        <option value="jenkins">Jenkins</option>
                        <option value="argocd">ArgoCD</option>
                      </select>
                    </div>

                    <div class="flex justify-end gap-3 pt-4">
                      <Button type="button" variant="secondary" @click="showCreateModal = false">
                        Cancel
                      </Button>
                      <Button type="submit" variant="primary" :loading="creating">
                        Create Pipeline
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

    <!-- Delete Confirmation Modal -->
    <TransitionRoot appear :show="showDeleteModal" as="template">
      <Dialog as="div" @close="showDeleteModal = false" class="relative z-50">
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
              <DialogPanel class="w-full max-w-md transform overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-xl transition-all p-6">
                <div class="flex items-center gap-4 mb-4">
                  <div class="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                    <ExclamationTriangleIcon class="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <DialogTitle class="text-lg font-semibold text-slate-900 dark:text-white">
                      Delete Pipeline
                    </DialogTitle>
                    <p class="text-sm text-slate-500 dark:text-slate-400">
                      This action cannot be undone.
                    </p>
                  </div>
                </div>

                <p class="text-sm text-slate-600 dark:text-slate-300 mb-6">
                  Are you sure you want to delete <strong>{{ pipelineToDelete?.name }}</strong>? 
                  All workflows and run history will be permanently removed.
                </p>

                <div class="flex justify-end gap-3">
                  <Button variant="secondary" @click="showDeleteModal = false">
                    Cancel
                  </Button>
                  <Button variant="danger" :loading="deleting" @click="deletePipeline">
                    Delete Pipeline
                  </Button>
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
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionRoot,
  TransitionChild
} from '@headlessui/vue'
import { flowsApi } from '../services/flowsApi'
import { usePermissions } from '../composables/usePermissions'
import PageHeader from '../components/common/PageHeader.vue'
import Card from '../components/common/Card.vue'
import Button from '../components/common/Button.vue'
import Badge from '../components/common/Badge.vue'
import SearchInput from '../components/common/SearchInput.vue'
import EmptyState from '../components/common/EmptyState.vue'
import LoadingSpinner from '../components/common/LoadingSpinner.vue'
import {
  PlusIcon,
  RectangleStackIcon,
  CheckCircleIcon,
  CloudIcon,
  PlayIcon,
  TrashIcon,
  ArrowRightIcon,
  FolderIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  CodeBracketIcon,
  ServerIcon,
  CubeIcon
} from '@heroicons/vue/24/outline'

// Setup permissions
const { canCreatePipeline, canDeletePipeline, canTriggerRun, isEditor } = usePermissions()

const loading = ref(true)
const creating = ref(false)
const deleting = ref(false)
const showCreateModal = ref(false)
const showDeleteModal = ref(false)
const searchQuery = ref('')
const pipelines = ref([])
const pipelineToDelete = ref(null)

const newPipeline = ref({
  name: '',
  description: '',
  project_id: '',
  provider: 'github_actions'
})

const stats = computed(() => {
  const providers = new Set(pipelines.value.map(p => p.provider))
  return {
    total: pipelines.value.length,
    active: pipelines.value.filter(p => p.status !== 'disabled').length,
    providers: providers.size
  }
})

const filteredPipelines = computed(() => {
  if (!searchQuery.value) return pipelines.value
  const query = searchQuery.value.toLowerCase()
  return pipelines.value.filter(p =>
    p.name.toLowerCase().includes(query) ||
    p.description?.toLowerCase().includes(query) ||
    p.provider?.toLowerCase().includes(query)
  )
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

function getProviderIcon(provider) {
  const icons = {
    github_actions: CodeBracketIcon,
    gitlab_ci: CubeIcon,
    jenkins: ServerIcon,
    argocd: CloudIcon
  }
  return icons[provider] || RectangleStackIcon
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
    github_actions: 'GitHub',
    gitlab_ci: 'GitLab',
    jenkins: 'Jenkins',
    argocd: 'ArgoCD'
  }
  return names[provider] || provider
}

function formatDate(dateString) {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

async function fetchData() {
  try {
    loading.value = true
    const data = await flowsApi.listPipelines()
    pipelines.value = Array.isArray(data) ? data : []
  } catch (err) {
    console.error('Failed to fetch pipelines:', err)
  } finally {
    loading.value = false
  }
}

async function createPipeline() {
  try {
    creating.value = true
    await flowsApi.createPipeline(newPipeline.value)
    showCreateModal.value = false
    newPipeline.value = {
      name: '',
      description: '',
      project_id: '',
      provider: 'github_actions'
    }
    await fetchData()
  } catch (err) {
    console.error('Failed to create pipeline:', err)
    alert('Failed to create pipeline: ' + err.message)
  } finally {
    creating.value = false
  }
}

function confirmDelete(pipeline) {
  pipelineToDelete.value = pipeline
  showDeleteModal.value = true
}

async function deletePipeline() {
  if (!pipelineToDelete.value) return
  
  try {
    deleting.value = true
    await flowsApi.deletePipeline(pipelineToDelete.value.id)
    showDeleteModal.value = false
    pipelineToDelete.value = null
    await fetchData()
  } catch (err) {
    console.error('Failed to delete pipeline:', err)
    alert('Failed to delete pipeline: ' + err.message)
  } finally {
    deleting.value = false
  }
}

async function triggerPipeline(pipeline) {
  // Get first workflow for this pipeline and trigger it
  try {
    const workflows = await flowsApi.listWorkflows(pipeline.id)
    if (workflows && workflows.length > 0) {
      await flowsApi.triggerWorkflow(workflows[0].id)
      alert('Workflow triggered successfully!')
    } else {
      alert('No workflows found for this pipeline. Create a workflow first.')
    }
  } catch (err) {
    console.error('Failed to trigger pipeline:', err)
    alert('Failed to trigger pipeline: ' + err.message)
  }
}

onMounted(() => {
  fetchData()
})
</script>
