<script setup lang="ts">
import { computed, ref } from 'vue'
import { useLogStore, useSettingsStore } from '@/stores'
import { formatWork, formatVolume, formatDistance, formatDuration } from '@/calculator'
import BarChart from './charts/BarChart.vue'

const logStore = useLogStore()
const settingsStore = useSettingsStore()

// Expanded sessions
const expandedSessions = ref<Set<string>>(new Set())

function toggleSession(sessionId: string) {
  if (expandedSessions.value.has(sessionId)) {
    expandedSessions.value.delete(sessionId)
  } else {
    expandedSessions.value.add(sessionId)
  }
}

function isExpanded(sessionId: string): boolean {
  return expandedSessions.value.has(sessionId)
}

// Get metrics for a session
function getSessionMetrics(sessionId: string) {
  return logStore.sessionMetrics.find(m => m.sessionId === sessionId)
}

// Format work breakdown for chart
function getWorkBreakdown(sessionId: string) {
  const metrics = getSessionMetrics(sessionId)
  if (!metrics) return []
  
  return Object.entries(metrics.workByExercise)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
}

// Format volume breakdown for chart
function getVolumeBreakdown(sessionId: string) {
  const metrics = getSessionMetrics(sessionId)
  if (!metrics) return []
  
  return Object.entries(metrics.volumeByExercise)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
}

// Sessions sorted by date (newest first for display)
const sortedSessions = computed(() => {
  return [...logStore.sessions].sort((a, b) => b.date.getTime() - a.date.getTime())
})
</script>

<template>
  <div class="sessions-view">
    <div v-if="!logStore.isParsed" class="empty-state">
      <p>Parse your gym log to see session details.</p>
    </div>
    
    <template v-else-if="sortedSessions.length > 0">
      <div class="sessions-list">
        <div 
          v-for="session in sortedSessions" 
          :key="session.id"
          class="session-card"
          :class="{ expanded: isExpanded(session.id) }"
        >
          <!-- Session Header -->
          <div class="session-header" @click="toggleSession(session.id)">
            <div class="session-main">
              <span class="session-date">
                {{ session.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) }}
              </span>
              <span class="session-type">{{ session.type }}</span>
              <span v-if="session.bodyweight" class="session-bodyweight">
                {{ session.bodyweight }} lbs
              </span>
            </div>
            <div class="session-summary">
              <span class="summary-item">
                {{ session.entries.length }} exercises
              </span>
              <span class="summary-item" v-if="getSessionMetrics(session.id)?.totalWorkJoules">
                {{ formatWork(getSessionMetrics(session.id)!.totalWorkJoules) }}
              </span>
              <span class="expand-icon">{{ isExpanded(session.id) ? '−' : '+' }}</span>
            </div>
          </div>
          
          <!-- Session Details -->
          <div v-if="isExpanded(session.id)" class="session-details">
            <!-- Metrics Summary -->
            <div class="metrics-row">
              <div class="metric" v-if="getSessionMetrics(session.id)?.totalVolume">
                <span class="metric-value">{{ formatVolume(getSessionMetrics(session.id)!.totalVolume) }}</span>
                <span class="metric-label">Volume</span>
              </div>
              <div class="metric" v-if="getSessionMetrics(session.id)?.totalDistanceMeters">
                <span class="metric-value">{{ formatDistance(getSessionMetrics(session.id)!.totalDistanceMeters) }}</span>
                <span class="metric-label">Distance</span>
              </div>
              <div class="metric" v-if="getSessionMetrics(session.id)?.totalDurationSec">
                <span class="metric-value">{{ formatDuration(getSessionMetrics(session.id)!.totalDurationSec) }}</span>
                <span class="metric-label">Duration</span>
              </div>
            </div>
            
            <!-- Charts -->
            <div class="charts-row" v-if="getWorkBreakdown(session.id).length > 0 || getVolumeBreakdown(session.id).length > 0">
              <div class="chart-container" v-if="getWorkBreakdown(session.id).length > 0">
                <BarChart
                  title="Work by Exercise"
                  :data="getWorkBreakdown(session.id)"
                  :horizontal="true"
                  color="#8b5cf6"
                  :formatValue="formatWork"
                />
              </div>
              <div class="chart-container" v-if="getVolumeBreakdown(session.id).length > 0">
                <BarChart
                  title="Volume by Exercise"
                  :data="getVolumeBreakdown(session.id)"
                  :horizontal="true"
                  color="#10b981"
                  :formatValue="(v) => formatVolume(v)"
                />
              </div>
            </div>
            
            <!-- Entries List -->
            <div class="entries-list">
              <h4>Exercises</h4>
              <div 
                v-for="entry in session.entries" 
                :key="entry.id"
                class="entry-item"
              >
                <div class="entry-header">
                  <span class="entry-name">{{ entry.rawName }}</span>
                  <span class="entry-modality" :class="entry.modality">{{ entry.modality }}</span>
                </div>
                <div class="entry-details">
                  <span v-if="entry.load" class="detail">
                    {{ entry.load.value }} {{ entry.load.unit }}
                  </span>
                  <span v-if="entry.sets.length > 0" class="detail">
                    Sets: {{ entry.sets.join(' ') }}
                  </span>
                  <span v-if="entry.durationSec" class="detail">
                    {{ formatDuration(entry.durationSec) }}
                  </span>
                  <span v-if="entry.distanceMeters" class="detail">
                    {{ formatDistance(entry.distanceMeters) }}
                  </span>
                </div>
                <div v-if="Object.keys(entry.metrics).length > 0" class="entry-metrics">
                  <span v-for="(value, key) in entry.metrics" :key="key" class="metric-item">
                    {{ key }}: {{ value }}
                  </span>
                </div>
                <div v-if="entry.notes.length > 0" class="entry-notes">
                  <span v-for="(note, idx) in entry.notes" :key="idx" class="note">{{ note }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
    
    <div v-else class="empty-state">
      <p>No sessions found in the parsed data.</p>
    </div>
  </div>
</template>

<style scoped>
.sessions-view {
  padding: 1rem;
}

.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: var(--text-secondary);
}

