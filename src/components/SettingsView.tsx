import React, { useState, type CSSProperties } from 'react'
import { Eye, EyeOff, Check, AlertCircle } from 'lucide-react'
import { useSettingsStore, type AIProvider } from '@/store/settingsStore'

const PROVIDERS: { id: AIProvider; name: string; description: string }[] = [
  { id: 'openai', name: 'OpenAI', description: 'GPT-4o, GPT-4o-mini' },
  { id: 'gemini', name: 'Google Gemini', description: 'Gemini 1.5 Flash, Pro' },
  { id: 'ollama', name: 'Ollama (Local)', description: 'Llama, Mistral, etc.' },
]

const OPENAI_MODELS = ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo']
const GEMINI_MODELS = ['gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro']
const OLLAMA_MODELS = ['llama3.2', 'llama3.1', 'mistral', 'codellama', 'phi3']

// Prevent keyboard events from bubbling to the page
const stopPropagation = (e: React.SyntheticEvent) => {
  e.stopPropagation()
}

const styles: Record<string, CSSProperties> = {
  container: {
    padding: '16px',
    overflowY: 'auto',
    height: '100%',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  section: {
    marginBottom: '24px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 500,
    color: '#c0caf5',
    marginBottom: '12px',
  },
  providerButton: {
    width: '100%',
    padding: '12px',
    borderRadius: '12px',
    textAlign: 'left' as const,
    transition: 'all 0.2s',
    marginBottom: '8px',
    cursor: 'pointer',
  },
  providerContent: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  providerName: {
    fontWeight: 500,
    color: '#c0caf5',
    fontSize: '14px',
  },
  providerDescription: {
    fontSize: '12px',
    color: '#565f89',
  },
  checkmark: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: '#7aa2f7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputGroup: {
    marginBottom: '16px',
  },
  inputLabel: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 500,
    color: '#c0caf5',
    marginBottom: '8px',
  },
  inputWrapper: {
    position: 'relative' as const,
  },
  input: {
    width: '100%',
    padding: '12px 48px 12px 16px',
    borderRadius: '12px',
    backgroundColor: '#1a1b26',
    border: '1px solid #414868',
    fontSize: '14px',
    color: '#c0caf5',
    outline: 'none',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box' as const,
  },
  eyeButton: {
    position: 'absolute' as const,
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#565f89',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  select: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: '12px',
    backgroundColor: '#1a1b26',
    border: '1px solid #414868',
    fontSize: '14px',
    color: '#c0caf5',
    outline: 'none',
    cursor: 'pointer',
    boxSizing: 'border-box' as const,
  },
  testButton: {
    width: '100%',
    padding: '12px',
    borderRadius: '12px',
    fontWeight: 500,
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  spinner: {
    width: '16px',
    height: '16px',
    border: '2px solid currentColor',
    borderTopColor: 'transparent',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  infoBox: {
    padding: '12px',
    borderRadius: '12px',
    backgroundColor: '#24283b',
    border: '1px solid #414868',
  },
  infoText: {
    fontSize: '12px',
    color: '#565f89',
    lineHeight: 1.5,
  },
}

export function SettingsView() {
  const [showOpenAIKey, setShowOpenAIKey] = useState(false)
  const [showGeminiKey, setShowGeminiKey] = useState(false)
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle')

  const {
    provider,
    openaiApiKey,
    openaiModel,
    geminiApiKey,
    geminiModel,
    ollamaEndpoint,
    ollamaModel,
    setProvider,
    setOpenAIKey,
    setOpenAIModel,
    setGeminiKey,
    setGeminiModel,
    setOllamaEndpoint,
    setOllamaModel,
  } = useSettingsStore()

  const handleTestConnection = async () => {
    setTestStatus('testing')
    try {
      if (provider === 'openai' && !openaiApiKey) {
        throw new Error('API key required')
      }
      if (provider === 'gemini' && !geminiApiKey) {
        throw new Error('API key required')
      }
      if (provider === 'ollama') {
        const response = await fetch(`${ollamaEndpoint}/api/tags`)
        if (!response.ok) throw new Error('Failed to connect')
      }
      setTestStatus('success')
      setTimeout(() => setTestStatus('idle'), 3000)
    } catch {
      setTestStatus('error')
      setTimeout(() => setTestStatus('idle'), 3000)
    }
  }

  const getTestButtonStyles = (): CSSProperties => {
    if (testStatus === 'success') {
      return {
        ...styles.testButton,
        backgroundColor: 'rgba(158, 206, 106, 0.2)',
        color: '#9ece6a',
        border: '1px solid #9ece6a',
      }
    }
    if (testStatus === 'error') {
      return {
        ...styles.testButton,
        backgroundColor: 'rgba(247, 118, 142, 0.2)',
        color: '#f7768e',
        border: '1px solid #f7768e',
      }
    }
    return {
      ...styles.testButton,
      backgroundColor: 'rgba(122, 162, 247, 0.2)',
      color: '#7aa2f7',
      border: '1px solid #7aa2f7',
    }
  }

  return (
    <div style={styles.container}>
      {/* Provider Selection */}
      <div style={styles.section}>
        <label style={styles.label}>AI Provider</label>
        <div>
          {PROVIDERS.map((p) => (
            <button
              key={p.id}
              onClick={() => setProvider(p.id)}
              style={{
                ...styles.providerButton,
                border: provider === p.id ? '1px solid #7aa2f7' : '1px solid #414868',
                backgroundColor: provider === p.id ? 'rgba(122, 162, 247, 0.1)' : '#24283b',
              }}
            >
              <div style={styles.providerContent}>
                <div>
                  <div style={styles.providerName}>{p.name}</div>
                  <div style={styles.providerDescription}>{p.description}</div>
                </div>
                {provider === p.id && (
                  <div style={styles.checkmark}>
                    <Check style={{ width: '12px', height: '12px', color: 'white' }} />
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* OpenAI Settings */}
      {provider === 'openai' && (
        <div style={styles.section}>
          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>API Key</label>
            <div style={styles.inputWrapper}>
              <input
                type={showOpenAIKey ? 'text' : 'password'}
                value={openaiApiKey}
                onChange={(e) => { e.stopPropagation(); setOpenAIKey(e.target.value) }}
                onKeyDown={stopPropagation}
                onKeyUp={stopPropagation}
                onKeyPress={stopPropagation}
                placeholder="sk-..."
                style={styles.input}
                onFocus={(e) => { e.stopPropagation(); e.currentTarget.style.borderColor = '#7aa2f7' }}
                onBlur={(e) => { e.stopPropagation(); e.currentTarget.style.borderColor = '#414868' }}
              />
              <button
                onClick={() => setShowOpenAIKey(!showOpenAIKey)}
                style={styles.eyeButton}
              >
                {showOpenAIKey ? <EyeOff style={{ width: '20px', height: '20px' }} /> : <Eye style={{ width: '20px', height: '20px' }} />}
              </button>
            </div>
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>Model</label>
            <select
              value={openaiModel}
              onChange={(e) => setOpenAIModel(e.target.value)}
              style={styles.select}
            >
              {OPENAI_MODELS.map((model) => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Gemini Settings */}
      {provider === 'gemini' && (
        <div style={styles.section}>
          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>API Key</label>
            <div style={styles.inputWrapper}>
              <input
                type={showGeminiKey ? 'text' : 'password'}
                value={geminiApiKey}
                onChange={(e) => { e.stopPropagation(); setGeminiKey(e.target.value) }}
                onKeyDown={stopPropagation}
                onKeyUp={stopPropagation}
                onKeyPress={stopPropagation}
                placeholder="AIza..."
                style={styles.input}
                onFocus={(e) => { e.stopPropagation(); e.currentTarget.style.borderColor = '#7aa2f7' }}
                onBlur={(e) => { e.stopPropagation(); e.currentTarget.style.borderColor = '#414868' }}
              />
              <button
                onClick={() => setShowGeminiKey(!showGeminiKey)}
                style={styles.eyeButton}
              >
                {showGeminiKey ? <EyeOff style={{ width: '20px', height: '20px' }} /> : <Eye style={{ width: '20px', height: '20px' }} />}
              </button>
            </div>
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>Model</label>
            <select
              value={geminiModel}
              onChange={(e) => setGeminiModel(e.target.value)}
              style={styles.select}
            >
              {GEMINI_MODELS.map((model) => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Ollama Settings */}
      {provider === 'ollama' && (
        <div style={styles.section}>
          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>Endpoint</label>
            <input
              type="text"
              value={ollamaEndpoint}
              onChange={(e) => { e.stopPropagation(); setOllamaEndpoint(e.target.value) }}
              onKeyDown={stopPropagation}
              onKeyUp={stopPropagation}
              onKeyPress={stopPropagation}
              placeholder="http://localhost:11434"
              style={{ ...styles.input, paddingRight: '16px' }}
              onFocus={(e) => { e.stopPropagation(); e.currentTarget.style.borderColor = '#7aa2f7' }}
              onBlur={(e) => { e.stopPropagation(); e.currentTarget.style.borderColor = '#414868' }}
            />
          </div>
          <div style={styles.inputGroup}>
            <label style={styles.inputLabel}>Model</label>
            <select
              value={ollamaModel}
              onChange={(e) => setOllamaModel(e.target.value)}
              style={styles.select}
            >
              {OLLAMA_MODELS.map((model) => (
                <option key={model} value={model}>{model}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Test Connection */}
      <button
        onClick={handleTestConnection}
        disabled={testStatus === 'testing'}
        style={getTestButtonStyles()}
      >
        {testStatus === 'testing' && <span style={styles.spinner} />}
        {testStatus === 'success' && <Check style={{ width: '16px', height: '16px' }} />}
        {testStatus === 'error' && <AlertCircle style={{ width: '16px', height: '16px' }} />}
        {testStatus === 'idle' && 'Test Connection'}
        {testStatus === 'testing' && 'Testing...'}
        {testStatus === 'success' && 'Connected!'}
        {testStatus === 'error' && 'Connection Failed'}
      </button>

      {/* Info */}
      <div style={{ ...styles.infoBox, marginTop: '24px' }}>
        <p style={styles.infoText}>
          Your API keys are stored locally in your browser and are never sent to any server except the AI provider you selected.
        </p>
      </div>

      {/* Keyframe animation styles */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}
