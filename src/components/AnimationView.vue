<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useLogStore, useSettingsStore } from '@/stores'
import { AnimationPlayer, type PlaybackState, type PlaybackMode } from '@/animation/AnimationPlayer'
import { formatDuration } from '@/calculator'

const logStore = useLogStore()
const settingsStore = useSettingsStore()

const containerRef = ref<HTMLDivElement | null>(null)
let player: AnimationPlayer | null = null

const playbackState = ref<PlaybackState>({
  isPlaying: false,
  speed: 2.0,
  mode: 'all-sessions',
  currentSessionIndex: 0,
  currentEntryIndex: 0,
  currentSetIndex: 0,
  currentRep: 0,
  totalReps: 0,
  progress: 0,
})

const mode = ref<PlaybackMode>('all-sessions')
const selectedExercise = ref<string | null>(null)
const isInitialized = ref(false)

// Get unique exercises for dropdown
const exercises = computed(() => logStore.uniqueExercises)

// Current item info
const currentItem = computed(() => player?.getCurrentItem())

const currentInfo = computed(() => {
  const item = currentItem.value
  if (!item) return null
  
  return {
    sessionDate: item.session.date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    }),
    sessionType: item.session.type,
    exerciseName: item.entry.rawName,
    weight: item.entry.load ? `${item.entry.load.value} ${item.entry.load.unit}` : 'Bodyweight',
    setNumber: item.setIndex + 1,
    totalSets: item.entry.sets.length,
    repsInSet: item.reps,
    currentRep: playbackState.value.currentRep,
  }
})

