// Log store using Pinia - holds parsed workout data

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Session, Entry, ParseResult, ParseWarning, SessionMetrics, ExerciseMetrics } from '@/types'
import { parseGymLog } from '@/parser'
import { getUniqueExercises } from '@/normalizer'
import { useSettingsStore } from './settingsStore'
import {
  calculateSessionWork,
  calculateSessionVolume,
  calculateSessionWorkByExercise,
  calculateSessionVolumeByExercise,
  calculateSessionDistance,
  calculateSessionDuration,
  getTotalReps,
  getTopSetWeight,
  calculateEntryWork,
  calculateEntryVolume,
} from '@/calculator'

export const useLogStore = defineStore('log', () => {
  // Raw input text
  const rawText = ref('')
  
  // Parsed data
  const sessions = ref<Session[]>([])
  const warnings = ref<ParseWarning[]>([])
  const unmappedLines = ref<string[]>([])
  
  // Parse status
  const isParsed = ref(false)
  const parseError = ref<string | null>(null)
  
  // Selected exercise for exercise view
  const selectedExercise = ref<string | null>(null)
  
  // Selected session for detail view
  const selectedSessionId = ref<string | null>(null)
  
  // Get settings store
  const settingsStore = useSettingsStore()
  
  // All entries flattened
  const allEntries = computed<Entry[]>(() => {
    return sessions.value.flatMap(s => s.entries)
  })
  
  // Unique exercises
  const uniqueExercises = computed(() => {
    return getUniqueExercises(allEntries.value)
  })
  
  // Unique group keys
  const uniqueGroups = computed(() => {
    const groups = new Set<string>()
    for (const entry of allEntries.value) {
      groups.add(entry.groupKey)
    }
    return Array.from(groups).sort()
  })
  
  // Session metrics (computed with current settings)
  const sessionMetrics = computed<SessionMetrics[]>(() => {
    const settings = settingsStore.settings
    
    return sessions.value.map(session => ({
      sessionId: session.id,
      date: session.date,
      type: session.type,
      totalWorkJoules: calculateSessionWork(session, settings),
      totalVolume: calculateSessionVolume(session, settings),
      totalDistanceMeters: calculateSessionDistance(session),
      totalDurationSec: calculateSessionDuration(session),
      workByExercise: calculateSessionWorkByExercise(session, settings),
      volumeByExercise: calculateSessionVolumeByExercise(session, settings),
    }))
  })
  
  // Exercise metrics for selected exercise
  const selectedExerciseMetrics = computed<ExerciseMetrics | null>(() => {
    if (!selectedExercise.value) return null
    
    const settings = settingsStore.settings
    const exerciseName = selectedExercise.value
    
    // Find all entries for this exercise across sessions
    const sessionData: ExerciseMetrics['sessions'] = []
    
    for (const session of sessions.value) {
      const matchingEntries = session.entries.filter(
        e => e.canonicalName === exerciseName || e.groupKey === exerciseName
      )
      
      if (matchingEntries.length === 0) continue
      
      // Aggregate data for this session
      let topWeight = 0
      let totalReps = 0
      let totalWork = 0
      let totalVolume = 0
      
      for (const entry of matchingEntries) {
        const weight = getTopSetWeight(entry, settings)
        if (weight > topWeight) topWeight = weight
        
        totalReps += getTotalReps(entry)
        totalWork += calculateEntryWork(entry, settings)
        totalVolume += calculateEntryVolume(entry, settings)
      }
      
      sessionData.push({
        sessionId: session.id,
        date: session.date,
        topSetWeight: topWeight,
        totalReps,
        workJoules: totalWork,
        volume: totalVolume,
      })
    }
    
    // Sort by date
    sessionData.sort((a, b) => a.date.getTime() - b.date.getTime())
    
    // Find group key
    const firstEntry = allEntries.value.find(e => e.canonicalName === exerciseName)
    const groupKey = firstEntry?.groupKey || exerciseName
    
    return {
      canonicalName: exerciseName,
      groupKey,
      sessions: sessionData,
    }
  })
  
  // Get session by ID
  const getSessionById = computed(() => {
    return (id: string) => sessions.value.find(s => s.id === id)
  })
  
  // Selected session
  const selectedSession = computed(() => {
    if (!selectedSessionId.value) return null
    return sessions.value.find(s => s.id === selectedSessionId.value) || null
  })
  
  // Actions
  function setRawText(text: string) {
    rawText.value = text
    isParsed.value = false
    parseError.value = null
  }
  
  function parse() {
    try {
      const result: ParseResult = parseGymLog(rawText.value)
      sessions.value = result.sessions
      warnings.value = result.warnings
      unmappedLines.value = result.unmappedLines
      isParsed.value = true
      parseError.value = null
      
      // Auto-select first exercise if we have any
      if (uniqueExercises.value.length > 0 && !selectedExercise.value) {
        selectedExercise.value = uniqueExercises.value[0].canonicalName
      }
    } catch (e) {
      parseError.value = e instanceof Error ? e.message : 'Unknown parse error'
      isParsed.value = false
    }
  }
  
  function setSelectedExercise(exercise: string | null) {
    selectedExercise.value = exercise
  }
  
  function setSelectedSession(sessionId: string | null) {
    selectedSessionId.value = sessionId
  }
  
  function clear() {
    rawText.value = ''
    sessions.value = []
    warnings.value = []
    unmappedLines.value = []
    isParsed.value = false
    parseError.value = null
    selectedExercise.value = null
    selectedSessionId.value = null
  }
  
  return {
    // State
    rawText,
    sessions,
    warnings,
    unmappedLines,
    isParsed,
    parseError,
    selectedExercise,
    selectedSessionId,
    
    // Computed
    allEntries,
    uniqueExercises,
    uniqueGroups,
    sessionMetrics,
    selectedExerciseMetrics,
    getSessionById,
    selectedSession,
    
    // Actions
    setRawText,
    parse,
    setSelectedExercise,
    setSelectedSession,
    clear,
  }
})
