// Settings store using Pinia

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Settings, NormalizationOverride, AppConfig, AIGroupingResult } from '@/types'
import { loadConfig, saveConfig, getDefaultConfig } from '@/config'

export const useSettingsStore = defineStore('settings', () => {
  // Default settings
  const dbWeightIsPerHand = ref(true)
  const defaultDisplacementM = ref(0.45)
  
  // Config from file
  const config = ref<AppConfig>(getDefaultConfig())
  const configLoaded = ref(false)
  
  // AI grouping cache
  const aiGroupingCache = ref<AIGroupingResult | null>(null)
  
  // Normalization overrides (user customizations)
  const normalizationOverrides = ref<NormalizationOverride[]>([])
  
  // Current tab
  const activeTab = ref<'dashboard' | 'exercises' | 'sessions' | 'debug' | 'all-exercises' | 'animation'>('dashboard')
  
  // Settings object for calculators
  const settings = computed<Settings>(() => ({
    dbWeightIsPerHand: dbWeightIsPerHand.value,
    defaultDisplacementM: defaultDisplacementM.value,
  }))
  
  // Check if OpenAI is configured
  const hasOpenAIKey = computed(() => config.value.openai.apiKey.length > 0)
  
  // Get bodyweight in kg
  const bodyweightKg = computed(() => {
    const bw = config.value.user.bodyweight
    return config.value.user.bodyweightUnit === 'kg' ? bw : bw * 0.453592
  })
  
  // Get pool length in meters
  const poolLengthMeters = computed(() => {
    const len = config.value.pool.length
    return config.value.pool.lengthUnit === 'm' ? len : len * 0.9144
  })
  
  // Actions
  async function initConfig() {
    if (configLoaded.value) return
    
    try {
      config.value = await loadConfig()
      configLoaded.value = true
    } catch (e) {
      console.error('Failed to load config:', e)
    }
  }
  
  async function updateConfig(newConfig: AppConfig) {
    config.value = newConfig
    await saveConfig(newConfig)
  }
  
  function setDbWeightIsPerHand(value: boolean) {
    dbWeightIsPerHand.value = value
  }
  
  function setDefaultDisplacement(value: number) {
    defaultDisplacementM.value = value
  }
  
  function setActiveTab(tab: 'dashboard' | 'exercises' | 'sessions' | 'debug' | 'all-exercises' | 'animation') {
    activeTab.value = tab
  }
  
  function addNormalizationOverride(override: NormalizationOverride) {
    const existing = normalizationOverrides.value.findIndex(
      o => o.rawName === override.rawName
    )
    if (existing >= 0) {
      normalizationOverrides.value[existing] = override
    } else {
      normalizationOverrides.value.push(override)
    }
  }
  
  function removeNormalizationOverride(rawName: string) {
    normalizationOverrides.value = normalizationOverrides.value.filter(
      o => o.rawName !== rawName
    )
  }
  
  function clearNormalizationOverrides() {
    normalizationOverrides.value = []
  }
  
  function setAIGroupingCache(result: AIGroupingResult) {
    aiGroupingCache.value = result
  }
  
  function clearAIGroupingCache() {
    aiGroupingCache.value = null
  }
  
  return {
    // State
    dbWeightIsPerHand,
    defaultDisplacementM,
    normalizationOverrides,
    activeTab,
    config,
    configLoaded,
    aiGroupingCache,
    
    // Computed
    settings,
    hasOpenAIKey,
    bodyweightKg,
    poolLengthMeters,
    
    // Actions
    initConfig,
    updateConfig,
    setDbWeightIsPerHand,
    setDefaultDisplacement,
    setActiveTab,
    addNormalizationOverride,
    removeNormalizationOverride,
    clearNormalizationOverrides,
    setAIGroupingCache,
    clearAIGroupingCache,
  }
})
