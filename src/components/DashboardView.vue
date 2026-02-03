<script setup lang="ts">
import { computed } from 'vue'
import { useLogStore, useSettingsStore } from '@/stores'
import { formatWork, formatVolume, formatDistance } from '@/calculator'
import LineChart from './charts/LineChart.vue'
import SettingsPanel from './SettingsPanel.vue'

const logStore = useLogStore()
const settingsStore = useSettingsStore()

// Work over time data
const workData = computed(() => {
  return logStore.sessionMetrics.map(m => ({
    date: m.date,
    value: m.totalWorkJoules,
  }))
})

// Volume over time data
const volumeData = computed(() => {
  return logStore.sessionMetrics.map(m => ({
    date: m.date,
    value: m.totalVolume,
  }))
})

// Distance over time data
const distanceData = computed(() => {
  return logStore.sessionMetrics
    .filter(m => m.totalDistanceMeters > 0)
    .map(m => ({
      date: m.date,
      value: m.totalDistanceMeters,
    }))
})

// Summary stats
const totalSessions = computed(() => logStore.sessions.length)
const totalWork = computed(() => {
  return logStore.sessionMetrics.reduce((sum, m) => sum + m.totalWorkJoules, 0)
})
const totalVolume = computed(() => {
  return logStore.sessionMetrics.reduce((sum, m) => sum + m.totalVolume, 0)
})
const totalDistance = computed(() => {
  return logStore.sessionMetrics.reduce((sum, m) => sum + m.totalDistanceMeters, 0)
})

// Check if we have data
const hasData = computed(() => logStore.sessions.length > 0)
const hasDistanceData = computed(() => distanceData.value.length > 0)
</script>

<template>
  <div class="dashboard-view">
    <div v-if="!logStore.isParsed" class="empty-state">
      <p>Paste your gym log above and click "Parse" to see your workout analytics.</p>
      <p class="hint">Or click "Sample" to load example data.</p>
    </div>
    
    <template v-else-if="hasData">
      <SettingsPanel />
      
      <!-- Summary Stats -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-value">{{ totalSessions }}</div>
          <div class="stat-label">Sessions</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ formatWork(totalWork) }}</div>
          <div class="stat-label">Total Work (est.)</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ formatVolume(totalVolume) }}</div>
          <div class="stat-label">Total Volume</div>
        </div>
        <div class="stat-card" v-if="totalDistance > 0">
          <div class="stat-value">{{ formatDistance(totalDistance) }}</div>
          <div class="stat-label">Total Distance</div>
        </div>
      </div>
      
      <!-- Charts -->
      <div class="charts-grid">
        <div class="chart-card">
          <LineChart
            title="Work Estimate per Session"
            :data="workData"
            yAxisLabel="Joules"
            color="#4f9eff"
            :formatValue="formatWork"
          />
        </div>
        
        <div class="chart-card">
          <LineChart
            title="Volume per Session"
            :data="volumeData"
            yAxisLabel="lbs × reps"
            color="#10b981"
            :formatValue="(v) => formatVolume(v)"
          />
        </div>
        
        <div class="chart-card" v-if="hasDistanceData">
          <LineChart
            title="Distance per Session"
            :data="distanceData"
            yAxisLabel="meters"
            color="#f59e0b"
            :formatValue="formatDistance"
          />
        </div>
      </div>
    </template>
    
    <div v-else class="empty-state">
      <p>No workout data found. Check the Parser Debug tab for details.</p>
    </div>
  </div>
</template>

<style scoped>
.dashboard-view {
  padding: 1rem;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: var(--text-secondary);
}

.empty-state p {
  margin: 0.5rem 0;
}

.empty-state .hint {
  font-size: 0.875rem;
  color: var(--text-muted);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: var(--bg-secondary);
  border-radius: 8px;
  padding: 1rem;
  text-align: center;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 600;
  color: var(--text-primary);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-top: 0.25rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 1rem;
}

.chart-card {
  background: var(--bg-secondary);
  border-radius: 8px;
  padding: 1rem;
}
</style>
