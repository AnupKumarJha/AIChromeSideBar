import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export type AIProvider = 'openai' | 'gemini' | 'ollama'

export interface Settings {
  provider: AIProvider
  openaiApiKey: string
  openaiModel: string
  geminiApiKey: string
  geminiModel: string
  ollamaEndpoint: string
  ollamaModel: string
}

interface SettingsState extends Settings {
  setProvider: (provider: AIProvider) => void
  setOpenAIKey: (key: string) => void
  setOpenAIModel: (model: string) => void
  setGeminiKey: (key: string) => void
  setGeminiModel: (model: string) => void
  setOllamaEndpoint: (endpoint: string) => void
  setOllamaModel: (model: string) => void
}

// Custom storage that uses chrome.storage.local
const chromeStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      const result = await chrome.storage.local.get(name)
      const value = result[name]
      return typeof value === 'string' ? value : null
    } catch {
      // Fallback to localStorage for development
      return localStorage.getItem(name)
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    try {
      await chrome.storage.local.set({ [name]: value })
    } catch {
      // Fallback to localStorage for development
      localStorage.setItem(name, value)
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await chrome.storage.local.remove(name)
    } catch {
      // Fallback to localStorage for development
      localStorage.removeItem(name)
    }
  },
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      provider: 'openai',
      openaiApiKey: '',
      openaiModel: 'gpt-4o-mini',
      geminiApiKey: '',
      geminiModel: 'gemini-2.0-flash',
      ollamaEndpoint: 'http://localhost:11434',
      ollamaModel: 'llama3.2',
      setProvider: (provider) => set({ provider }),
      setOpenAIKey: (key) => set({ openaiApiKey: key }),
      setOpenAIModel: (model) => set({ openaiModel: model }),
      setGeminiKey: (key) => set({ geminiApiKey: key }),
      setGeminiModel: (model) => set({ geminiModel: model }),
      setOllamaEndpoint: (endpoint) => set({ ollamaEndpoint: endpoint }),
      setOllamaModel: (model) => set({ ollamaModel: model }),
    }),
    {
      name: 'ai-sidebar-settings',
      storage: createJSONStorage(() => chromeStorage),
    }
  )
)

