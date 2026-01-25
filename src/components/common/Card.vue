<template>
  <div :class="cardClasses">
    <div v-if="$slots.header" class="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
      <slot name="header" />
    </div>
    <div :class="contentClasses">
      <slot />
    </div>
    <div v-if="$slots.footer" class="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
      <slot name="footer" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  hover: {
    type: Boolean,
    default: false
  },
  padding: {
    type: Boolean,
    default: true
  }
})

const cardClasses = computed(() => {
  const base = 'bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl overflow-hidden'
  const hoverClass = props.hover ? 'hover:shadow-lg hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200' : ''
  return `${base} ${hoverClass}`
})

const contentClasses = computed(() => props.padding ? 'p-6' : '')
</script>
