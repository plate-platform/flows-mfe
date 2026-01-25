<template>
  <span :class="statusClasses">
    <span v-if="showDot" :class="dotClasses" />
    {{ label }}
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    required: true
  },
  showDot: {
    type: Boolean,
    default: true
  }
})

const statusConfig = {
  // Run statuses
  pending: { label: 'Pending', variant: 'warning', dot: 'bg-amber-500' },
  running: { label: 'Running', variant: 'info', dot: 'bg-blue-500 animate-pulse' },
  succeeded: { label: 'Succeeded', variant: 'success', dot: 'bg-emerald-500' },
  failed: { label: 'Failed', variant: 'danger', dot: 'bg-red-500' },
  cancelled: { label: 'Cancelled', variant: 'default', dot: 'bg-slate-500' },
  
  // Pipeline statuses
  active: { label: 'Active', variant: 'success', dot: 'bg-emerald-500' },
  disabled: { label: 'Disabled', variant: 'default', dot: 'bg-slate-500' },
  paused: { label: 'Paused', variant: 'warning', dot: 'bg-amber-500' },
  
  // Generic
  success: { label: 'Success', variant: 'success', dot: 'bg-emerald-500' },
  error: { label: 'Error', variant: 'danger', dot: 'bg-red-500' },
  warning: { label: 'Warning', variant: 'warning', dot: 'bg-amber-500' },
  info: { label: 'Info', variant: 'info', dot: 'bg-blue-500' }
}

const config = computed(() => {
  const normalizedStatus = props.status?.toLowerCase() || 'pending'
  return statusConfig[normalizedStatus] || { label: props.status, variant: 'default', dot: 'bg-slate-500' }
})

const label = computed(() => config.value.label)

const statusClasses = computed(() => {
  const variants = {
    default: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
    primary: 'bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300',
    success: 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300',
    warning: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300',
    danger: 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300',
    info: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300'
  }
  
  return `inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full ${variants[config.value.variant]}`
})

const dotClasses = computed(() => `w-1.5 h-1.5 rounded-full ${config.value.dot}`)
</script>
