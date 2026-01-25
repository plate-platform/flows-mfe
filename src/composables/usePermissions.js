// MFE Permission Composable - Flows Service
// Reads permissions from the shell's window global or computes locally
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

const userPermissions = ref(null)

// Check if a permission matches a pattern (supports wildcards)
function matchPermission(required, userPerm) {
  const reqParts = required.split(':')
  const userParts = userPerm.split(':')
  
  if (reqParts.length !== 3 || userParts.length !== 3) return false
  
  for (let i = 0; i < 3; i++) {
    // User permission can have wildcard
    if (userParts[i] !== '*' && userParts[i] !== reqParts[i]) {
      return false
    }
  }
  return true
}

// Check if user has a specific permission
function checkPermission(required, permissions = []) {
  for (const userPerm of permissions) {
    if (matchPermission(required, userPerm)) {
      return true
    }
  }
  return false
}

// Get current permissions from window global (always fresh)
function getCurrentPermissions() {
  return window.__PLATE_USER_PERMISSIONS__?.permissions || []
}

function getCurrentRoles() {
  return window.__PLATE_USER_PERMISSIONS__?.roles || []
}

export function usePermissions() {
  // Load permissions from local window global (set by main.js postMessage handler)
  function loadPermissions() {
    const localPerms = window.__PLATE_USER_PERMISSIONS__
    if (localPerms) {
      userPermissions.value = localPerms
      console.log('[Flows Permissions] Loaded from window:', localPerms)
    } else {
      console.log('[Flows Permissions] No permissions found yet')
    }
  }

  // Handle permission updates (dispatched from main.js when postMessage received)
  function handlePermissionsUpdated(event) {
    console.log('[Flows Permissions] Received update event:', event.detail)
    userPermissions.value = event.detail
  }

  onMounted(() => {
    loadPermissions()
    // Listen for updates from main.js postMessage handler
    window.addEventListener('plate:permissions:updated', handlePermissionsUpdated)
  })

  onUnmounted(() => {
    window.removeEventListener('plate:permissions:updated', handlePermissionsUpdated)
  })

  // Check if user can perform an action (reactive)
  const can = (permission) => {
    const perms = userPermissions.value?.permissions || []
    return checkPermission(permission, perms)
  }

  // Check if user can perform any of the given actions
  const canAny = (...permissions) => {
    return permissions.some(p => can(p))
  }

  // Check if user has a specific role
  const hasRole = (role) => {
    const roles = userPermissions.value?.roles || []
    return roles.includes(role)
  }

  // Computed: is user an admin (plate or flows)
  const isAdmin = computed(() => {
    const roles = userPermissions.value?.roles || getCurrentRoles()
    return roles.includes('plate:admin') || roles.includes('flows:admin')
  })

  // Computed: is user an editor (plate, flows, or higher)
  const isEditor = computed(() => {
    const roles = userPermissions.value?.roles || getCurrentRoles()
    return roles.includes('plate:admin') || roles.includes('plate:editor') || 
           roles.includes('flows:admin') || roles.includes('flows:editor')
  })

  // Computed: can user create pipelines
  const canCreatePipeline = computed(() => {
    const perms = userPermissions.value?.permissions || getCurrentPermissions()
    const result = checkPermission('flows:pipelines:create', perms)
    console.log('[Flows] canCreatePipeline:', result, 'perms:', perms)
    return result
  })

  // Computed: can user update pipelines
  const canUpdatePipeline = computed(() => {
    const perms = userPermissions.value?.permissions || getCurrentPermissions()
    return checkPermission('flows:pipelines:update', perms)
  })

  // Computed: can user delete pipelines
  const canDeletePipeline = computed(() => {
    const perms = userPermissions.value?.permissions || getCurrentPermissions()
    return checkPermission('flows:pipelines:delete', perms)
  })

  // Computed: can user trigger runs
  const canTriggerRun = computed(() => {
    const perms = userPermissions.value?.permissions || getCurrentPermissions()
    return checkPermission('flows:runs:create', perms)
  })

  return {
    userPermissions,
    can,
    canAny,
    hasRole,
    isAdmin,
    isEditor,
    canCreatePipeline,
    canUpdatePipeline,
    canDeletePipeline,
    canTriggerRun,
    loadPermissions
  }
}
