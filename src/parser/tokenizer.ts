// Line classification and tokenization

import type { ClassifiedLine, LineType } from './types'

// Regex patterns
const SESSION_HEADER_PATTERN = /^(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\s*:\s*(.+)$/i

const EXERCISE_NAME_PATTERN = /^([a-zA-Z][a-zA-Z0-9\s\(\)]+),\s*(.+)$/

const SETS_PATTERN = /^(\d+\s*)+$/

const DISTANCE_PATTERN = /^([\d.]+)\s*(km|m|mi|yd|yards|miles|meters|kilometres|kilometers)$/i

const METRIC_PATTERN = /^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*([\d.]+)$/

const TITLE_PATTERN = /^Gym\s+Log/i

/**
 * Classify a single line of text
 */
export function classifyLine(line: string): ClassifiedLine {
  const trimmed = line.trim()
  
  // Empty line
  if (!trimmed) {
    return { type: 'empty', raw: line }
  }
  
  // Title line (like "Gym Log 💪🦾")
  if (TITLE_PATTERN.test(trimmed)) {
    return { type: 'title', raw: line }
  }
  
  // Session header (e.g., "2 February: Pull 181")
  const headerMatch = trimmed.match(SESSION_HEADER_PATTERN)
  if (headerMatch) {
    return {
      type: 'session_header',
      raw: line,
      parsed: {
        day: parseInt(headerMatch[1], 10),
        month: headerMatch[2],
        typeAndWeight: headerMatch[3].trim(),
      },
    }
  }
  
  // Metric line (e.g., "avg_hr=152")
  const metricMatch = trimmed.match(METRIC_PATTERN)
  if (metricMatch) {
    return {
      type: 'metric',
      raw: line,
      parsed: {
        key: metricMatch[1],
        value: parseFloat(metricMatch[2]),
      },
    }
  }
  
  // Distance line (e.g., "1.73km" or "600yd")
  const distanceMatch = trimmed.match(DISTANCE_PATTERN)
  if (distanceMatch) {
    return {
      type: 'distance',
      raw: line,
      parsed: {
        value: parseFloat(distanceMatch[1]),
        unit: distanceMatch[2].toLowerCase(),
      },
    }
  }
  
  // Sets line (e.g., "12 12 12 12")
  if (SETS_PATTERN.test(trimmed)) {
    const sets = trimmed.split(/\s+/).map(s => parseInt(s, 10))
    return {
      type: 'sets',
      raw: line,
      parsed: { sets },
    }
  }
  
  // Exercise name line (e.g., "incline rows (dumbbell), 35lbs")
  const exerciseMatch = trimmed.match(EXERCISE_NAME_PATTERN)
  if (exerciseMatch) {
    return {
      type: 'exercise_name',
      raw: line,
      parsed: {
        name: exerciseMatch[1].trim(),
        loadOrDuration: exerciseMatch[2].trim(),
      },
    }
  }
  
  // Unknown
  return { type: 'unknown', raw: line }
}

/**
 * Parse load string like "35lbs" or "body weight" or "10min"
 */
export function parseLoadOrDuration(str: string): {
  type: 'load' | 'duration' | 'unknown'
  value?: number
  unit?: string
} {
  const trimmed = str.trim().toLowerCase()
  
  // Body weight
  if (trimmed === 'body weight' || trimmed === 'bodyweight' || trimmed === 'bw') {
    return { type: 'load', value: 0, unit: 'bodyweight' }
  }
  
  // Duration (e.g., "10min", "1h30min", "30sec")
  const durationMatch = trimmed.match(/^(?:(\d+)h)?(?:(\d+)min)?(?:(\d+)sec)?$/)
  if (durationMatch && (durationMatch[1] || durationMatch[2] || durationMatch[3])) {
    const hours = parseInt(durationMatch[1] || '0', 10)
    const mins = parseInt(durationMatch[2] || '0', 10)
    const secs = parseInt(durationMatch[3] || '0', 10)
    return { type: 'duration', value: hours * 3600 + mins * 60 + secs, unit: 'sec' }
  }
  
  // Simple duration "10min"
  const simpleMinMatch = trimmed.match(/^(\d+)\s*min$/)
  if (simpleMinMatch) {
    return { type: 'duration', value: parseInt(simpleMinMatch[1], 10) * 60, unit: 'sec' }
  }
  
  // Load with unit (e.g., "35lbs", "20kg")
  const loadMatch = trimmed.match(/^([\d.]+)\s*(lbs?|kg)$/)
  if (loadMatch) {
    return {
      type: 'load',
      value: parseFloat(loadMatch[1]),
      unit: loadMatch[2].replace(/s$/, ''), // "lbs" -> "lb"
    }
  }
  
  return { type: 'unknown' }
}

/**
 * Convert distance to meters
 */
export function distanceToMeters(value: number, unit: string): number {
  const unitLower = unit.toLowerCase()
  switch (unitLower) {
    case 'km':
    case 'kilometres':
    case 'kilometers':
      return value * 1000
    case 'm':
    case 'meters':
      return value
    case 'mi':
    case 'miles':
      return value * 1609.34
    case 'yd':
    case 'yards':
      return value * 0.9144
    default:
      return value
  }
}
