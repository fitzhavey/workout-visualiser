<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useSettingsStore } from '@/stores'
import { isOpenAIKeyFromEnv } from '@/config'

const settingsStore = useSettingsStore()
const showPanel = ref(false)
const saveStatus = ref<'idle' | 'saving' | 'saved' | 'error'>('idle')

// Local form state
const bodyweight = ref(settingsStore.config.user.bodyweight)
const bodyweightUnit = ref(settingsStore.config.user.bodyweightUnit)
const poolLength = ref(settingsStore.config.pool.length)
const poolLengthUnit = ref(settingsStore.config.pool.lengthUnit)
const openaiApiKey = ref(settingsStore.config.openai.apiKey)
const animationSpeed = ref(settingsStore.config.animation.defaultSpeed)

// Check if OpenAI key is from environment
const isKeyFromEnv = computed(() => isOpenAIKeyFromEnv())

// Sync from store when it changes
onMounted(() => {
  syncFromStore()
})

function syncFromStore() {
  bodyweight.value = settingsStore.config.user.bodyweight
  bodyweightUnit.value = settingsStore.config.user.bodyweightUnit
  poolLength.value = settingsStore.config.pool.length
  poolLengthUnit.value = settingsStore.config.pool.lengthUnit
  openaiApiKey.value = settingsStore.config.openai.apiKey
  animationSpeed.value = settingsStore.config.animation.defaultSpeed
}

async function handleSave() {
  saveStatus.value = 'saving'
  
  try {
    await settingsStore.updateConfig({
      user: {
        bodyweight: bodyweight.value,
        bodyweightUnit: bodyweightUnit.value,
      },
      pool: {
        length: poolLength.value,
        lengthUnit: poolLengthUnit.value,
      },
      openai: {
        apiKey: openaiApiKey.value,
      },
      animation: {
        defaultSpeed: animationSpeed.value,
      },
    })
    
    saveStatus.value = 'saved'
    setTimeout(() => {
      saveStatus.value = 'idle'
    }, 2000)
  } catch (e) {
    saveStatus.value = 'error'
    console.error('Failed to save config:', e)
  }
}

function handleCancel() {
  syncFromStore()
  showPanel.value = false
}

const hasApiKey = computed(() => openaiApiKey.value.length > 0)
</script>

