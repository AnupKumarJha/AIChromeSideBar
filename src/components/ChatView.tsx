import { useState, useRef, useEffect, type CSSProperties } from 'react'
import { Send, Wand2, FileText, Languages, Eraser, Copy, Check, Replace } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useChatStore } from '@/store/chatStore'
import { useSelectionStore } from '@/store/selectionStore'
import { useSettingsStore } from '@/store/settingsStore'
import { generateAIResponse } from '@/services/ai'
import { replaceSelectedText } from '@/utils/textReplacement'

const QUICK_ACTIONS = [
  { id: 'improve', label: 'Improve', icon: Wand2, prompt: 'Improve this text to make it clearer, more professional, and well-structured:' },
  { id: 'summarize', label: 'Summarize', icon: FileText, prompt: 'Provide a concise summary of this text:' },
  { id: 'translate', label: 'Translate', icon: Languages, prompt: 'Translate this text to English (if not already in English, translate to the detected language):' },
  { id: 'fix', label: 'Fix Grammar', icon: Eraser, prompt: 'Fix all grammar and spelling errors in this text while preserving the original meaning:' },
]

const styles: Record<string, CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  selectedTextContainer: {
    borderBottom: '1px solid #414868',
    overflow: 'hidden',
  },
  selectedTextInner: {
    padding: '12px',
    backgroundColor: 'rgba(36, 40, 59, 0.5)',
  },
  selectedTextLabel: {
    fontSize: '12px',
    color: '#565f89',
    marginBottom: '8px',
    fontWeight: 500,
  },
  selectedTextContent: {
    fontSize: '14px',
    color: '#c0caf5',
    backgroundColor: '#1a1b26',
    padding: '8px',
    borderRadius: '8px',
    border: '1px solid #414868',
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitLineClamp: 3,
    WebkitBoxOrient: 'vertical' as const,
  },
  quickActionsContainer: {
    padding: '12px',
    borderBottom: '1px solid #414868',
    backgroundColor: 'rgba(36, 40, 59, 0.3)',
  },
  quickActionsInner: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  quickActionButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    borderRadius: '8px',
    fontSize: '14px',
    backgroundColor: 'rgba(65, 72, 104, 0.5)',
    color: '#c0caf5',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.2s, color 0.2s',
  },
  messagesContainer: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    textAlign: 'center',
    color: '#565f89',
  },
  message: {
    borderRadius: '12px',
    padding: '12px',
    marginBottom: '12px',
  },
  messageLabel: {
    fontSize: '12px',
    color: '#565f89',
    marginBottom: '4px',
    fontWeight: 500,
  },
  messageContent: {
    fontSize: '14px',
    color: '#c0caf5',
    whiteSpace: 'pre-wrap',
  },
  messageActions: {
    display: 'flex',
    gap: '8px',
    marginTop: '8px',
    paddingTop: '8px',
    borderTop: '1px solid rgba(65, 72, 104, 0.5)',
  },
  messageActionButton: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '12px',
    color: '#565f89',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    borderRadius: '4px',
    transition: 'color 0.2s',
  },
  clearButton: {
    fontSize: '12px',
    color: '#565f89',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '0 16px 8px',
    transition: 'color 0.2s',
  },
  inputContainer: {
    padding: '16px',
    borderTop: '1px solid #414868',
    backgroundColor: '#24283b',
  },
  inputInner: {
    display: 'flex',
    gap: '8px',
  },
  textarea: {
    flex: 1,
    resize: 'none',
    borderRadius: '12px',
    padding: '12px 16px',
    backgroundColor: '#1a1b26',
    border: '1px solid #414868',
    fontSize: '14px',
    color: '#c0caf5',
    outline: 'none',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s',
  },
  sendButton: {
    padding: '12px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #7aa2f7 0%, #bb9af7 100%)',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'opacity 0.2s, transform 0.2s',
  },
  loadingDots: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
  },
  loadingDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#7aa2f7',
    borderRadius: '50%',
    animation: 'pulse 1.5s ease-in-out infinite',
  },
}

