// Volume calculation utilities

import type { Entry, Session, Settings } from '@/types'
import { isDumbbellExercise } from '@/normalizer'

/**
 * Calculate volume (load × reps) for a single entry
 * Volume is in the original unit (lbs or kg)
 */
export function calculateEntryVolume(entry: Entry, settings: Settings): number {
  if (entry.modality !== 'strength') {
    return 0
  }
  
  if (!entry.load || entry.sets.length === 0) {
    return 0
  }
  
  if (entry.load.unit === 'bodyweight') {
    return 0 // Can't calculate without bodyweight
  }
  
  let load = entry.load.value
  
  // If dumbbell and setting is per hand, double the load
  if (settings.dbWeightIsPerHand && isDumbbellExercise(entry.canonicalName)) {
    load *= 2
  }
  
  const totalReps = entry.sets.reduce((sum, reps) => sum + reps, 0)
  
  return load * totalReps
}

/**
 * Calculate total volume for a session
 */
export function calculateSessionVolume(session: Session, settings: Settings): number {
  return session.entries.reduce((total, entry) => {
    return total + calculateEntryVolume(entry, settings)
  }, 0)
}

/**
 * Calculate volume by exercise for a session
 */
export function calculateSessionVolumeByExercise(
  session: Session, 
  settings: Settings
): Record<string, number> {
  const volumeByExercise: Record<string, number> = {}
  
  for (const entry of session.entries) {
    const volume = calculateEntryVolume(entry, settings)
    if (volume > 0) {
      const key = entry.canonicalName
      volumeByExercise[key] = (volumeByExercise[key] || 0) + volume
    }
  }
  
  return volumeByExercise
}

/**
 * Get total reps for an entry
 */
export function getTotalReps(entry: Entry): number {
  return entry.sets.reduce((sum, reps) => sum + reps, 0)
}

/**
 * Get top set weight for an entry
 */
export function getTopSetWeight(entry: Entry, settings: Settings): number {
  if (!entry.load || entry.load.unit === 'bodyweight') {
    return 0
  }
  
  let load = entry.load.value
  
  if (settings.dbWeightIsPerHand && isDumbbellExercise(entry.canonicalName)) {
    load *= 2
  }
  
  return load
}

/**
 * Calculate total distance for a session (in meters)
 */
export function calculateSessionDistance(session: Session): number {
  return session.entries.reduce((total, entry) => {
    return total + (entry.distanceMeters || 0)
  }, 0)
}

/**
 * Calculate total duration for a session (in seconds)
 */
export function calculateSessionDuration(session: Session): number {
  return session.entries.reduce((total, entry) => {
    return total + (entry.durationSec || 0)
  }, 0)
}

/**
 * Format volume for display
 */
export function formatVolume(volume: number, unit: string = 'lbs'): string {
  if (volume >= 10000) {
    return `${(volume / 1000).toFixed(1)}k ${unit}`
  }
  return `${volume.toFixed(0)} ${unit}`
}

/**
 * Format distance for display
 */
export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`
  }
  return `${meters.toFixed(0)} m`
}

/**
 * Format duration for display
 */
export function formatDuration(seconds: number): string {
  if (seconds >= 3600) {
    const hours = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    return `${hours}h ${mins}m`
  } else if (seconds >= 60) {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`
  }
  return `${seconds}s`
}
