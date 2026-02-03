<script setup lang="ts">
import { useSettingsStore } from '@/stores'

const settingsStore = useSettingsStore()

type TabId = 'dashboard' | 'exercises' | 'all-exercises' | 'sessions' | 'animation' | 'debug'

const tabs: { id: TabId; label: string }[] = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'exercises', label: 'Exercises' },
  { id: 'all-exercises', label: 'All Exercises' },
  { id: 'sessions', label: 'Sessions' },
  { id: 'animation', label: '3D View' },
  { id: 'debug', label: 'Parser Debug' },
]

function setTab(tabId: TabId) {
  settingsStore.setActiveTab(tabId)
}
</script>

<template>
  <nav class="tab-navigation">
    <button
      v-for="tab in tabs"
      :key="tab.id"
      :class="['tab-btn', { active: settingsStore.activeTab === tab.id }]"
      @click="setTab(tab.id)"
    >
      {{ tab.label }}
    </button>
  </nav>
</template>

<style scoped>
.tab-navigation {
  display: flex;
  gap: 0.25rem;
  padding: 0.5rem 1rem;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
}

.tab-btn {
  padding: 0.5rem 1rem;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.15s ease;
}

.tab-btn:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.tab-btn.active {
  background: var(--accent-color);
  color: white;
}
</style>
