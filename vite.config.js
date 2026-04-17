import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import federation from '@originjs/vite-plugin-federation'
import { resolve } from 'path'

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: 'flowsMfe',
      filename: 'remoteEntry.js',
      exposes: {
        './FlowsApp': './src/App.vue',
        './DashboardView': './src/views/DashboardView.vue',
        './PipelinesView': './src/views/PipelinesView.vue',
        './PipelineDetailView': './src/views/PipelineDetailView.vue',
        './RunsView': './src/views/RunsView.vue',
        './RunDetailView': './src/views/RunDetailView.vue',
      },
      shared: ['vue', 'vue-router']
    })
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 3004,
    cors: true,
    hmr: { port: 3004 }
  },
  build: {
    target: 'esnext',
    minify: false,
    cssCodeSplit: false,
    modulePreload: false
  }
})
