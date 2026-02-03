// Core data types for the workout visualizer

export type Modality = 'strength' | 'cardio' | 'swim' | 'other'
export type LoadUnit = 'lbs' | 'kg' | 'bodyweight'

export interface Load {
  value: number
  unit: LoadUnit
}

export interface Entry {
  id: string
  rawName: string           // Original: "incline rows (dumbbell)"
  canonicalName: string     // Normalized: "incline row db"
  groupKey: string          // Family group: "row"
  modality: Modality
  load?: Load
  durationSec?: number
  distanceMeters?: number
  sets: number[]            // e.g., [12, 12, 12, 12]
  metrics: Record<string, number>  // e.g., avg_hr, max_hr
  notes: string[]
}

export interface Session {
  id: string
  date: Date
  type: string              // Push, Pull, Legs, etc.
  bodyweight?: number       // Optional bodyweight in lbs
  entries: Entry[]
  rawText: string
}

export interface ParseWarning {
  type: 'unknown_line' | 'parse_error' | 'missing_data' | 'ambiguous'
  message: string
  line?: string
  lineNumber?: number
  sessionId?: string
}

export interface ParseResult {
  sessions: Session[]
  warnings: ParseWarning[]
  unmappedLines: string[]
}

// Calculated metrics for display
export interface SessionMetrics {
  sessionId: string
  date: Date
  type: string
  totalWorkJoules: number
  totalVolume: number       // load * reps
  totalDistanceMeters: number
  totalDurationSec: number
  workByExercise: Record<string, number>
  volumeByExercise: Record<string, number>
}

export interface ExerciseMetrics {
  canonicalName: string
  groupKey: string
  sessions: {
    sessionId: string
    date: Date
    topSetWeight: number
    totalReps: number
    workJoules: number
    volume: number
  }[]
}

// Settings
export interface Settings {
  dbWeightIsPerHand: boolean
  defaultDisplacementM: number
}

// Normalization overrides (user can customize in-memory)
export interface NormalizationOverride {
  rawName: string
  canonicalName: string
  groupKey: string
}

// Config file types
export interface UserConfig {
  bodyweight: number
  bodyweightUnit: 'lbs' | 'kg'
}

export interface PoolConfig {
  length: number
  lengthUnit: 'm' | 'yd'
}

export interface OpenAIConfig {
  apiKey: string
}

export interface AnimationConfig {
  defaultSpeed: number
}

export interface AppConfig {
  user: UserConfig
  pool: PoolConfig
  openai: OpenAIConfig
  animation: AnimationConfig
}

// AI Exercise Grouping
export interface ExerciseGroup {
  groupName: string
  exercises: string[]  // canonical names
}

export interface AIGroupingResult {
  groups: ExerciseGroup[]
  timestamp: number
}
