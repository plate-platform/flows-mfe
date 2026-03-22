<template>
  <div class="min-h-screen bg-slate-50 dark:bg-slate-950">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white mb-2">Create Build Flow</h1>
        <p class="text-slate-600 dark:text-slate-400">Connect to GitHub and configure automated container image builds</p>
        <div class="mt-3 inline-flex items-center px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-sm rounded-lg">
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          CI/CD integrations coming soon
        </div>
      </div>

      <!-- Steps -->
      <div class="mb-8">
        <div class="flex items-center justify-center space-x-4">
          <div :class="['flex items-center', step >= 1 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400']">
            <div :class="['w-8 h-8 rounded-full flex items-center justify-center border-2', step >= 1 ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300']">
              <span v-if="step > 1">✓</span>
              <span v-else>1</span>
            </div>
            <span class="ml-2 font-medium">Connect GitHub</span>
          </div>
          <div class="w-16 h-0.5 bg-slate-300"></div>
          <div :class="['flex items-center', step >= 2 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400']">
            <div :class="['w-8 h-8 rounded-full flex items-center justify-center border-2', step >= 2 ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300']">
              <span v-if="step > 2">✓</span>
              <span v-else>2</span>
            </div>
            <span class="ml-2 font-medium">Select Repository</span>
          </div>
          <div class="w-16 h-0.5 bg-slate-300"></div>
          <div :class="['flex items-center', step >= 3 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400']">
            <div :class="['w-8 h-8 rounded-full flex items-center justify-center border-2', step >= 3 ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-300']">3</div>
            <span class="ml-2 font-medium">Configure Build</span>
          </div>
        </div>
      </div>

      <!-- Step 1: Connect GitHub -->
      <div v-if="step === 1" class="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6">
        <h2 class="text-xl font-semibold text-slate-900 dark:text-white mb-4">Connect GitHub Account</h2>
        
        <!-- Existing providers -->
        <div v-if="vcsProviders.length > 0" class="mb-6">
          <h3 class="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Connected Accounts</h3>
          <div class="space-y-2">
            <div v-for="provider in vcsProviders" :key="provider.id" 
                 class="flex items-center justify-between p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
              <div class="flex items-center space-x-3">
                <svg class="w-6 h-6 text-slate-700 dark:text-slate-300" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                </svg>
                <div>
                  <div class="font-medium text-slate-900 dark:text-white">{{ provider.name }}</div>
                  <div class="text-sm text-slate-500">{{ provider.username }} · {{ provider.type }}</div>
                </div>
              </div>
              <button @click="useProvider(provider)" 
                      class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition">
                Use This Account
              </button>
            </div>
          </div>
        </div>

        <!-- Add new provider -->
        <div class="border-t border-slate-200 dark:border-slate-700 pt-6">
          <h3 class="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Add New Account</h3>
          <form @submit.prevent="connectGitHub" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Provider Name</label>
              <input v-model="newProvider.name" type="text" required
                     placeholder="e.g., github-main"
                     class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">GitHub Personal Access Token</label>
              <input v-model="newProvider.access_token" type="password" required
                     placeholder="ghp_xxxxxxxxxxxx"
                     class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white">
              <p class="mt-1 text-xs text-slate-500">
                <a href="https://github.com/settings/tokens/new" target="_blank" class="text-blue-600 hover:underline">Generate a new token</a> 
                with 'repo' scope
              </p>
            </div>
            <div v-if="error" class="text-sm text-red-600 dark:text-red-400">{{ error }}</div>
            <button type="submit" :disabled="loading"
                    class="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-lg font-medium transition">
              <span v-if="loading">Connecting...</span>
              <span v-else>Connect GitHub Account</span>
            </button>
          </form>
        </div>
      </div>

      <!-- Step 2: Select Repository -->
      <div v-if="step === 2" class="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-slate-900 dark:text-white">Select Repository</h2>
          <button @click="step = 1" class="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900">
            ← Change Account
          </button>
        </div>

        <!-- Search -->
        <div class="mb-4">
          <input v-model="searchQuery" type="text" placeholder="Search repositories..."
                 class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white">
        </div>

        <!-- Repository list -->
        <div v-if="loading" class="text-center py-8 text-slate-500">Loading repositories...</div>
        <div v-else class="space-y-2 max-h-96 overflow-y-auto">
          <div v-for="repo in filteredRepositories" :key="repo.id"
               @click="selectRepository(repo)"
               class="p-4 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-blue-500 cursor-pointer transition">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <div class="font-medium text-slate-900 dark:text-white">{{ repo.full_name }}</div>
                <div class="text-sm text-slate-500 mt-1">{{ repo.description || 'No description' }}</div>
                <div class="flex items-center space-x-4 mt-2 text-xs text-slate-500">
                  <span v-if="repo.language" class="flex items-center">
                    <span class="w-3 h-3 rounded-full mr-1" :style="{ backgroundColor: getLanguageColor(repo.language) }"></span>
                    {{ repo.language }}
                  </span>
                  <span>{{ repo.default_branch }}</span>
                  <span v-if="repo.private" class="text-orange-600">Private</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 3: Configure Build -->
      <div v-if="step === 3" class="bg-white dark:bg-slate-900 rounded-lg shadow-sm border border-slate-200 dark:border-slate-800 p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-slate-900 dark:text-white">Configure Build</h2>
          <button @click="step = 2" class="text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900">
            ← Change Repository
          </button>
        </div>

        <div class="mb-6 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
          <div class="text-sm text-slate-600 dark:text-slate-400">Selected Repository</div>
          <div class="text-lg font-medium text-slate-900 dark:text-white">{{ selectedRepository?.full_name }}</div>
        </div>

        <form @submit.prevent="createBuild" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Build Name</label>
            <input v-model="buildConfig.name" type="text" required
                   placeholder="my-app-build"
                   class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white">
            <p class="mt-1 text-xs text-slate-500">Unique identifier for this build</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Image Tag</label>
            <input v-model="buildConfig.image_tag" type="text" required
                   placeholder="harbor.local:30002/library/my-app:latest"
                   class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white">
            <p class="mt-1 text-xs text-slate-500">Where to push the built image</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Branch</label>
            <input v-model="buildConfig.branch" type="text" required
                   :placeholder="selectedRepository?.default_branch || 'main'"
                   class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white">
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Sub Path (Optional)</label>
            <input v-model="buildConfig.sub_path" type="text"
                   placeholder="apps/backend"
                   class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white">
            <p class="mt-1 text-xs text-slate-500">For monorepos, specify the path to the application</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Builder</label>
            <select v-model="buildConfig.builder_name"
                    class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-slate-800 dark:text-white">
              <option value="default">default</option>
            </select>
          </div>

          <div v-if="error" class="text-sm text-red-600 dark:text-red-400">{{ error }}</div>

          <button type="submit" :disabled="loading"
                  class="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-lg font-medium transition">
            <span v-if="loading">Creating Build...</span>
            <span v-else>Create Build</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import flowsApi from '../services/flowsApi'

