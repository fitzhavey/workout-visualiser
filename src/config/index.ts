// Config file loader and saver
// Note: In Tauri, we'd use the fs API. For web dev, we use localStorage as fallback.

import type { AppConfig } from '@/types'

const CONFIG_STORAGE_KEY = 'workout-visualiser-config'

/**
 * Get OpenAI API key from environment variable
 */
export function getEnvOpenAIKey(): string {
  return import.meta.env.VITE_OPENAI_API_KEY || ''
}

/**
 * Check if OpenAI key is from environment
 */
export function isOpenAIKeyFromEnv(): boolean {
  return !!import.meta.env.VITE_OPENAI_API_KEY
}

const DEFAULT_CONFIG: AppConfig = {
  user: {
    bodyweight: 180,
    bodyweightUnit: 'lbs',
  },
  pool: {
    length: 25,
    lengthUnit: 'm',
  },
  openai: {
    apiKey: '', // Will be overridden by env var if set
  },
  animation: {
    defaultSpeed: 2.0,
  },
}

/**
 * Load config from localStorage (web) or file system (Tauri)
 * Environment variables take precedence for sensitive data like API keys
 */
export async function loadConfig(): Promise<AppConfig> {
  let config = { ...DEFAULT_CONFIG }
  
  try {
    // Try localStorage first (works in both web and Tauri)
    const stored = localStorage.getItem(CONFIG_STORAGE_KEY)
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<AppConfig>
      // Merge with defaults to ensure all fields exist
      config = mergeConfig(DEFAULT_CONFIG, parsed)
    }
  } catch (e) {
    console.warn('Failed to load config from localStorage:', e)
  }
  
  // Environment variable takes precedence for OpenAI key
  const envKey = getEnvOpenAIKey()
  if (envKey) {
    config.openai.apiKey = envKey
  }
  
  return config
}

/**
 * Save config to localStorage (web) or file system (Tauri)
 */
export async function saveConfig(config: AppConfig): Promise<void> {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config, null, 2))
  } catch (e) {
    console.error('Failed to save config:', e)
    throw e
  }
}

/**
 * Deep merge config objects, with source values overriding defaults
 */
function mergeConfig(defaults: AppConfig, source: Partial<AppConfig>): AppConfig {
  return {
    user: {
      ...defaults.user,
      ...source.user,
    },
    pool: {
      ...defaults.pool,
      ...source.pool,
    },
    openai: {
      ...defaults.openai,
      ...source.openai,
    },
    animation: {
      ...defaults.animation,
      ...source.animation,
    },
  }
}

/**
 * Get default config
 */
export function getDefaultConfig(): AppConfig {
  return { ...DEFAULT_CONFIG }
}

/**
 * Convert bodyweight to kg
 */
export function bodyweightToKg(weight: number, unit: 'lbs' | 'kg'): number {
  return unit === 'kg' ? weight : weight * 0.453592
}

/**
 * Convert pool length to meters
 */
export function poolLengthToMeters(length: number, unit: 'm' | 'yd'): number {
  return unit === 'm' ? length : length * 0.9144
}
