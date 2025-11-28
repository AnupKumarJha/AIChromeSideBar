import type { Settings } from '@/store/settingsStore'

export type StreamCallback = (chunk: string) => void

export async function generateAIResponse(
  prompt: string,
  settings: Settings,
  onChunk: StreamCallback
): Promise<void> {
  switch (settings.provider) {
    case 'openai':
      return generateOpenAI(prompt, settings.openaiApiKey, settings.openaiModel, onChunk)
    case 'gemini':
      return generateGemini(prompt, settings.geminiApiKey, settings.geminiModel, onChunk)
    case 'ollama':
      return generateOllama(prompt, settings.ollamaEndpoint, settings.ollamaModel, onChunk)
    default:
      throw new Error('Unknown provider')
  }
}

async function generateOpenAI(
  prompt: string,
  apiKey: string,
  model: string,
  onChunk: StreamCallback
): Promise<void> {
  if (!apiKey) {
    throw new Error('OpenAI API key is required. Please add it in Settings.')
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: 'system',
          content: 'You are a helpful writing assistant. Provide clear, concise responses. When asked to improve or modify text, return only the improved text without explanations unless asked.',
        },
        { role: 'user', content: prompt },
      ],
      stream: true,
    }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.error?.message || `OpenAI API error: ${response.status}`)
  }

  const reader = response.body?.getReader()
  if (!reader) throw new Error('No response body')

  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value)
    const lines = chunk.split('\n').filter((line) => line.startsWith('data: '))

    for (const line of lines) {
      const data = line.slice(6)
      if (data === '[DONE]') continue

      try {
        const parsed = JSON.parse(data)
        const content = parsed.choices?.[0]?.delta?.content
        if (content) {
          onChunk(content)
        }
      } catch {
        // Skip malformed JSON
      }
    }
  }
}

async function generateGemini(
  prompt: string,
  apiKey: string,
  model: string,
  onChunk: StreamCallback
): Promise<void> {
  if (!apiKey) {
    throw new Error('Gemini API key is required. Please add it in Settings.')
  }

  // Use non-streaming endpoint for simplicity and reliability
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `You are a helpful writing assistant. Provide clear, concise responses. When asked to improve or modify text, return only the improved text without explanations unless asked.\n\nUser request: ${prompt}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
        },
      }),
    }
  )

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    const errorMsg = error.error?.message || `Gemini API error: ${response.status}`
    throw new Error(errorMsg)
  }

  const data = await response.json()
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text
  
  if (text) {
    // Simulate streaming by sending chunks
    const words = text.split(' ')
    for (let i = 0; i < words.length; i++) {
      onChunk(words[i] + (i < words.length - 1 ? ' ' : ''))
      // Small delay for visual effect
      await new Promise(resolve => setTimeout(resolve, 20))
    }
  } else {
    throw new Error('No response from Gemini')
  }
}

async function generateOllama(
  prompt: string,
  endpoint: string,
  model: string,
  onChunk: StreamCallback
): Promise<void> {
  const response = await fetch(`${endpoint}/api/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      prompt: `You are a helpful writing assistant. Provide clear, concise responses. When asked to improve or modify text, return only the improved text without explanations unless asked.\n\nUser request: ${prompt}`,
      stream: true,
    }),
  })

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status}. Make sure Ollama is running.`)
  }

  const reader = response.body?.getReader()
  if (!reader) throw new Error('No response body')

  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value)
    const lines = chunk.split('\n').filter(Boolean)

    for (const line of lines) {
      try {
        const parsed = JSON.parse(line)
        if (parsed.response) {
          onChunk(parsed.response)
        }
      } catch {
        // Skip malformed JSON
      }
    }
  }
}

