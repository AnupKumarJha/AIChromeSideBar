import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

interface FloatingButtonProps {
  position: { x: number; y: number }
  onClick: () => void
}

export function FloatingButton({ position, onClick }: FloatingButtonProps) {
  // Ensure button stays within viewport
  const adjustedX = Math.min(position.x, window.innerWidth - 60)
  const adjustedY = Math.max(20, Math.min(position.y - 20, window.innerHeight - 60))

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      onClick={onClick}
      style={{
        position: 'fixed',
        left: adjustedX,
        top: adjustedY,
        pointerEvents: 'auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #7aa2f7 0%, #bb9af7 100%)',
        boxShadow: '0 4px 14px rgba(122, 162, 247, 0.4)',
        cursor: 'pointer',
        border: 'none',
        outline: 'none',
        zIndex: 2147483647,
        transition: 'transform 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.1)'
        e.currentTarget.style.boxShadow = '0 6px 20px rgba(122, 162, 247, 0.5)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)'
        e.currentTarget.style.boxShadow = '0 4px 14px rgba(122, 162, 247, 0.4)'
      }}
      title="Open AI Sidebar"
    >
      <Sparkles style={{ width: '20px', height: '20px', color: 'white' }} />
    </motion.button>
  )
}
