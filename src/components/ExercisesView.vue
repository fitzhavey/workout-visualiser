<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useLogStore, useSettingsStore } from '@/stores'
import { formatWork, formatVolume } from '@/calculator'
import LineChart from './charts/LineChart.vue'
import BarChart from './charts/BarChart.vue'

const logStore = useLogStore()
const settingsStore = useSettingsStore()

// Local selection state
const selectedExercise = computed({
  get: () => logStore.selectedExercise,
  set: (value: string | null) => logStore.setSelectedExercise(value),
})

// Metrics for selected exercise
const metrics = computed(() => logStore.selectedExerciseMetrics)

// Chart data
const topWeightData = computed(() => {
  if (!metrics.value) return []
  return metrics.value.sessions
    .filter(s => s.topSetWeight > 0)
    .map(s => ({
      date: s.date,
      value: s.topSetWeight,
    }))
})

const totalRepsData = computed(() => {
  if (!metrics.value) return []
  return metrics.value.sessions.map(s => ({
    label: s.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    value: s.totalReps,
  }))
})

const workData = computed(() => {
  if (!metrics.value) return []
  return metrics.value.sessions
    .filter(s => s.workJoules > 0)
    .map(s => ({
      date: s.date,
      value: s.workJoules,
    }))
})

const volumeData = computed(() => {
  if (!metrics.value) return []
  return metrics.value.sessions
    .filter(s => s.volume > 0)
    .map(s => ({
      date: s.date,
      value: s.volume,
    }))
})

// Has meaningful data checks
const hasTopWeightData = computed(() => topWeightData.value.length > 0)
const hasWorkData = computed(() => workData.value.length > 0)
const hasVolumeData = computed(() => volumeData.value.length > 0)
</script>

<template>
  <div class="exercises-view">
    <div v-if="!logStore.isParsed" class="empty-state">
      <p>Parse your gym log to analyze exercises.</p>
    </div>
    
    <template v-else-if="logStore.uniqueExercises.length > 0">
      <!-- Exercise Selector -->
      <div class="exercise-selector">
        <label for="exercise-select">Select Exercise:</label>
        <select id="exercise-select" v-model="selectedExercise">
          <option v-for="ex in logStore.uniqueExercises" :key="ex.canonicalName" :value="ex.canonicalName">
            {{ ex.canonicalName }} ({{ ex.groupKey }})
          </option>
        </select>
      </div>
      
      <template v-if="metrics">
        <div class="exercise-info">
          <span class="exercise-name">{{ metrics.canonicalName }}</span>
          <span class="exercise-group">Group: {{ metrics.groupKey }}</span>
          <span class="session-count">{{ metrics.sessions.length }} sessions</span>
        </div>
        
        <div class="charts-grid">
          <div class="chart-card" v-if="hasTopWeightData">
            <LineChart
              title="Top Set Weight Over Time"
              :data="topWeightData"
              yAxisLabel="lbs"
              color="#4f9eff"
              :formatValue="(v) => `${v} lbs`"
            />
          </div>
          
          <div class="chart-card">
            <BarChart
              title="Total Reps per Session"
              :data="totalRepsData"
              yAxisLabel="reps"
              color="#10b981"
              :formatValue="(v) => `${v} reps`"
            />
          </div>
          
          <div class="chart-card" v-if="hasWorkData">
            <LineChart
              title="Work Estimate Over Time"
              :data="workData"
              yAxisLabel="Joules"
              color="#8b5cf6"
              :formatValue="formatWork"
            />
          </div>
          
          <div class="chart-card" v-if="hasVolumeData">
            <LineChart
              title="Volume Over Time"
              :data="volumeData"
              yAxisLabel="lbs × reps"
              color="#f59e0b"
              :formatValue="(v) => formatVolume(v)"
            />
          </div>
        </div>
        
        <!-- Data Table -->
        <div class="data-table-container">
          <h3>Session Data</h3>
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Top Weight</th>
                <th>Total Reps</th>
                <th>Volume</th>
                <th>Work (est.)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="session in metrics.sessions" :key="session.sessionId">
                <td>{{ session.date.toLocaleDateString() }}</td>
                <td>{{ session.topSetWeight > 0 ? `${session.topSetWeight} lbs` : '-' }}</td>
                <td>{{ session.totalReps }}</td>
                <td>{{ session.volume > 0 ? formatVolume(session.volume) : '-' }}</td>
                <td>{{ session.workJoules > 0 ? formatWork(session.workJoules) : '-' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </template>
    
    <div v-else class="empty-state">
      <p>No exercises found in the parsed data.</p>
    </div>
  </div>
</template>

<style scoped>
.exercises-view {
  padding: 1rem;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: var(--text-secondary);
}

.exercise-selector {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding: 1rem;
  background: var(--bg-secondary);
  border-radius: 8px;
}

.exercise-selector label {
  font-weight: 500;
  white-space: nowrap;
}

.exercise-selector select {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 0.875rem;
}

.exercise-info {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
  padding: 0.75rem 1rem;
  background: var(--bg-tertiary);
  border-radius: 6px;
}

.exercise-name {
  font-weight: 600;
  color: var(--text-primary);
}

.exercise-group {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.session-count {
  color: var(--accent-color);
  font-size: 0.875rem;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.chart-card {
  background: var(--bg-secondary);
  border-radius: 8px;
  padding: 1rem;
}

.data-table-container {
  background: var(--bg-secondary);
  border-radius: 8px;
  padding: 1rem;
}

.data-table-container h3 {
  margin: 0 0 1rem 0;
  font-size: 1rem;
  color: var(--text-primary);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.data-table th,
.data-table td {
  padding: 0.5rem 0.75rem;
  text-align: left;
  border-bottom: 1px solid var(--border-color);
}

.data-table th {
  font-weight: 500;
  color: var(--text-secondary);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.data-table td {
  color: var(--text-primary);
}

.data-table tbody tr:hover {
  background: var(--bg-hover);
}
</style>
