// Main parser for gym log text

import type { Session, Entry, ParseResult, ParseWarning, Modality, Load } from '@/types'
import { parseDate } from '@/utils/date'
import { classifyLine, parseLoadOrDuration, distanceToMeters } from './tokenizer'
import { normalizeExercise } from '@/normalizer'

let entryIdCounter = 0
let sessionIdCounter = 0

function generateEntryId(): string {
  return `entry_${++entryIdCounter}`
}

function generateSessionId(): string {
  return `session_${++sessionIdCounter}`
}

// Keywords for modality detection
const CARDIO_KEYWORDS = ['treadmill', 'bike', 'elliptical', 'run', 'jog', 'cycling', 'rowing machine', 'stairmaster']
const SWIM_KEYWORDS = ['swim', 'pool', 'lap', 'freestyle', 'backstroke', 'breaststroke']

function detectModality(name: string, hasSets: boolean, hasDuration: boolean, hasDistance: boolean): Modality {
  const nameLower = name.toLowerCase()
  
  for (const keyword of SWIM_KEYWORDS) {
    if (nameLower.includes(keyword)) {
      return 'swim'
    }
  }
  
  for (const keyword of CARDIO_KEYWORDS) {
    if (nameLower.includes(keyword)) {
      return 'cardio'
    }
  }
  
  if (hasSets) {
    return 'strength'
  }
  
  if (hasDuration || hasDistance) {
    return 'cardio'
  }
  
  return 'other'
}

/**
 * Parse session type and optional bodyweight from header
 * e.g., "Pull 181" -> { type: "Pull", bodyweight: 181 }
 * e.g., "Push" -> { type: "Push", bodyweight: undefined }
 */
function parseSessionTypeAndWeight(str: string): { type: string; bodyweight?: number } {
  const trimmed = str.trim()
  const match = trimmed.match(/^(.+?)\s+(\d+(?:\.\d+)?)$/)
  
  if (match) {
    return {
      type: match[1].trim(),
      bodyweight: parseFloat(match[2]),
    }
  }
  
  return { type: trimmed }
}

/**
 * Parse a single entry block (lines between semicolons)
 */
function parseEntry(lines: string[], warnings: ParseWarning[], sessionId: string): Entry | null {
  if (lines.length === 0) return null
  
  let rawName = ''
  let load: Load | undefined
  let durationSec: number | undefined
  let distanceMeters: number | undefined
  const sets: number[] = []
  const metrics: Record<string, number> = {}
  const notes: string[] = []
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const classified = classifyLine(line)
    
    switch (classified.type) {
      case 'exercise_name': {
        const parsed = classified.parsed as { name: string; loadOrDuration: string }
        rawName = parsed.name
        const loadResult = parseLoadOrDuration(parsed.loadOrDuration)
        
        if (loadResult.type === 'load') {
          if (loadResult.unit === 'bodyweight') {
            load = { value: 0, unit: 'bodyweight' }
          } else {
            load = { 
              value: loadResult.value!, 
              unit: (loadResult.unit === 'kg' ? 'kg' : 'lbs') as 'lbs' | 'kg'
            }
          }
        } else if (loadResult.type === 'duration') {
          durationSec = loadResult.value
        } else {
          // Try to parse as just a name without comma separation
          notes.push(`Could not parse load/duration: ${parsed.loadOrDuration}`)
        }
        break
      }
      
      case 'sets': {
        const parsed = classified.parsed as { sets: number[] }
        sets.push(...parsed.sets)
        break
      }
      
      case 'distance': {
        const parsed = classified.parsed as { value: number; unit: string }
        distanceMeters = distanceToMeters(parsed.value, parsed.unit)
        break
      }
      
      case 'metric': {
        const parsed = classified.parsed as { key: string; value: number }
        metrics[parsed.key] = parsed.value
        break
      }
      
      case 'empty':
      case 'title':
        // Ignore
        break
      
      case 'unknown':
        if (line.trim()) {
          // If it's the first line and we don't have a name yet, treat it as name
          if (i === 0 && !rawName) {
            rawName = line.trim()
          } else {
            notes.push(line.trim())
            warnings.push({
              type: 'unknown_line',
              message: `Unknown line format in entry`,
              line: line.trim(),
              sessionId,
            })
          }
        }
        break
      
      default:
        notes.push(line.trim())
    }
  }
  
  if (!rawName) {
    return null
  }
  
  // Normalize exercise name
  const { canonicalName, groupKey } = normalizeExercise(rawName)
  
  // Detect modality
  const modality = detectModality(
    rawName, 
    sets.length > 0, 
    durationSec !== undefined, 
    distanceMeters !== undefined
  )
  
  return {
    id: generateEntryId(),
    rawName,
    canonicalName,
    groupKey,
    modality,
    load,
    durationSec,
    distanceMeters,
    sets,
    metrics,
    notes,
  }
}