const router = useRouter()

const step = ref(1)
const loading = ref(false)
const error = ref('')

// Step 1: VCS Provider
const vcsProviders = ref([])
const newProvider = ref({
  name: '',
  type: 'github',
  access_token: ''
})
const selectedProvider = ref(null)

// Step 2: Repository Selection
const repositories = ref([])
const searchQuery = ref('')
const selectedRepository = ref(null)

// Step 3: Build Configuration
const buildConfig = ref({
  name: '',
  image_tag: '',
  branch: 'main',
  sub_path: '',
  builder_name: 'default',
})

const filteredRepositories = computed(() => {
  if (!searchQuery.value) return repositories.value
  const query = searchQuery.value.toLowerCase()
  return repositories.value.filter(repo => 
    repo.full_name.toLowerCase().includes(query) ||
    repo.description?.toLowerCase().includes(query)
  )
})

onMounted(async () => {
  await loadVCSProviders()
})

async function loadVCSProviders() {
  try {
    vcsProviders.value = await flowsApi.listVCSProviders()
  } catch (err) {
    console.error('Failed to load VCS providers:', err)
  }
}

async function connectGitHub() {
  loading.value = true
  error.value = ''
  try {
    const provider = await flowsApi.createVCSProvider(newProvider.value)
    vcsProviders.value.push(provider)
    selectedProvider.value = provider
    await loadRepositories(provider.id)
    step.value = 2
  } catch (err) {
    error.value = err.message || 'Failed to connect GitHub account'
  } finally {
    loading.value = false
  }
}

async function useProvider(provider) {
  selectedProvider.value = provider
  await loadRepositories(provider.id)
  step.value = 2
}

async function loadRepositories(providerId) {
  loading.value = true
  try {
    repositories.value = await flowsApi.browseRepositories(providerId)
  } catch (err) {
    error.value = 'Failed to load repositories'
    console.error(err)
  } finally {
    loading.value = false
  }
}

async function selectRepository(repo) {
  selectedRepository.value = repo
  
  // Import the repository first
  try {
    loading.value = true
    const importedRepo = await flowsApi.importRepository({
      provider_id: selectedProvider.value.id,
      external_id: String(repo.id),
      full_name: repo.full_name
    })
    
    // Set default values for build config
    buildConfig.value.branch = repo.default_branch || 'main'
    buildConfig.value.name = repo.name.replace(/[^a-z0-9-]/gi, '-').toLowerCase()
    buildConfig.value.image_tag = `harbor.local:30002/library/${buildConfig.value.name}:latest`
    
    // Store the imported repo ID
    selectedRepository.value.imported_id = importedRepo.id
    
    step.value = 3
  } catch (err) {
    error.value = 'Failed to import repository'
    console.error(err)
  } finally {
    loading.value = false
  }
}

async function createBuild() {
  loading.value = true
  error.value = ''
  try {
    const build = await flowsApi.createBuild({
      repository_id: selectedRepository.value.imported_id,
      ...buildConfig.value
    })
    
    // Navigate to builds page
    router.push({ name: 'Builds' })
  } catch (err) {
    error.value = err.message || 'Failed to create build'
  } finally {
    loading.value = false
  }
}

function getLanguageColor(language) {
  const colors = {
    JavaScript: '#f1e05a',
    TypeScript: '#2b7489',
    Python: '#3572A5',
    Java: '#b07219',
    Go: '#00ADD8',
    Ruby: '#701516',
    PHP: '#4F5D95',
    C: '#555555',
    'C++': '#f34b7d',
    'C#': '#178600',
  }
  return colors[language] || '#858585'
}
</script>