// Initialize player
onMounted(() => {
  if (containerRef.value) {
    const rect = containerRef.value.getBoundingClientRect()
    player = new AnimationPlayer(containerRef.value, rect.width, rect.height)
    
    player.setOnStateChange((state) => {
      playbackState.value = state
    })
    
    player.setOnComplete(() => {
      console.log('Animation complete!')
    })
    
    // Set initial speed from config
    player.setSpeed(settingsStore.config.animation.defaultSpeed)
    
    isInitialized.value = true
    
    // Load sessions if available
    if (logStore.sessions.length > 0) {
      loadData()
    }
    
    // Handle resize
    window.addEventListener('resize', handleResize)
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  player?.dispose()
})

// Watch for session changes
watch(() => logStore.sessions, () => {
  if (isInitialized.value && logStore.sessions.length > 0) {
    loadData()
  }
})

// Watch for mode/exercise changes
watch([mode, selectedExercise], () => {
  if (isInitialized.value) {
    loadData()
  }
})

function loadData() {
  if (!player) return
  
  const exerciseFilter = mode.value === 'single-exercise' ? selectedExercise.value ?? undefined : undefined
  player.loadSessions(logStore.sessions, mode.value, exerciseFilter)
}

function handleResize() {
  if (containerRef.value && player) {
    const rect = containerRef.value.getBoundingClientRect()
    player.resize(rect.width, rect.height)
  }
}

function togglePlay() {
  player?.toggle()
}

function handleSpeedChange(event: Event) {
  const target = event.target as HTMLInputElement
  const speed = parseFloat(target.value)
  player?.setSpeed(speed)
}

function skipPrev() {
  player?.skipToPrev()
}

function skipNext() {
  player?.skipToNext()
}

function reset() {
  player?.reset()
}

// Has data check
const hasData = computed(() => logStore.sessions.length > 0)
</script>

<template>
  <div class="animation-view">
    <div v-if="!logStore.isParsed" class="empty-state">
      <p>Parse your gym log to see 3D exercise animations.</p>
    </div>
    
    <template v-else-if="hasData">
      <!-- Controls Bar -->
      <div class="controls-bar">
        <div class="mode-selector">
          <label>
            <input 
              type="radio" 
              value="all-sessions" 
              v-model="mode"
            />
            All Sessions
          </label>
          <label>
            <input 
              type="radio" 
              value="single-exercise" 
              v-model="mode"
            />
            Single Exercise
          </label>
        </div>
        
        <div v-if="mode === 'single-exercise'" class="exercise-selector">
          <select v-model="selectedExercise">
            <option :value="null" disabled>Select exercise...</option>
            <option 
              v-for="ex in exercises" 
              :key="ex.canonicalName" 
              :value="ex.canonicalName"
            >
              {{ ex.canonicalName }}
            </option>
          </select>
        </div>
        
        <div class="speed-control">
          <label>Speed: {{ playbackState.speed.toFixed(1) }}x</label>
          <input 
            type="range" 
            min="0.5" 
            max="4" 
            step="0.5" 
            :value="playbackState.speed"
            @input="handleSpeedChange"
          />
        </div>
      </div>
      
      <!-- 3D Canvas Container -->
      <div class="canvas-container" ref="containerRef">
        <div v-if="!isInitialized" class="loading">
          <div class="spinner"></div>
          <p>Loading 3D scene...</p>
        </div>
      </div>
      
      <!-- Info Panel -->
      <div class="info-panel" v-if="currentInfo">
        <div class="info-row">
          <span class="info-label">Session:</span>
          <span class="info-value">{{ currentInfo.sessionDate }} - {{ currentInfo.sessionType }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Exercise:</span>
          <span class="info-value">{{ currentInfo.exerciseName }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Weight:</span>
          <span class="info-value">{{ currentInfo.weight }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Set:</span>
          <span class="info-value">{{ currentInfo.setNumber }} of {{ currentInfo.totalSets }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Rep:</span>
          <span class="info-value highlight">{{ currentInfo.currentRep }} / {{ currentInfo.repsInSet }}</span>
        </div>
      </div>
      
      <!-- Progress Bar -->
      <div class="progress-container">
        <div class="progress-bar">
          <div 
            class="progress-fill" 
            :style="{ width: `${playbackState.progress * 100}%` }"
          ></div>
        </div>
        <span class="progress-text">
          {{ Math.round(playbackState.progress * 100) }}%
        </span>
      </div>
      
      <!-- Playback Controls -->
      <div class="playback-controls">
        <button class="control-btn" @click="reset" title="Reset">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/>
          </svg>
        </button>
        
        <button class="control-btn" @click="skipPrev" title="Previous exercise">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
          </svg>
        </button>
        
        <button class="control-btn play-btn" @click="togglePlay">
          <svg v-if="!playbackState.isPlaying" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z"/>
          </svg>
          <svg v-else width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
          </svg>
        </button>
        
        <button class="control-btn" @click="skipNext" title="Next exercise">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/>
          </svg>
        </button>
      </div>
      
      <!-- Stats -->
      <div class="stats-row">
        <div class="stat">
          <span class="stat-value">{{ playbackState.totalReps }}</span>
          <span class="stat-label">Total Reps</span>
        </div>
        <div class="stat">
          <span class="stat-value">{{ logStore.sessions.length }}</span>
          <span class="stat-label">Sessions</span>
        </div>
        <div class="stat">
          <span class="stat-value">{{ exercises.length }}</span>
          <span class="stat-label">Exercises</span>
        </div>
      </div>
    </template>
    
    <div v-else class="empty-state">
      <p>No workout data found.</p>
    </div>
  </div>
</template>

<style scoped>
.animation-view {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: var(--text-secondary);
}

.controls-bar {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 0.75rem 1rem;
  background: var(--bg-secondary);
  border-radius: 8px;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.mode-selector {
  display: flex;
  gap: 1rem;
}

.mode-selector label {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.875rem;
  color: var(--text-primary);
  cursor: pointer;
}

.mode-selector input[type="radio"] {
  cursor: pointer;
}

.exercise-selector select {
  padding: 0.375rem 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 0.875rem;
  min-width: 200px;
}

.speed-control {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-left: auto;
}

.speed-control label {
  font-size: 0.875rem;
  color: var(--text-secondary);
  white-space: nowrap;
}

.speed-control input[type="range"] {
  width: 100px;
  cursor: pointer;
}

.canvas-container {
  flex: 1;
  min-height: 400px;
  background: var(--bg-secondary);
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

.loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  color: var(--text-secondary);
}

.spinner {
  width: 32px;
  height: 32px;
  border: 3px solid var(--bg-tertiary);
  border-top-color: var(--accent-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 0.5rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.info-panel {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 2rem;
  padding: 0.75rem 1rem;
  background: var(--bg-secondary);
  border-radius: 8px;
  margin-top: 1rem;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.info-label {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
}

.info-value {
  font-size: 0.875rem;
  color: var(--text-primary);
  font-weight: 500;
}

.info-value.highlight {
  color: var(--accent-color);
  font-size: 1rem;
}

.progress-container {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: var(--bg-tertiary);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--accent-color);
  transition: width 0.2s ease;
}

.progress-text {
  font-size: 0.875rem;
  color: var(--text-secondary);
  min-width: 40px;
}

.playback-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 1rem;
}

.control-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: none;
  background: var(--bg-secondary);
  color: var(--text-primary);
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.15s ease;
}

.control-btn:hover {
  background: var(--bg-hover);
}

.control-btn.play-btn {
  width: 56px;
  height: 56px;
  background: var(--accent-color);
  color: white;
}

.control-btn.play-btn:hover {
  background: var(--accent-color-hover);
}

.stats-row {
  display: flex;
  justify-content: center;
  gap: 2rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border-color);
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-primary);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
}
</style>