.sessions-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.session-card {
  background: var(--bg-secondary);
  border-radius: 8px;
  overflow: hidden;
}

.session-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  cursor: pointer;
  transition: background 0.15s ease;
}

.session-header:hover {
  background: var(--bg-hover);
}

.session-main {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.session-date {
  font-weight: 500;
  color: var(--text-primary);
}

.session-type {
  padding: 0.25rem 0.5rem;
  background: var(--accent-color);
  color: white;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
}

.session-bodyweight {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.session-summary {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.summary-item {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.expand-icon {
  font-size: 1.25rem;
  color: var(--text-muted);
  width: 1.5rem;
  text-align: center;
}

.session-details {
  padding: 0 1rem 1rem;
  border-top: 1px solid var(--border-color);
}

.metrics-row {
  display: flex;
  gap: 1.5rem;
  padding: 1rem 0;
}

.metric {
  display: flex;
  flex-direction: column;
}

.metric-value {
  font-weight: 600;
  color: var(--text-primary);
}

.metric-label {
  font-size: 0.75rem;
  color: var(--text-secondary);
  text-transform: uppercase;
}

.charts-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.chart-container {
  background: var(--bg-tertiary);
  border-radius: 6px;
  padding: 0.5rem;
}

.entries-list {
  margin-top: 1rem;
}

.entries-list h4 {
  margin: 0 0 0.75rem 0;
  font-size: 0.875rem;
  color: var(--text-secondary);
  text-transform: uppercase;
}

.entry-item {
  padding: 0.75rem;
  background: var(--bg-tertiary);
  border-radius: 6px;
  margin-bottom: 0.5rem;
}

.entry-item:last-child {
  margin-bottom: 0;
}

.entry-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.entry-name {
  font-weight: 500;
  color: var(--text-primary);
}

.entry-modality {
  font-size: 0.75rem;
  padding: 0.125rem 0.375rem;
  border-radius: 3px;
  text-transform: uppercase;
}

.entry-modality.strength {
  background: #4f9eff30;
  color: #4f9eff;
}

.entry-modality.cardio {
  background: #10b98130;
  color: #10b981;
}

.entry-modality.swim {
  background: #06b6d430;
  color: #06b6d4;
}

.entry-modality.other {
  background: #6b728030;
  color: #9ca3af;
}

.entry-details {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.detail {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.entry-metrics {
  margin-top: 0.5rem;
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.metric-item {
  font-size: 0.75rem;
  color: var(--text-muted);
  background: var(--bg-primary);
  padding: 0.125rem 0.375rem;
  border-radius: 3px;
}

.entry-notes {
  margin-top: 0.5rem;
}

.note {
  display: block;
  font-size: 0.75rem;
  color: var(--warning-color);
  font-style: italic;
}
</style>
