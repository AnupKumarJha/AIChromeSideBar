import { motion, AnimatePresence } from 'framer-motion'
import { X, Settings, MessageSquare } from 'lucide-react'
import { useSidebarStore } from '@/store/sidebarStore'
import { ChatView } from './ChatView'
import { SettingsView } from './SettingsView'

const styles = {
  container: {
    position: 'fixed' as const,
    top: 0,
    right: 0,
    height: '100%',
    width: '380px',
    backgroundColor: '#1a1b26',
    borderLeft: '1px solid #414868',
    display: 'flex',
    flexDirection: 'column' as const,
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: '#c0caf5',
    pointerEvents: 'auto' as const,
    zIndex: 2147483647,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: '1px solid #414868',
    backgroundColor: '#24283b',
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  logo: {
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    background: 'linear-gradient(135deg, #7aa2f7 0%, #bb9af7 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '12px',
  },
  title: {
    fontWeight: 600,
    color: '#c0caf5',
    fontSize: '14px',
  },
  buttonGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  iconButton: {
    padding: '8px',
    borderRadius: '8px',
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    transition: 'background-color 0.2s, color 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    overflow: 'hidden',
  },
}

export function Sidebar() {
  const { isOpen, close, currentView, setView } = useSidebarStore()

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          style={styles.container}
        >
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.logoContainer}>
              <div style={styles.logo}>AI</div>
              <span style={styles.title}>AI Sidebar</span>
            </div>
            <div style={styles.buttonGroup}>
              <button
                onClick={() => setView('chat')}
                style={{
                  ...styles.iconButton,
                  backgroundColor: currentView === 'chat' ? 'rgba(122, 162, 247, 0.2)' : 'transparent',
                  color: currentView === 'chat' ? '#7aa2f7' : '#565f89',
                }}
                title="Chat"
              >
                <MessageSquare style={{ width: '20px', height: '20px' }} />
              </button>
              <button
                onClick={() => setView('settings')}
                style={{
                  ...styles.iconButton,
                  backgroundColor: currentView === 'settings' ? 'rgba(122, 162, 247, 0.2)' : 'transparent',
                  color: currentView === 'settings' ? '#7aa2f7' : '#565f89',
                }}
                title="Settings"
              >
                <Settings style={{ width: '20px', height: '20px' }} />
              </button>
              <button
                onClick={close}
                style={{
                  ...styles.iconButton,
                  color: '#565f89',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#f7768e'
                  e.currentTarget.style.backgroundColor = 'rgba(247, 118, 142, 0.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#565f89'
                  e.currentTarget.style.backgroundColor = 'transparent'
                }}
                title="Close"
              >
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            </div>
          </div>

          {/* Content */}
          <div style={styles.content}>
            {currentView === 'chat' ? <ChatView /> : <SettingsView />}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