/**
 * Parse the complete gym log text
 */
export function parseGymLog(text: string): ParseResult {
  const warnings: ParseWarning[] = []
  const unmappedLines: string[] = []
  const sessions: Session[] = []
  
  // Reset counters for consistent IDs
  entryIdCounter = 0
  sessionIdCounter = 0
  
  // Split text into lines
  const lines = text.split('\n')
  
  // Find session headers and split into session blocks
  const sessionBlocks: { header: typeof classifyLine extends (s: string) => infer R ? R : never; startLine: number; lines: string[] }[] = []
  let currentBlock: { header: ReturnType<typeof classifyLine>; startLine: number; lines: string[] } | null = null
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const classified = classifyLine(line)
    
    if (classified.type === 'session_header') {
      // Start new session block
      if (currentBlock) {
        sessionBlocks.push(currentBlock)
      }
      currentBlock = {
        header: classified,
        startLine: i,
        lines: [],
      }
    } else if (currentBlock) {
      currentBlock.lines.push(line)
    } else if (classified.type !== 'empty' && classified.type !== 'title') {
      // Line before any session header
      if (line.trim()) {
        unmappedLines.push(line.trim())
        warnings.push({
          type: 'unknown_line',
          message: 'Line appears before any session header',
          line: line.trim(),
          lineNumber: i + 1,
        })
      }
    }
  }
  
  // Don't forget the last block
  if (currentBlock) {
    sessionBlocks.push(currentBlock)
  }
  
  // Parse each session block
  for (const block of sessionBlocks) {
    const headerParsed = block.header.parsed as { day: number; month: string; typeAndWeight: string }
    
    let date: Date
    try {
      date = parseDate(headerParsed.day, headerParsed.month)
    } catch (e) {
      warnings.push({
        type: 'parse_error',
        message: `Failed to parse date: ${headerParsed.day} ${headerParsed.month}`,
        line: block.header.raw,
        lineNumber: block.startLine + 1,
      })
      continue
    }
    
    const { type, bodyweight } = parseSessionTypeAndWeight(headerParsed.typeAndWeight)
    const sessionId = generateSessionId()
    
    // Split entries by semicolon
    const bodyText = block.lines.join('\n')
    const entryBlocks = bodyText.split(';').map(s => s.trim()).filter(s => s)
    
    const entries: Entry[] = []
    for (const entryBlock of entryBlocks) {
      const entryLines = entryBlock.split('\n').map(s => s.trim()).filter(s => s)
      const entry = parseEntry(entryLines, warnings, sessionId)
      if (entry) {
        entries.push(entry)
      }
    }
    
    sessions.push({
      id: sessionId,
      date,
      type,
      bodyweight,
      entries,
      rawText: block.header.raw + '\n' + bodyText,
    })
  }
  
  // Sort sessions by date (oldest first)
  sessions.sort((a, b) => a.date.getTime() - b.date.getTime())
  
  return { sessions, warnings, unmappedLines }
}

// Re-export for convenience
export * from './types'
