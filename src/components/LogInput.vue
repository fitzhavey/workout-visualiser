<script setup lang="ts">
import { computed } from 'vue'
import { useLogStore } from '@/stores'
import { SAMPLE_GYM_LOG } from '@/data/sampleLog'

const logStore = useLogStore()

const inputText = computed({
  get: () => logStore.rawText,
  set: (value: string) => logStore.setRawText(value),
})

function handleParse() {
  logStore.parse()
}

function loadSample() {
  logStore.setRawText(SAMPLE_GYM_LOG)
}

function handleClear() {
  logStore.clear()
}
</script>

<template>
  <div class="log-input">
    <div class="input-header">
      <label for="log-textarea">Paste your gym log below:</label>
      <div class="button-group">
        <button @click="loadSample" class="btn btn-secondary" title="Load sample data">
          Sample
        </button>
        <button @click="handleClear" class="btn btn-secondary" :disabled="!inputText">
          Clear
        </button>
        <button @click="handleParse" class="btn btn-primary" :disabled="!inputText">
          Parse
        </button>
      </div>
    </div>
    
    <textarea
      id="log-textarea"
      v-model="inputText"
      placeholder="2 February: Pull 181
treadmill, 10min
1.73km;
incline rows (dumbbell), 35lbs
12 12 12 12;
..."
      rows="6"
    ></textarea>
    
    <div v-if="logStore.parseError" class="parse-error">
      {{ logStore.parseError }}
    </div>
    
    <div v-if="logStore.isParsed" class="parse-summary">
      Parsed {{ logStore.sessions.length }} sessions with {{ logStore.allEntries.length }} exercises
      <span v-if="logStore.warnings.length > 0" class="warning-count">
        ({{ logStore.warnings.length }} warnings)
      </span>
    </div>
  </div>
</template>

<style scoped>
.log-input {
  padding: 1rem;
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
}

.input-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.input-header label {
  font-weight: 500;
  color: var(--text-primary);
}

.button-group {
  display: flex;
  gap: 0.5rem;
}

textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--border-color);
  border-radius: 6px;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
  font-size: 0.875rem;
  resize: vertical;
  background: var(--bg-primary);
  color: var(--text-primary);
}

textarea:focus {
  outline: none;
  border-color: var(--accent-color);
  box-shadow: 0 0 0 2px var(--accent-color-alpha);
}

textarea::placeholder {
  color: var(--text-muted);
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
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.btn-secondary:hover:not(:disabled) {
  background: var(--bg-hover);
}

.parse-error {
  margin-top: 0.5rem;
  padding: 0.5rem 0.75rem;
  background: var(--error-bg);
  color: var(--error-color);
  border-radius: 6px;
  font-size: 0.875rem;
}

.parse-summary {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.warning-count {
  color: var(--warning-color);
}
</style>
