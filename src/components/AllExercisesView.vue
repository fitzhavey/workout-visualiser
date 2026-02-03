<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useLogStore, useSettingsStore } from '@/stores'
import { getExerciseGroups } from '@/ai/openai'
import { getTopSetWeight, getTotalReps, calculateEntryVolume, calculateEntryWork } from '@/calculator'
import type { ExerciseGroup, Entry, Session } from '@/types'
import LineChart from './charts/LineChart.vue'
import ExerciseComparisonChart from './ExerciseComparisonChart.vue'

const logStore = useLogStore()
const settingsStore = useSettingsStore()

const loading = ref(false)
const error = ref<string | null>(null)
const groups = ref<ExerciseGroup[]>([])
const selectedGroup = ref<string | null>(null)
const expandedGroups = ref<Set<string>>(new Set())

// Load groups when data changes
watch(
  () => logStore.uniqueExercises,
  async () => {
    if (logStore.uniqueExercises.length > 0) {
      await loadGroups()
    }
  },
  { immediate: true }
)

async function loadGroups() {
  loading.value = true
  error.value = null

  try {
    const exerciseNames = logStore.uniqueExercises.map(e => e.canonicalName)
    const result = await getExerciseGroups(
      exerciseNames,
      settingsStore.config.openai.apiKey || null,
      settingsStore.aiGroupingCache
    )

    groups.value = result.groups
    settingsStore.setAIGroupingCache(result)

    // Auto-select first group
    if (result.groups.length > 0 && !selectedGroup.value) {
      selectedGroup.value = result.groups[0].groupName
      expandedGroups.value.add(result.groups[0].groupName)
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to group exercises'
  } finally {
    loading.value = false
  }
}

function toggleGroup(groupName: string) {
  if (expandedGroups.value.has(groupName)) {
    expandedGroups.value.delete(groupName)
  } else {
    expandedGroups.value.add(groupName)
  }
}

// Get data for a specific exercise
function getExerciseData(exerciseName: string) {
  const data: {
    date: Date
    topWeight: number
    totalReps: number
    volume: number
    workJoules: number
    estimated1RM: number
  }[] = []

  for (const session of logStore.sessions) {
    const entries = session.entries.filter(e => e.canonicalName === exerciseName)
    if (entries.length === 0) continue

    let topWeight = 0
    let totalReps = 0
    let totalVolume = 0
    let totalWork = 0

    for (const entry of entries) {
      const weight = getTopSetWeight(entry, settingsStore.settings)
      if (weight > topWeight) topWeight = weight
      totalReps += getTotalReps(entry)
      totalVolume += calculateEntryVolume(entry, settingsStore.settings)
      totalWork += calculateEntryWork(entry, settingsStore.settings)
    }

    // Calculate estimated 1RM using Epley formula
    // 1RM = weight × (1 + reps/30)
    const maxRepsInSet = Math.max(...entries.flatMap(e => e.sets), 1)
    const estimated1RM = topWeight > 0 ? topWeight * (1 + maxRepsInSet / 30) : 0

    data.push({
      date: session.date,
      topWeight,
      totalReps,
      volume: totalVolume,
      workJoules: totalWork,
      estimated1RM,
    })
  }

  return data.sort((a, b) => a.date.getTime() - b.date.getTime())
}

// Get comparison chart data for a group
function getGroupComparisonData(group: ExerciseGroup, metric: 'topWeight' | 'volume' | 'estimated1RM') {
  return group.exercises.map(exerciseName => {
    const data = getExerciseData(exerciseName)
    return {
      name: exerciseName,
      data: data.map(d => ({
        date: d.date,
        value: d[metric],
      })).filter(d => d.value > 0),
    }
  }).filter(s => s.data.length > 0)
}

// Check if has data
const hasData = computed(() => logStore.sessions.length > 0)
</script>

<template>
  <div class="all-exercises-view">
    <div v-if="!logStore.isParsed" class="empty-state">
      <p>Parse your gym log to see all exercises with AI-powered grouping.</p>
    </div>

    <template v-else-if="hasData">
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <p>Grouping exercises{{ settingsStore.hasOpenAIKey ? ' with AI' : '' }}...</p>
      </div>

      <div v-else-if="error" class="error-state">
        <p>{{ error }}</p>
        <button class="btn btn-primary" @click="loadGroups">Retry</button>
      </div>

      <template v-else>
        <div class="view-header">
          <h2>All Exercises</h2>
          <span class="group-count">{{ groups.length }} groups, {{ logStore.uniqueExercises.length }} exercises</span>
          <span v-if="settingsStore.hasOpenAIKey" class="ai-badge">AI Grouped</span>
        </div>

        <div class="groups-list">
          <div
            v-for="group in groups"
            :key="group.groupName"
            class="group-card"
            :class="{ expanded: expandedGroups.has(group.groupName) }"
          >
            <div class="group-header" @click="toggleGroup(group.groupName)">
              <div class="group-info">
                <span class="group-name">{{ group.groupName }}</span>
                <span class="exercise-count">{{ group.exercises.length }} exercises</span>
              </div>
              <span class="expand-icon">{{ expandedGroups.has(group.groupName) ? '−' : '+' }}</span>
            </div>

            <div v-if="expandedGroups.has(group.groupName)" class="group-content">
              <!-- Exercise List -->
              <div class="exercises-in-group">
                <span
                  v-for="exercise in group.exercises"
                  :key="exercise"
                  class="exercise-tag"
                >
                  {{ exercise }}
                </span>
              </div>

              <!-- Comparison Charts -->
              <div class="comparison-charts">
                <div class="chart-card" v-if="getGroupComparisonData(group, 'topWeight').length > 0">
                  <ExerciseComparisonChart
                    :title="`${group.groupName} - Weight Progression`"
                    :series="getGroupComparisonData(group, 'topWeight')"
                    yAxisLabel="lbs"
                    :formatValue="(v) => `${v.toFixed(1)} lbs`"
                  />
                </div>

                <div class="chart-card" v-if="getGroupComparisonData(group, 'estimated1RM').length > 0">
                  <ExerciseComparisonChart
                    :title="`${group.groupName} - Estimated 1RM`"
                    :series="getGroupComparisonData(group, 'estimated1RM')"
                    yAxisLabel="lbs"
                    :formatValue="(v) => `${v.toFixed(1)} lbs`"
                  />
                </div>

                <div class="chart-card" v-if="getGroupComparisonData(group, 'volume').length > 0">
                  <ExerciseComparisonChart
                    :title="`${group.groupName} - Volume Progression`"
                    :series="getGroupComparisonData(group, 'volume')"
                    yAxisLabel="lbs × reps"
                    :formatValue="(v) => v >= 1000 ? `${(v/1000).toFixed(1)}k` : v.toFixed(0)"
                  />
                </div>
              </div>

              <!-- Individual Exercise Charts -->
              <div class="individual-exercises">
                <h4>Individual Exercise Details</h4>
                <div
                  v-for="exercise in group.exercises"
                  :key="exercise"
                  class="individual-exercise"
                >
                  <h5>{{ exercise }}</h5>
                  <div class="mini-charts">
                    <div class="mini-chart" v-if="getExerciseData(exercise).some(d => d.topWeight > 0)">
                      <LineChart
                        title="Weight"
                        :data="getExerciseData(exercise).filter(d => d.topWeight > 0).map(d => ({ date: d.date, value: d.topWeight }))"
                        yAxisLabel="lbs"
                        color="#4f9eff"
                      />
                    </div>
                    <div class="mini-chart">
                      <LineChart
                        title="Total Reps"
                        :data="getExerciseData(exercise).map(d => ({ date: d.date, value: d.totalReps }))"
                        yAxisLabel="reps"
                        color="#10b981"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </template>

    <div v-else class="empty-state">
      <p>No exercise data found.</p>
    </div>
  </div>
</template>

<style scoped>
.all-exercises-view {
  padding: 1rem;
}

.empty-state,
.loading-state,
.error-state {
  text-align: center;
  padding: 3rem 1rem;
  color: var(--text-secondary);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--bg-tertiary);
  border-top-color: var(--accent-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-state .btn {
  margin-top: 1rem;
}

.view-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
  padding: 0.75rem 1rem;
  background: var(--bg-secondary);
  border-radius: 8px;
}

.view-header h2 {
  margin: 0;
  font-size: 1.125rem;
  color: var(--text-primary);
}

.group-count {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.ai-badge {
  padding: 0.25rem 0.5rem;
  background: var(--accent-color);
  color: white;
  font-size: 0.75rem;
  font-weight: 500;
  border-radius: 4px;
}

.groups-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.group-card {
  background: var(--bg-secondary);
  border-radius: 8px;
  overflow: hidden;
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  cursor: pointer;
  transition: background 0.15s ease;
}

.group-header:hover {
  background: var(--bg-hover);
}

.group-info {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.group-name {
  font-weight: 600;
  color: var(--text-primary);
}

.exercise-count {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.expand-icon {
  font-size: 1.25rem;
  color: var(--text-muted);
}

.group-content {
  padding: 0 1rem 1rem;
  border-top: 1px solid var(--border-color);
}

.exercises-in-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 1rem 0;
}

.exercise-tag {
  padding: 0.25rem 0.5rem;
  background: var(--bg-tertiary);
  color: var(--text-secondary);
  font-size: 0.8125rem;
  border-radius: 4px;
}

.comparison-charts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.chart-card {
  background: var(--bg-tertiary);
  border-radius: 6px;
  padding: 0.75rem;
}

.individual-exercises {
  border-top: 1px solid var(--border-color);
  padding-top: 1rem;
}

.individual-exercises h4 {
  margin: 0 0 1rem 0;
  font-size: 0.875rem;
  color: var(--text-secondary);
  text-transform: uppercase;
}

.individual-exercise {
  margin-bottom: 1.5rem;
}

.individual-exercise:last-child {
  margin-bottom: 0;
}

.individual-exercise h5 {
  margin: 0 0 0.75rem 0;
  font-size: 0.9375rem;
  color: var(--text-primary);
}

.mini-charts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 0.75rem;
}

.mini-chart {
  background: var(--bg-primary);
  border-radius: 6px;
  padding: 0.5rem;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
}

.btn-primary {
  background: var(--accent-color);
  color: white;
}
</style>
