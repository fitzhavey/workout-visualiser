<script setup lang="ts">
import { onMounted } from 'vue'
import { useSettingsStore } from '@/stores'
import LogInput from '@/components/LogInput.vue'
import TabNavigation from '@/components/TabNavigation.vue'
import DashboardView from '@/components/DashboardView.vue'
import ExercisesView from '@/components/ExercisesView.vue'
import SessionsView from '@/components/SessionsView.vue'
import ParserDebugView from '@/components/ParserDebugView.vue'
import AllExercisesView from '@/components/AllExercisesView.vue'
import AnimationView from '@/components/AnimationView.vue'
import ConfigPanel from '@/components/ConfigPanel.vue'

const settingsStore = useSettingsStore()

// Initialize config on app mount
onMounted(async () => {
  await settingsStore.initConfig()
})
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1>Workout Visualiser</h1>
      <ConfigPanel />
    </header>
    
    <LogInput />
    <TabNavigation />
    
    <main class="app-content">
      <DashboardView v-if="settingsStore.activeTab === 'dashboard'" />
      <ExercisesView v-if="settingsStore.activeTab === 'exercises'" />
      <AllExercisesView v-if="settingsStore.activeTab === 'all-exercises'" />
      <SessionsView v-if="settingsStore.activeTab === 'sessions'" />
      <AnimationView v-if="settingsStore.activeTab === 'animation'" />
      <ParserDebugView v-if="settingsStore.activeTab === 'debug'" />
    </main>
  </div>
</template>

<style>
:root {
  /* Dark theme colors */
  --bg-primary: #1a1a1a;
  --bg-secondary: #242424;
  --bg-tertiary: #2d2d2d;
  --bg-hover: #363636;
  
  --text-primary: #e0e0e0;
  --text-secondary: #a0a0a0;
  --text-muted: #6b7280;
  
  --border-color: #3d3d3d;
  
  --accent-color: #4f9eff;
  --accent-color-hover: #3d8beb;
  --accent-color-alpha: rgba(79, 158, 255, 0.2);
  
  --success-bg: rgba(16, 185, 129, 0.1);
  --success-color: #10b981;
  
  --warning-bg: rgba(245, 158, 11, 0.1);
  --warning-color: #f59e0b;
  
  --error-bg: rgba(239, 68, 68, 0.1);
  --error-color: #ef4444;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  line-height: 1.5;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
}

.app-header h1 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-primary);
}

.app-content {
  flex: 1;
  overflow-y: auto;
}

/* Scrollbar styling */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: var(--bg-secondary);
}

::-webkit-scrollbar-thumb {
  background: var(--bg-tertiary);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--bg-hover);
}
</style>
