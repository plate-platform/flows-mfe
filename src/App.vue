<script setup>
import { ref } from 'vue'

const flows = ref([
  { name: 'CI/CD Pipeline', status: 'Active', executions: 156, success: '94%' },
  { name: 'Data Processing', status: 'Active', executions: 892, success: '98%' },
  { name: 'Backup Workflow', status: 'Scheduled', executions: 45, success: '100%' },
  { name: 'Deployment Flow', status: 'Active', executions: 234, success: '92%' },
])
</script>

<template>
  <div class="flows-container">
    <div class="header">
      <h1>🔄 Flows - Workflow Automation</h1>
      <p>Design and monitor automated workflows</p>
    </div>
    
    <div class="flows-grid">
      <div v-for="flow in flows" :key="flow.name" class="flow-card">
        <h3>{{ flow.name }}</h3>
        <div class="flow-info">
          <div class="info-item">
            <span class="label">Status:</span>
            <span class="status" :class="flow.status.toLowerCase()">{{ flow.status }}</span>
          </div>
          <div class="info-item">
            <span class="label">Executions:</span>
            <span class="value">{{ flow.executions }}</span>
          </div>
          <div class="info-item">
            <span class="label">Success Rate:</span>
            <span class="value">{{ flow.success }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.flows-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  padding: 2rem;
  color: white;
}

.header {
  margin-bottom: 2rem;
}

.header h1 {
  font-size: 2.5rem;
  margin: 0 0 0.5rem 0;
}

.header p {
  font-size: 1.1rem;
  opacity: 0.9;
}

.flows-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.5rem;
}

.flow-card {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.flow-card h3 {
  margin: 0 0 1rem 0;
  font-size: 1.3rem;
}

.flow-info {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-item .label {
  font-size: 0.9rem;
  opacity: 0.8;
}

.info-item .value {
  font-weight: 600;
  font-size: 1.1rem;
}

.status {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.status.active {
  background: rgba(76, 175, 80, 0.9);
}

.status.scheduled {
  background: rgba(255, 152, 0, 0.9);
}
</style>
