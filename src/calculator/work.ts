// Work (Joules) estimation calculator

import type { Entry, Session, Settings } from '@/types'
import { isDumbbellExercise } from '@/normalizer'

// Gravity constant
const G = 9.81 // m/s²

// Displacement by movement pattern (in meters)
const DISPLACEMENT_PATTERNS: { keywords: string[]; displacement: number }[] = [
  { keywords: ['press', 'bench', 'push', 'overhead', 'ohp'], displacement: 0.5 },
  { keywords: ['row', 'curl', 'pulldown', 'pull', 'face pull'], displacement: 0.4 },
  { keywords: ['squat', 'leg', 'lunge', 'extension'], displacement: 0.6 },
  { keywords: ['deadlift', 'rdl'], displacement: 0.5 },
  { keywords: ['raise', 'fly', 'flye'], displacement: 0.35 },
  { keywords: ['shrug'], displacement: 0.15 },
]

const DEFAULT_DISPLACEMENT = 0.45

/**
 * Get estimated displacement for an exercise based on name
 */
export function getDisplacement(exerciseName: string): number {
  const nameLower = exerciseName.toLowerCase()
  
  for (const pattern of DISPLACEMENT_PATTERNS) {
    for (const keyword of pattern.keywords) {
      if (nameLower.includes(keyword)) {
        return pattern.displacement
      }
    }
  }
  
  return DEFAULT_DISPLACEMENT
}

/**
 * Convert load to kg
 */
export function loadToKg(value: number, unit: string): number {
  switch (unit) {
    case 'kg':
      return value
    case 'lbs':
    case 'lb':
      return value * 0.453592
    case 'bodyweight':
      // For bodyweight exercises, we'd need actual bodyweight
      // Return 0 as we can't estimate without more data
      return 0
    default:
      return value * 0.453592 // Assume lbs
  }
}

/**
 * Calculate work (Joules) for a single entry
 */
export function calculateEntryWork(entry: Entry, settings: Settings): number {
  // Skip non-strength entries
  if (entry.modality !== 'strength') {
    return 0
  }
  
  // Need load and sets
  if (!entry.load || entry.sets.length === 0) {
    return 0
  }
  
  // Skip bodyweight exercises (would need actual bodyweight to calculate)
  if (entry.load.unit === 'bodyweight') {
    return 0
  }
  
  let loadKg = loadToKg(entry.load.value, entry.load.unit)
  
  // If dumbbell and setting is per hand, double the load
  if (settings.dbWeightIsPerHand && isDumbbellExercise(entry.canonicalName)) {
    loadKg *= 2
  }
  
  const displacement = getDisplacement(entry.canonicalName)
  const totalReps = entry.sets.reduce((sum, reps) => sum + reps, 0)
  
  // Work = mass * g * displacement * reps
  const work = loadKg * G * displacement * totalReps
  
  return work
}

/**
 * Calculate total work for a session
 */
export function calculateSessionWork(session: Session, settings: Settings): number {
  return session.entries.reduce((total, entry) => {
    return total + calculateEntryWork(entry, settings)
  }, 0)
}

/**
 * Calculate work by exercise for a session
 */
export function calculateSessionWorkByExercise(
  session: Session, 
  settings: Settings
): Record<string, number> {
  const workByExercise: Record<string, number> = {}
  
  for (const entry of session.entries) {
    const work = calculateEntryWork(entry, settings)
    if (work > 0) {
      const key = entry.canonicalName
      workByExercise[key] = (workByExercise[key] || 0) + work
    }
  }
  
  return workByExercise
}

/**
 * Format work value for display
 */
export function formatWork(joules: number): string {
  if (joules >= 1000000) {
    return `${(joules / 1000000).toFixed(2)} MJ`
  } else if (joules >= 1000) {
    return `${(joules / 1000).toFixed(1)} kJ`
  } else {
    return `${joules.toFixed(0)} J`
  }
}

/**
 * Get work estimate assumptions text
 */
export function getWorkAssumptions(): string[] {
  return [
    'Work (J) = mass (kg) × g (9.81 m/s²) × displacement (m) × reps',
    'Displacement estimates by movement: Press/Bench: 0.5m, Row/Curl/Pull: 0.4m, Squat/Leg: 0.6m, Raise/Fly: 0.35m, Default: 0.45m',
    'Dumbbell exercises: if "per hand" setting is ON, logged weight is multiplied by 2',
    'Bodyweight exercises are excluded (would need actual bodyweight)',
    'Cardio/swim entries are excluded from work calculation',
    'This is a rough mechanical work estimate and does NOT account for: negative work, stabilization, metabolic efficiency, or actual calories burned',
  ]
}