export function ChatView() {
  const [input, setInput] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { messages, isLoading, addMessage, setLoading, clearMessages } = useChatStore()
  const { selectedText } = useSelectionStore()
  const settings = useSettingsStore()

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (customPrompt?: string) => {
    const prompt = customPrompt || input.trim()
    if (!prompt) return

    // For first message with selected text, include the text
    // For follow-up messages, just send the prompt
    const isFirstMessage = messages.length === 0
    const fullPrompt = (isFirstMessage && selectedText)
      ? `${prompt}\n\n---\n\n${selectedText}`
      : prompt

    // Display message (show selected text context only on first message)
    const displayMessage = (isFirstMessage && selectedText)
      ? `${prompt}\n\n> ${selectedText.substring(0, 100)}${selectedText.length > 100 ? '...' : ''}`
      : prompt

    addMessage({ role: 'user', content: displayMessage })
    setInput('')
    setLoading(true)

    try {
      addMessage({ role: 'assistant', content: '' })
      
      // Build conversation context for follow-up questions
      const currentMessages = useChatStore.getState().messages
      const conversationContext = currentMessages
        .slice(0, -1) // Exclude the empty assistant message we just added
        .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
        .join('\n\n')
      
      const promptWithContext = conversationContext 
        ? `Previous conversation:\n${conversationContext}\n\nUser: ${fullPrompt}`
        : fullPrompt
      
      await generateAIResponse(
        promptWithContext,
        settings,
        (chunk) => {
          useChatStore.getState().updateLastMessage(
            useChatStore.getState().messages[useChatStore.getState().messages.length - 1].content + chunk
          )
        }
      )
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred'
      useChatStore.getState().updateLastMessage(`Error: ${errorMessage}`)
    } finally {
      setLoading(false)
    }
  }

  const handleQuickAction = (prompt: string) => {
    if (!selectedText) return
    handleSend(prompt)
  }

  const handleCopy = async (content: string, id: string) => {
    await navigator.clipboard.writeText(content)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleReplace = (content: string) => {
    replaceSelectedText(content)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Stop propagation to prevent page from capturing keystrokes
    e.stopPropagation()
    
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // Prevent all keyboard events from bubbling to the page
  const stopPropagation = (e: React.SyntheticEvent) => {
    e.stopPropagation()
  }

  return (
    <div style={styles.container}>
      {/* Selected Text Preview */}
      <AnimatePresence>
        {selectedText && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={styles.selectedTextContainer}
          >
            <div style={styles.selectedTextInner}>
              <div style={styles.selectedTextLabel}>Selected Text</div>
              <div style={styles.selectedTextContent}>
                {selectedText}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Actions */}
      {selectedText && (
        <div style={styles.quickActionsContainer}>
          <div style={styles.quickActionsInner}>
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action.id}
                onClick={() => handleQuickAction(action.prompt)}
                disabled={isLoading}
                style={{
                  ...styles.quickActionButton,
                  opacity: isLoading ? 0.5 : 1,
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                }}
                onMouseEnter={(e) => {
                  if (!isLoading) {
                    e.currentTarget.style.backgroundColor = 'rgba(122, 162, 247, 0.2)'
                    e.currentTarget.style.color = '#7aa2f7'
                  }
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(65, 72, 104, 0.5)'
                  e.currentTarget.style.color = '#c0caf5'
                }}
              >
                <action.icon style={{ width: '16px', height: '16px' }} />
                {action.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div style={styles.messagesContainer}>
        {messages.length === 0 ? (
          <div style={styles.emptyState}>
            <Wand2 style={{ width: '48px', height: '48px', marginBottom: '16px', opacity: 0.5 }} />
            <p style={{ fontSize: '14px' }}>Select text on the page and use AI to improve it</p>
            <p style={{ fontSize: '12px', marginTop: '8px' }}>Or type a message below</p>
          </div>
        ) : (
          messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                ...styles.message,
                backgroundColor: message.role === 'user' ? 'rgba(122, 162, 247, 0.2)' : '#24283b',
                marginLeft: message.role === 'user' ? '32px' : '0',
                marginRight: message.role === 'user' ? '0' : '32px',
              }}
            >
              <div style={styles.messageLabel}>
                {message.role === 'user' ? 'You' : 'AI Assistant'}
              </div>
              <div style={styles.messageContent}>
                {message.content || (
                  <span style={styles.loadingDots}>
                    <span style={{ ...styles.loadingDot, animationDelay: '0ms' }} />
                    <span style={{ ...styles.loadingDot, animationDelay: '150ms' }} />
                    <span style={{ ...styles.loadingDot, animationDelay: '300ms' }} />
                  </span>
                )}
              </div>
              {message.role === 'assistant' && message.content && (
                <div style={styles.messageActions}>
                  <button
                    onClick={() => handleCopy(message.content, message.id)}
                    style={styles.messageActionButton}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#7aa2f7'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#565f89'}
                  >
                    {copiedId === message.id ? (
                      <Check style={{ width: '14px', height: '14px' }} />
                    ) : (
                      <Copy style={{ width: '14px', height: '14px' }} />
                    )}
                    {copiedId === message.id ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    onClick={() => handleReplace(message.content)}
                    style={styles.messageActionButton}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#9ece6a'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#565f89'}
                  >
                    <Replace style={{ width: '14px', height: '14px' }} />
                    Replace
                  </button>
                </div>
              )}
            </motion.div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Clear Button */}
      {messages.length > 0 && (
        <button
          onClick={clearMessages}
          style={styles.clearButton}
          onMouseEnter={(e) => e.currentTarget.style.color = '#f7768e'}
          onMouseLeave={(e) => e.currentTarget.style.color = '#565f89'}
        >
          Clear conversation
        </button>
      )}

      {/* Input */}
      <div style={styles.inputContainer}>
        <div style={styles.inputInner}>
          <textarea
            value={input}
            onChange={(e) => {
              e.stopPropagation()
              setInput(e.target.value)
            }}
            onKeyDown={handleKeyDown}
            onKeyUp={stopPropagation}
            onKeyPress={stopPropagation}
            onInput={stopPropagation}
            placeholder={selectedText ? 'Ask about the selected text...' : 'Type a message...'}
            rows={1}
            style={styles.textarea}
            onFocus={(e) => {
              e.stopPropagation()
              e.currentTarget.style.borderColor = '#7aa2f7'
            }}
            onBlur={(e) => {
              e.stopPropagation()
              e.currentTarget.style.borderColor = '#414868'
            }}
          />
          <button
            onClick={() => handleSend()}
            disabled={isLoading || !input.trim()}
            style={{
              ...styles.sendButton,
              opacity: isLoading || !input.trim() ? 0.5 : 1,
              cursor: isLoading || !input.trim() ? 'not-allowed' : 'pointer',
            }}
          >
            <Send style={{ width: '20px', height: '20px' }} />
          </button>
        </div>
      </div>

      {/* Keyframe animation styles */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }
      `}</style>
    </div>
  )
}
