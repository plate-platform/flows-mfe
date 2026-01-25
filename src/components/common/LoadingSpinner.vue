<template>
  <div class="flex flex-col items-center justify-center py-12">
    <div class="relative">
      <div class="w-12 h-12 rounded-full border-4 border-slate-200 dark:border-slate-700"></div>
      <div class="absolute top-0 left-0 w-12 h-12 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin"></div>
    </div>
    <p v-if="text" class="mt-4 text-sm text-slate-500 dark:text-slate-400">{{ text }}</p>
  </div>
</template>

<script setup>
defineProps({
  text: {
    type: String,
    default: ''
  }
})
</script>
