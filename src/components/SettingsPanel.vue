<script setup lang="ts">
import { ref } from 'vue'
import { useSettingsStore } from '@/stores'
import { getWorkAssumptions } from '@/calculator'

const settingsStore = useSettingsStore()
const showAssumptions = ref(false)

const assumptions = getWorkAssumptions()
</script>

<template>
  <div class="settings-panel">
    <h3>Settings</h3>
    
    <div class="setting-item">
      <label class="checkbox-label">
        <input
          type="checkbox"
          :checked="settingsStore.dbWeightIsPerHand"
          @change="settingsStore.setDbWeightIsPerHand(($event.target as HTMLInputElement).checked)"
        />
        <span>Dumbbell weight is per hand</span>
      </label>
      <p class="setting-description">
        If checked, dumbbell weights are multiplied by 2 for work/volume calculations.
        Most gym logs record the weight per hand (e.g., "35lb dumbbells" means 35lb in each hand = 70lb total).
      </p>
    </div>
    
    <div class="assumptions-section">
      <button 
        class="btn btn-link"
        @click="showAssumptions = !showAssumptions"
      >
        {{ showAssumptions ? 'Hide' : 'Show' }} Work Estimate Assumptions
      </button>
      
      <div v-if="showAssumptions" class="assumptions-list">
        <p class="assumptions-warning">
          <strong>Note:</strong> Work estimates are rough proxies for mechanical work and should NOT be used as accurate calorie or energy expenditure measurements.
        </p>
        <ul>
          <li v-for="(assumption, index) in assumptions" :key="index">
            {{ assumption }}
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-panel {
  padding: 1rem;
  background: var(--bg-secondary);
  border-radius: 8px;
  margin-bottom: 1rem;
}

.settings-panel h3 {
  margin: 0 0 1rem 0;
  font-size: 1rem;
  color: var(--text-primary);
}

.setting-item {
  margin-bottom: 1rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-weight: 500;
}

.checkbox-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.setting-description {
  margin: 0.5rem 0 0 1.75rem;
  font-size: 0.8125rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

.assumptions-section {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border-color);
}

.btn-link {
  background: none;
  border: none;
  color: var(--accent-color);
  font-size: 0.875rem;
  cursor: pointer;
  padding: 0;
  text-decoration: underline;
}

.btn-link:hover {
  color: var(--accent-color-hover);
}

.assumptions-list {
  margin-top: 0.75rem;
  padding: 0.75rem;
  background: var(--bg-tertiary);
  border-radius: 6px;
  font-size: 0.8125rem;
}

.assumptions-warning {
  margin: 0 0 0.75rem 0;
  padding: 0.5rem;
  background: var(--warning-bg);
  color: var(--warning-color);
  border-radius: 4px;
}

.assumptions-list ul {
  margin: 0;
  padding-left: 1.25rem;
}

.assumptions-list li {
  margin-bottom: 0.5rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

.assumptions-list li:last-child {
  margin-bottom: 0;
}
</style>
