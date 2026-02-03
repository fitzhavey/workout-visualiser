// Internal parser types

export interface RawSession {
  headerLine: string
  day: number
  month: string
  typeAndWeight: string  // "Pull 181" or just "Push"
  bodyText: string       // Everything after header until next session
}

export interface RawEntry {
  lines: string[]
  rawText: string
}

export type LineType = 
  | 'session_header'
  | 'exercise_name'
  | 'sets'
  | 'distance'
  | 'metric'
  | 'title'
  | 'empty'
  | 'unknown'

export interface ClassifiedLine {
  type: LineType
  raw: string
  parsed?: Record<string, unknown>
}
