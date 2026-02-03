<script setup lang="ts">
import { computed } from 'vue'
import { useLogStore } from '@/stores'

const logStore = useLogStore()

// Group warnings by type
const warningsByType = computed(() => {
  const groups: Record<string, typeof logStore.warnings> = {}
  
  for (const warning of logStore.warnings) {
    if (!groups[warning.type]) {
      groups[warning.type] = []
    }
    groups[warning.type].push(warning)
  }
  
  return groups
})

const warningTypes = computed(() => Object.keys(warningsByType.value))

// Parse statistics
const stats = computed(() => ({
  totalSessions: logStore.sessions.length,
  totalEntries: logStore.allEntries.length,
  totalWarnings: logStore.warnings.length,
  unmappedLines: logStore.unmappedLines.length,
  uniqueExercises: logStore.uniqueExercises.length,
  uniqueGroups: logStore.uniqueGroups.length,
}))

// Exercise normalization preview
const normalizationPreview = computed(() => {
  return logStore.uniqueExercises.slice(0, 20)
})
</script>

<template>
  <div class="parser-debug-view">
    <div v-if="!logStore.isParsed" class="empty-state">
      <p>Parse your gym log to see debug information.</p>
    </div>
    
    <template v-else>
      <!-- Parse Statistics -->
      <section class="debug-section">
        <h3>Parse Statistics</h3>
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-value">{{ stats.totalSessions }}</span>
            <span class="stat-label">Sessions</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ stats.totalEntries }}</span>
            <span class="stat-label">Entries</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ stats.uniqueExercises }}</span>
            <span class="stat-label">Unique Exercises</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ stats.uniqueGroups }}</span>
            <span class="stat-label">Exercise Groups</span>
          </div>
          <div class="stat-item" :class="{ warning: stats.totalWarnings > 0 }">
            <span class="stat-value">{{ stats.totalWarnings }}</span>
            <span class="stat-label">Warnings</span>
          </div>
          <div class="stat-item" :class="{ warning: stats.unmappedLines > 0 }">
            <span class="stat-value">{{ stats.unmappedLines }}</span>
            <span class="stat-label">Unmapped Lines</span>
          </div>
        </div>
      </section>
      
      <!-- Warnings -->
      <section class="debug-section" v-if="logStore.warnings.length > 0">
        <h3>Parse Warnings</h3>
        <div v-for="type in warningTypes" :key="type" class="warning-group">
          <h4>{{ type }} ({{ warningsByType[type].length }})</h4>
          <ul class="warning-list">
            <li v-for="(warning, idx) in warningsByType[type]" :key="idx" class="warning-item">
              <span class="warning-message">{{ warning.message }}</span>
              <span v-if="warning.line" class="warning-line">"{{ warning.line }}"</span>
              <span v-if="warning.lineNumber" class="warning-lineno">Line {{ warning.lineNumber }}</span>
            </li>
          </ul>
        </div>
      </section>
      
      <!-- Unmapped Lines -->
      <section class="debug-section" v-if="logStore.unmappedLines.length > 0">
        <h3>Unmapped Lines</h3>
        <p class="section-description">These lines appeared before any session header and were not processed:</p>
        <ul class="unmapped-list">
          <li v-for="(line, idx) in logStore.unmappedLines" :key="idx">
            {{ line }}
          </li>
        </ul>
      </section>
      
      <!-- Exercise Normalization -->
      <section class="debug-section">
        <h3>Exercise Normalization</h3>
        <p class="section-description">Shows how exercise names were normalized (first 20):</p>
        <table class="normalization-table">
          <thead>
            <tr>
              <th>Raw Name</th>
              <th>Canonical Name</th>
              <th>Group Key</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ex in normalizationPreview" :key="ex.canonicalName">
              <td>{{ ex.rawName }}</td>
              <td>{{ ex.canonicalName }}</td>
              <td>{{ ex.groupKey }}</td>
            </tr>
          </tbody>
        </table>
      </section>
      
      <!-- Success Message -->
      <section class="debug-section" v-if="logStore.warnings.length === 0 && logStore.unmappedLines.length === 0">
        <div class="success-message">
          Parse completed successfully with no warnings!
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.parser-debug-view {
  padding: 1rem;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: var(--text-secondary);
}

.debug-section {
  background: var(--bg-secondary);
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.debug-section h3 {
  margin: 0 0 1rem 0;
  font-size: 1rem;
  color: var(--text-primary);
}

.section-description {
  margin: 0 0 0.75rem 0;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.75rem;
  background: var(--bg-tertiary);
  border-radius: 6px;
}

.stat-item.warning .stat-value {
  color: var(--warning-color);
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text-secondary);
  text-transform: uppercase;
  margin-top: 0.25rem;
}

.warning-group {
  margin-bottom: 1rem;
}

.warning-group:last-child {
  margin-bottom: 0;
}

.warning-group h4 {
  margin: 0 0 0.5rem 0;
  font-size: 0.875rem;
  color: var(--warning-color);
  text-transform: capitalize;
}

.warning-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.warning-item {
  padding: 0.5rem;
  background: var(--bg-tertiary);
  border-radius: 4px;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
}

.warning-item:last-child {
  margin-bottom: 0;
}

.warning-message {
  display: block;
  color: var(--text-primary);
}

.warning-line {
  display: block;
  margin-top: 0.25rem;
  color: var(--text-muted);
  font-family: monospace;
  font-size: 0.8125rem;
}

.warning-lineno {
  display: inline-block;
  margin-top: 0.25rem;
  margin-left: 0.5rem;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.unmapped-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.unmapped-list li {
  padding: 0.5rem;
  background: var(--bg-tertiary);
  border-radius: 4px;
  margin-bottom: 0.25rem;
  font-family: monospace;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.normalization-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.normalization-table th,
.normalization-table td {
  padding: 0.5rem 0.75rem;
  text-align: left;
  border-bottom: 1px solid var(--border-color);
}

.normalization-table th {
  font-weight: 500;
  color: var(--text-secondary);
  font-size: 0.75rem;
  text-transform: uppercase;
}

.normalization-table td {
  color: var(--text-primary);
  font-family: monospace;
}

.normalization-table tbody tr:hover {
  background: var(--bg-hover);
}

.success-message {
  padding: 1rem;
  background: var(--success-bg);
  color: var(--success-color);
  border-radius: 6px;
  text-align: center;
  font-weight: 500;
}
</style>
