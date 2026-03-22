<template>
  <TokenGate>
    <div class="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors">
      <!-- Standalone Navigation (only when not embedded in shell) -->
      <nav v-if="!isEmbedded" class="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex items-center justify-between h-16">
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21m-9-1.5h10.5a2.25 2.25 0 002.25-2.25V6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 6.75v10.5a2.25 2.25 0 002.25 2.25zm.75-12h9v9h-9v-9z" />
                </svg>
              </div>
              <span class="text-lg font-bold text-slate-900 dark:text-white">Plate Flows</span>
            </div>
            <div class="flex items-center gap-6">
              <router-link
                v-for="link in navLinks"
                :key="link.path"
                :to="link.path"
                class="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                active-class="!text-cyan-600 dark:!text-cyan-400"
              >
                {{ link.name }}
              </router-link>
              <button
                @click="logout"
                class="text-sm font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <!-- Main Content -->
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <router-view />
      </main>
    </div>
  </TokenGate>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import TokenGate from './components/TokenGate.vue'

const isEmbedded = ref(false)

// Check if running inside shell iframe
onMounted(() => {
  // Check if in iframe (most reliable way)
  const inIframe = window.self !== window.top
  isEmbedded.value = inIframe || window.__PLATE_SHELL__ === true
  
  console.log('[Flows MFE] Embedded check:', {
    inIframe,
    hasShellFlag: window.__PLATE_SHELL__ === true,
    isEmbedded: isEmbedded.value
  })
  
  // Listen for shell indicator via postMessage
  window.addEventListener('message', (event) => {
    if (event.data?.type === 'plate:auth:token' || event.data?.type === 'plate:shell:init') {
      isEmbedded.value = true
    }
  })
})

const navLinks = [
  { name: 'Builds', path: '/builds' },
  { name: 'Deploy Image', path: '/deploy-image' },
  { name: 'Create Flow', path: '/import' }
]

function logout() {
  localStorage.removeItem('plate_auth_token')
  window.__PLATE_AUTH_TOKEN__ = null
  window.location.reload()
}
</script>

<style>
@import './style.css';
</style>
