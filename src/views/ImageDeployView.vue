<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Deploy Container Image</h1>
        <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Deploy a Docker container image directly to Kubernetes using Helm
        </p>
      </div>
    </div>

    <!-- Deployment Form -->
    <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div class="p-6 space-y-6">
        <form @submit.prevent="handleDeploy" class="space-y-6">
          <!-- Basic Information -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold text-slate-900 dark:text-white">Basic Information</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Deployment Name *
                </label>
                <input
                  v-model="form.name"
                  type="text"
                  required
                  placeholder="my-app"
                  class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
                <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">Used as Helm release name</p>
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Namespace *
                </label>
                <select
                  v-model="form.namespace"
                  required
                  class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                >
                  <option value="default">default</option>
                  <option value="dev">dev</option>
                  <option value="staging">staging</option>
                  <option value="production">production</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Container Configuration -->
          <div class="space-y-4">
            <h3 class="text-lg font-semibold text-slate-900 dark:text-white">Container Configuration</h3>
            
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Container Image *
              </label>
              <input
                v-model="form.image"
                type="text"
                required
                placeholder="nginx:latest or doeling/shipping-service:latest"
                class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              />
              <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Full image reference (e.g., nginx:latest, doeling/myapp:v1.0)
              </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Container Port *
                </label>
                <input
                  v-model.number="form.port"
                  type="number"
                  required
                  placeholder="8080"
                  class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Replicas
                </label>
                <input
                  v-model.number="form.replicas"
                  type="number"
                  min="1"
                  max="10"
                  placeholder="1"
                  class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <!-- Ingress Configuration -->
          <div class="space-y-4">
            <div class="flex items-center gap-2">
              <h3 class="text-lg font-semibold text-slate-900 dark:text-white">Ingress</h3>
              <label class="relative inline-flex items-center cursor-pointer">
                <input
                  v-model="form.enableIngress"
                  type="checkbox"
                  class="sr-only peer"
                />
                <div class="w-11 h-6 bg-slate-300 dark:bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-300 dark:peer-focus:ring-cyan-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
              </label>
            </div>

            <div v-if="form.enableIngress">
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Hostname
              </label>
              <input
                v-model="form.ingress_host"
                type="text"
                placeholder="myapp.konsolit.org"
                class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              />
              <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">
                The domain where your app will be accessible
              </p>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              @click="handleReset"
              class="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Reset
            </button>
            <button
              type="submit"
              :disabled="isDeploying"
              class="px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg font-medium hover:from-cyan-600 hover:to-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-cyan-500/30"
            >
              <span v-if="!isDeploying">Deploy Application</span>
              <span v-else class="flex items-center gap-2">
                <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Deploying...
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Success/Error Messages -->
    <div v-if="message" class="rounded-lg p-4" :class="message.type === 'success' ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'">
      <div class="flex items-start gap-3">
        <svg v-if="message.type === 'success'" class="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
        </svg>
        <svg v-else class="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
        </svg>
        <div class="flex-1">
          <p class="font-medium" :class="message.type === 'success' ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'">
            {{ message.title }}
          </p>
          <p class="mt-1 text-sm" :class="message.type === 'success' ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'">
            {{ message.text }}
          </p>
        </div>
      </div>
    </div>

    <!-- Recent Deployments -->
    <div v-if="recentDeployments.length > 0" class="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
        <h3 class="text-lg font-semibold text-slate-900 dark:text-white">Recent Deployments</h3>
      </div>
      <div class="divide-y divide-slate-200 dark:divide-slate-700">
        <div v-for="deployment in recentDeployments" :key="deployment.name" class="px-6 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
          <div class="flex items-center justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-3">
                <h4 class="font-medium text-slate-900 dark:text-white">{{ deployment.name }}</h4>
                <span class="px-2 py-0.5 text-xs font-medium rounded-full" :class="deployment.status === 'deployed' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300'">
                  {{ deployment.status }}
                </span>
              </div>
              <div class="mt-1 flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
                <span>{{ deployment.image }}</span>
                <span>•</span>
                <span>{{ deployment.namespace }}</span>
                <span v-if="deployment.ingress_host">•</span>
                <a v-if="deployment.ingress_host" :href="`https://${deployment.ingress_host}`" target="_blank" class="text-cyan-600 dark:text-cyan-400 hover:underline">
                  {{ deployment.ingress_host }}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const form = reactive({
  name: '',
  namespace: 'default',
  image: '',
  port: 8080,
  replicas: 1,
  enableIngress: false,
  ingress_host: ''
})

const isDeploying = ref(false)
const message = ref(null)
const recentDeployments = ref([])

async function handleDeploy() {
  isDeploying.value = true
  message.value = null

  try {
    const token = window.__PLATE_AUTH_TOKEN__ || localStorage.getItem('plate_auth_token')
    
    const payload = {
      name: form.name,
      namespace: form.namespace,
      image: form.image,
      port: form.port,
      replicas: form.replicas || 1
    }

    if (form.enableIngress && form.ingress_host) {
      payload.ingress_host = form.ingress_host
    }

    const response = await fetch('http://localhost:8088/api/v1/deploy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || error.message || 'Deployment failed')
    }

    const result = await response.json()
    
    message.value = {
      type: 'success',
      title: 'Deployment successful!',
      text: `${form.name} has been deployed to ${form.namespace}${form.ingress_host ? ` at https://${form.ingress_host}` : ''}`
    }

    // Add to recent deployments
    recentDeployments.value.unshift({
      name: form.name,
      namespace: form.namespace,
      image: form.image,
      ingress_host: form.ingress_host,
      status: 'deployed'
    })

    // Reset form
    handleReset()

  } catch (error) {
    console.error('Deployment error:', error)
    message.value = {
      type: 'error',
      title: 'Deployment failed',
      text: error.message || 'An unexpected error occurred'
    }
  } finally {
    isDeploying.value = false
  }
}

function handleReset() {
  form.name = ''
  form.namespace = 'default'
  form.image = ''
  form.port = 8080
  form.replicas = 1
  form.enableIngress = false
  form.ingress_host = ''
}
</script>