<template>
  <div class="config-panel-wrapper">
    <button class="config-toggle-btn" @click="showPanel = !showPanel" title="Settings">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="3"/>
        <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83"/>
      </svg>
    </button>
    
    <div v-if="showPanel" class="config-panel-overlay" @click.self="showPanel = false">
      <div class="config-panel">
        <div class="panel-header">
          <h2>Configuration</h2>
          <button class="close-btn" @click="showPanel = false">&times;</button>
        </div>
        
        <div class="panel-content">
          <!-- User Settings -->
          <section class="config-section">
            <h3>User</h3>
            <div class="form-row">
              <label for="bodyweight">Default Bodyweight</label>
              <div class="input-with-unit">
                <input
                  id="bodyweight"
                  type="number"
                  v-model.number="bodyweight"
                  min="0"
                  step="0.5"
                />
                <select v-model="bodyweightUnit">
                  <option value="lbs">lbs</option>
                  <option value="kg">kg</option>
                </select>
              </div>
            </div>
          </section>
          
          <!-- Pool Settings -->
          <section class="config-section">
            <h3>Pool</h3>
            <div class="form-row">
              <label for="poolLength">Pool Length</label>
              <div class="input-with-unit">
                <input
                  id="poolLength"
                  type="number"
                  v-model.number="poolLength"
                  min="0"
                  step="1"
                />
                <select v-model="poolLengthUnit">
                  <option value="m">meters</option>
                  <option value="yd">yards</option>
                </select>
              </div>
            </div>
            <p class="hint">Used to calculate swim laps from distance</p>
          </section>
          
          <!-- OpenAI Settings -->
          <section class="config-section">
            <h3>OpenAI (for AI Exercise Grouping)</h3>
            <div class="form-row">
              <label for="openaiKey">API Key</label>
              <div v-if="isKeyFromEnv" class="env-key-display">
                <span class="env-badge">ENV</span>
                <span class="env-key-masked">{{ '•'.repeat(20) }}</span>
              </div>
              <input
                v-else
                id="openaiKey"
                type="password"
                v-model="openaiApiKey"
                placeholder="sk-..."
                class="full-width"
              />
            </div>
            <p class="hint" :class="{ success: hasApiKey, env: isKeyFromEnv }">
              <template v-if="isKeyFromEnv">
                Loaded from VITE_OPENAI_API_KEY environment variable
              </template>
              <template v-else-if="hasApiKey">
                API key configured
              </template>
              <template v-else>
                Optional: Set VITE_OPENAI_API_KEY in .env or enter manually
              </template>
            </p>
          </section>
          
          <!-- Animation Settings -->
          <section class="config-section">
            <h3>Animation</h3>
            <div class="form-row">
              <label for="animSpeed">Default Playback Speed</label>
              <div class="input-with-unit">
                <input
                  id="animSpeed"
                  type="number"
                  v-model.number="animationSpeed"
                  min="0.5"
                  max="4"
                  step="0.5"
                />
                <span class="unit-label">x</span>
              </div>
            </div>
          </section>
        </div>
        
        <div class="panel-footer">
          <span v-if="saveStatus === 'saved'" class="save-status success">Saved!</span>
          <span v-if="saveStatus === 'error'" class="save-status error">Error saving</span>
          <div class="button-group">
            <button class="btn btn-secondary" @click="handleCancel">Cancel</button>
            <button 
              class="btn btn-primary" 
              @click="handleSave"
              :disabled="saveStatus === 'saving'"
            >
              {{ saveStatus === 'saving' ? 'Saving...' : 'Save' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.config-panel-wrapper {
  position: relative;
}

.config-toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  background: var(--bg-tertiary);
  color: var(--text-secondary);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s ease;
}

.config-toggle-btn:hover {
  background: var(--bg-hover);
  color: var(--text-primary);
}

.config-panel-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.config-panel {
  background: var(--bg-secondary);
  border-radius: 12px;
  width: 90%;
  max-width: 480px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border-color);
}

.panel-header h2 {
  margin: 0;
  font-size: 1.125rem;
  color: var(--text-primary);
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: var(--text-muted);
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

.close-btn:hover {
  color: var(--text-primary);
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 1rem 1.25rem;
}

.config-section {
  margin-bottom: 1.5rem;
}

.config-section:last-child {
  margin-bottom: 0;
}

.config-section h3 {
  margin: 0 0 0.75rem 0;
  font-size: 0.875rem;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.form-row {
  margin-bottom: 0.75rem;
}

.form-row label {
  display: block;
  margin-bottom: 0.375rem;
  font-size: 0.875rem;
  color: var(--text-primary);
}

.input-with-unit {
  display: flex;
  gap: 0.5rem;
}

.input-with-unit input {
  flex: 1;
  min-width: 0;
}

.input-with-unit select,
.input-with-unit .unit-label {
  width: 80px;
  flex-shrink: 0;
}

.unit-label {
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

input, select {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 0.875rem;
}

input:focus, select:focus {
  outline: none;
  border-color: var(--accent-color);
}

input.full-width {
  width: 100%;
}

.hint {
  margin: 0.375rem 0 0 0;
  font-size: 0.75rem;
  color: var(--text-muted);
}

.hint.success {
  color: var(--success-color);
}

.hint.env {
  color: var(--accent-color);
}

.env-key-display {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  border-radius: 6px;
}

.env-badge {
  padding: 0.125rem 0.375rem;
  background: var(--accent-color);
  color: white;
  font-size: 0.625rem;
  font-weight: 600;
  border-radius: 3px;
  letter-spacing: 0.05em;
}

.env-key-masked {
  color: var(--text-muted);
  font-family: monospace;
  letter-spacing: 0.1em;
}

.panel-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--border-color);
  background: var(--bg-tertiary);
}

.save-status {
  font-size: 0.875rem;
}

.save-status.success {
  color: var(--success-color);
}

.save-status.error {
  color: var(--error-color);
}

.button-group {
  display: flex;
  gap: 0.5rem;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--accent-color);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: var(--accent-color-hover);
}

.btn-secondary {
  background: var(--bg-primary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.btn-secondary:hover:not(:disabled) {
  background: var(--bg-hover);
}
</style>
