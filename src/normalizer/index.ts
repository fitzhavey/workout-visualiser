// Exercise name normalization

import { PLURAL_TO_SINGULAR, EXERCISE_SYNONYMS, GROUP_MAPPINGS } from './synonyms'
import { EQUIPMENT_TOKENS } from './equipment'

export interface NormalizationResult {
  canonicalName: string
  groupKey: string
}

/**
 * Normalize an exercise name to a canonical form
 */
export function normalizeExercise(rawName: string): NormalizationResult {
  let name = rawName.toLowerCase().trim()
  
  // Remove emojis and special characters but keep alphanumeric, spaces, and hyphens
  name = name.replace(/[^\w\s\-]/g, ' ')
  
  // Normalize whitespace
  name = name.replace(/\s+/g, ' ').trim()
  
  // Extract and normalize equipment tokens
  let equipment = ''
  for (const [token, normalized] of Object.entries(EQUIPMENT_TOKENS)) {
    const pattern = new RegExp(`\\b${token}\\b`, 'gi')
    if (pattern.test(name)) {
      equipment = normalized
      name = name.replace(pattern, '').trim()
    }
  }
  
  // Remove parentheses content that's been extracted
  name = name.replace(/\(\s*\)/g, '').trim()
  
  // Normalize whitespace again
  name = name.replace(/\s+/g, ' ').trim()
  
  // Apply plural to singular
  const words = name.split(' ')
  const singularized = words.map(word => PLURAL_TO_SINGULAR[word] || word)
  name = singularized.join(' ')
  
  // Check for known synonyms
  if (EXERCISE_SYNONYMS[name]) {
    name = EXERCISE_SYNONYMS[name]
  }
  
  // Build canonical name with equipment suffix
  const canonicalName = equipment ? `${name} ${equipment}` : name
  
  // Determine group key
  let groupKey = GROUP_MAPPINGS[name] || name
  
  // If not in mappings, try to extract a base exercise name
  if (!GROUP_MAPPINGS[name]) {
    // Remove common modifiers to find base
    const modifiers = ['incline', 'decline', 'seated', 'standing', 'lying', 'overhead', 'reverse', 'close grip', 'wide grip']
    let baseName = name
    for (const mod of modifiers) {
      baseName = baseName.replace(new RegExp(`\\b${mod}\\b`, 'gi'), '').trim()
    }
    baseName = baseName.replace(/\s+/g, ' ').trim()
    
    if (GROUP_MAPPINGS[baseName]) {
      groupKey = GROUP_MAPPINGS[baseName]
    } else {
      groupKey = baseName || name
    }
  }
  
  return { canonicalName, groupKey }
}

/**
 * Get all unique exercise names from entries
 */
export function getUniqueExercises(entries: { rawName: string; canonicalName: string; groupKey: string }[]): {
  rawName: string
  canonicalName: string
  groupKey: string
}[] {
  const seen = new Map<string, { rawName: string; canonicalName: string; groupKey: string }>()
  
  for (const entry of entries) {
    if (!seen.has(entry.canonicalName)) {
      seen.set(entry.canonicalName, {
        rawName: entry.rawName,
        canonicalName: entry.canonicalName,
        groupKey: entry.groupKey,
      })
    }
  }
  
  return Array.from(seen.values()).sort((a, b) => a.canonicalName.localeCompare(b.canonicalName))
}

// Re-export utilities
export { isDumbbellExercise, isBodyweightExercise } from './equipment'
