// OpenAI integration for exercise grouping

import type { ExerciseGroup, AIGroupingResult } from '@/types'

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'

interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface OpenAIResponse {
  choices: {
    message: {
      content: string
    }
  }[]
}

/**
 * Group exercises using OpenAI's API
 */
export async function groupExercisesWithAI(
  exerciseNames: string[],
  apiKey: string
): Promise<AIGroupingResult> {
  if (!apiKey) {
    throw new Error('OpenAI API key is required')
  }

  if (exerciseNames.length === 0) {
    return { groups: [], timestamp: Date.now() }
  }

  const systemPrompt = `You are a fitness expert that groups similar exercises together.
Given a list of exercise names, group them into logical categories based on:
1. Similar movement patterns (e.g., all pressing movements together)
2. Same muscle groups targeted
3. Variations of the same base exercise (e.g., dumbbell bench press and barbell bench press)

Return ONLY a valid JSON object with this exact structure:
{
  "groups": [
    {
      "groupName": "Bench Press Variations",
      "exercises": ["bench press db", "incline bench press db", "bench press bb"]
    }
  ]
}

Rules:
- Each exercise should appear in exactly one group
- Use descriptive group names like "Bicep Curls", "Rowing Movements", "Squat Variations"
- If an exercise doesn't fit any group, put it in a group by itself
- Return valid JSON only, no markdown or explanation`

  const userPrompt = `Group these exercises:\n${exerciseNames.join('\n')}`

  const messages: OpenAIMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt },
  ]

  try {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages,
        temperature: 0.3,
        max_tokens: 2000,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`OpenAI API error: ${response.status} - ${error}`)
    }

    const data: OpenAIResponse = await response.json()
    const content = data.choices[0]?.message?.content

    if (!content) {
      throw new Error('No response from OpenAI')
    }

    // Parse the JSON response
    const parsed = JSON.parse(content) as { groups: ExerciseGroup[] }

    return {
      groups: parsed.groups,
      timestamp: Date.now(),
    }
  } catch (e) {
    console.error('OpenAI grouping error:', e)
    throw e
  }
}

/**
 * Fallback deterministic grouping when OpenAI is not available
 */
export function groupExercisesDeterministic(exerciseNames: string[]): AIGroupingResult {
  const groupMap: Record<string, string[]> = {}

  // Keywords to group by
  const groupKeywords: Record<string, string[]> = {
    'Bench Press': ['bench', 'chest press'],
    'Overhead Press': ['overhead press', 'shoulder press', 'military press', 'ohp'],
    'Rowing Movements': ['row', 'cable row', 'seated row'],
    'Bicep Curls': ['bicep curl', 'hammer curl', 'preacher curl', 'curl bb', 'curl db'],
    'Tricep Exercises': ['tricep', 'pushdown', 'skull crusher', 'extension'],
    'Lat Pulldowns': ['lat pulldown', 'pulldown'],
    'Pull-ups/Chin-ups': ['pullup', 'pull up', 'chinup', 'chin up'],
    'Squat Variations': ['squat', 'goblet'],
    'Leg Press': ['leg press'],
    'Leg Extensions': ['leg extension'],
    'Leg Curls': ['leg curl', 'hamstring curl'],
    'Deadlifts': ['deadlift', 'rdl', 'romanian'],
    'Calf Raises': ['calf raise', 'calf'],
    'Shoulder Raises': ['lateral raise', 'front raise', 'rear delt', 'side raise'],
    'Face Pulls': ['face pull'],
    'Chest Flyes': ['chest fly', 'pec fly', 'flye'],
    'Ab Exercises': ['crunch', 'leg raise', 'plank', 'ab', 'core', 'twist'],
    'Cardio': ['treadmill', 'bike', 'elliptical', 'run', 'jog', 'cardio'],
    'Swimming': ['swim', 'pool', 'lap'],
  }

  // Group each exercise
  for (const exercise of exerciseNames) {
    const lower = exercise.toLowerCase()
    let assigned = false

    for (const [groupName, keywords] of Object.entries(groupKeywords)) {
      for (const keyword of keywords) {
        if (lower.includes(keyword)) {
          if (!groupMap[groupName]) {
            groupMap[groupName] = []
          }
          groupMap[groupName].push(exercise)
          assigned = true
          break
        }
      }
      if (assigned) break
    }

    // If not assigned to any group, create a group for it
    if (!assigned) {
      const groupName = exercise.charAt(0).toUpperCase() + exercise.slice(1)
      if (!groupMap[groupName]) {
        groupMap[groupName] = []
      }
      groupMap[groupName].push(exercise)
    }
  }

  const groups: ExerciseGroup[] = Object.entries(groupMap).map(([groupName, exercises]) => ({
    groupName,
    exercises,
  }))

  // Sort groups by number of exercises (descending)
  groups.sort((a, b) => b.exercises.length - a.exercises.length)

  return {
    groups,
    timestamp: Date.now(),
  }
}

/**
 * Get exercise groups - uses AI if available, falls back to deterministic
 */
export async function getExerciseGroups(
  exerciseNames: string[],
  apiKey: string | null,
  cachedResult: AIGroupingResult | null
): Promise<AIGroupingResult> {
  // Check cache (valid for 24 hours)
  if (cachedResult) {
    const cacheAge = Date.now() - cachedResult.timestamp
    const cacheValid = cacheAge < 24 * 60 * 60 * 1000 // 24 hours
    
    if (cacheValid) {
      // Check if all exercises are in the cached result
      const cachedExercises = new Set(
        cachedResult.groups.flatMap(g => g.exercises)
      )
      const allCached = exerciseNames.every(e => cachedExercises.has(e))
      
      if (allCached) {
        return cachedResult
      }
    }
  }

  // Try OpenAI if API key is available
  if (apiKey) {
    try {
      return await groupExercisesWithAI(exerciseNames, apiKey)
    } catch (e) {
      console.warn('OpenAI grouping failed, falling back to deterministic:', e)
    }
  }

  // Fallback to deterministic grouping
  return groupExercisesDeterministic(exerciseNames)
}
