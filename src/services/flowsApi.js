/**
 * Flows API Service
 * 
 * Handles pipelines, workflows, and runs management.
 * Routes to the flows service (port 8086).
 */

const FLOWS_API_BASE = 'http://localhost:8086/api/v1'

/**
 * Get the authentication token from the shell or localStorage
 */
function getAuthToken() {
  // Check for shell-provided token first (when embedded)
  if (window.__PLATE_AUTH_TOKEN__) {
    return window.__PLATE_AUTH_TOKEN__
  }
  // Fall back to localStorage (standalone mode)
  return localStorage.getItem('plate_auth_token')
}

/**
 * Make an authenticated API request
 */
async function apiRequest(method, path, data = null) {
  const token = getAuthToken()
  
  const headers = {
    'Content-Type': 'application/json',
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  const config = {
    method,
    headers,
  }
  
  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    config.body = JSON.stringify(data)
  }
  
  const url = `${FLOWS_API_BASE}${path}`
  
  try {
    const response = await fetch(url, config)
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.message || errorData.error || `HTTP ${response.status}`)
    }
    
    // Handle 204 No Content
    if (response.status === 204) {
      return null
    }
    
    return await response.json()
  } catch (error) {
    console.error(`[Flows API] ${method} ${path} failed:`, error)
    throw error
  }
}

/**
 * Flows API client
 */
export const flowsApi = {
  // Pipeline management
  listPipelines: (projectId) => {
    const params = projectId ? `?project_id=${projectId}` : ''
    return apiRequest('GET', `/pipelines${params}`)
  },
  
  getPipeline: (id) => apiRequest('GET', `/pipelines/${id}`),
  
  createPipeline: (data) => apiRequest('POST', '/pipelines', data),
  
  updatePipeline: (id, data) => apiRequest('PUT', `/pipelines/${id}`, data),
  
  deletePipeline: (id) => apiRequest('DELETE', `/pipelines/${id}`),

  // Workflow management
  listWorkflows: (pipelineId) => {
    const params = pipelineId ? `?pipeline_id=${pipelineId}` : ''
    return apiRequest('GET', `/workflows${params}`)
  },
  
  getWorkflow: (id) => apiRequest('GET', `/workflows/${id}`),
  
  createWorkflow: (data) => apiRequest('POST', '/workflows', data),
  
  triggerWorkflow: (id, trigger = 'manual', metadata = {}) => 
    apiRequest('POST', `/workflows/${id}/run`, { trigger, metadata }),

  // Workflow runs
  listRuns: (workflowId) => {
    const params = workflowId ? `?workflow_id=${workflowId}` : ''
    return apiRequest('GET', `/runs${params}`)
  },
  
  getRun: (id) => apiRequest('GET', `/runs/${id}`),
  
  cancelRun: (id) => apiRequest('POST', `/runs/${id}/cancel`),

  // Stats (may need to be implemented on backend)
  getStats: async () => {
    try {
      const [pipelines, runs] = await Promise.all([
        apiRequest('GET', '/pipelines').catch(() => []),
        apiRequest('GET', '/runs').catch(() => [])
      ])
      
      const pipelineList = Array.isArray(pipelines) ? pipelines : []
      const runList = Array.isArray(runs) ? runs : []
      const successfulRuns = runList.filter(r => r.status === 'succeeded').length
      const failedRuns = runList.filter(r => r.status === 'failed').length
      
      return {
        total_pipelines: pipelineList.length,
        total_runs: runList.length,
        successful_runs: successfulRuns,
        failed_runs: failedRuns,
        success_rate: runList.length > 0 ? Math.round((successfulRuns / runList.length) * 100) : 0,
        active_pipelines: pipelineList.filter(p => p.status !== 'disabled').length
      }
    } catch (error) {
      console.error('[Flows API] Failed to get stats:', error)
      return {
        total_pipelines: 0,
        total_runs: 0,
        successful_runs: 0,
        failed_runs: 0,
        success_rate: 0,
        active_pipelines: 0
      }
    }
  },

  // Generic CRUD operations
  get: (path) => apiRequest('GET', path),
  post: (path, data) => apiRequest('POST', path, data),
  put: (path, data) => apiRequest('PUT', path, data),
  delete: (path) => apiRequest('DELETE', path),
  patch: (path, data) => apiRequest('PATCH', path, data),

  // VCS Provider operations
  listVCSProviders: () => apiRequest('GET', '/vcs-providers'),
  createVCSProvider: (data) => apiRequest('POST', '/vcs-providers', data),
  deleteVCSProvider: (id) => apiRequest('DELETE', `/vcs-providers/${id}`),

  // Repository operations
  browseRepositories: (providerId) => apiRequest('GET', `/repositories/browse?provider_id=${providerId}`),
  listRepositories: (providerId) => {
    const params = providerId ? `?provider_id=${providerId}` : ''
    return apiRequest('GET', `/repositories${params}`)
  },
  importRepository: (data) => apiRequest('POST', '/repositories', data),
  deleteRepository: (id) => apiRequest('DELETE', `/repositories/${id}`),

  // Build operations
  listBuilds: (repositoryId) => {
    const params = repositoryId ? `?repository_id=${repositoryId}` : ''
    return apiRequest('GET', `/builds${params}`)
  },
  getBuild: (id) => apiRequest('GET', `/builds/${id}`),
  createBuild: (data) => apiRequest('POST', '/builds', data),
  triggerBuild: (id) => apiRequest('POST', `/builds/${id}/trigger`),
  deleteBuild: (id) => apiRequest('DELETE', `/builds/${id}`),
  syncBuilds: () => apiRequest('POST', '/builds/sync'),

  // Available apps (for Workloads integration)
  listAvailableApps: () => apiRequest('GET', '/available-apps'),
}

export default flowsApi
