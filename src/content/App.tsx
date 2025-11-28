import { useEffect, useState, useCallback } from 'react'
import { Sidebar } from '@/components/Sidebar'
import { FloatingButton } from '@/components/FloatingButton'
import { useSelectionStore } from '@/store/selectionStore'
import { useSidebarStore } from '@/store/sidebarStore'

export default function App() {
  const { setSelectedText, setSelectionPosition, clearSelection } = useSelectionStore()
  const { isOpen, toggle, open } = useSidebarStore()
  const [fabPosition, setFabPosition] = useState<{ x: number; y: number } | null>(null)

  const handleSelection = useCallback(() => {
    const selection = window.getSelection()
    const text = selection?.toString().trim()

    if (text && text.length > 0) {
      const range = selection?.getRangeAt(0)
      const rect = range?.getBoundingClientRect()

      if (rect) {
        setSelectedText(text)
        setSelectionPosition({
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
        })
        
        // Position FAB near the selection
        setFabPosition({
          x: rect.right + 10,
          y: rect.top + rect.height / 2,
        })
      }
    } else {
      // Don't clear if sidebar is open (user might be interacting with it)
      if (!isOpen) {
        setFabPosition(null)
        clearSelection()
      }
    }
  }, [setSelectedText, setSelectionPosition, clearSelection, isOpen])

  useEffect(() => {
    // Debounced selection handler
    let timeoutId: ReturnType<typeof setTimeout>
    
    const debouncedHandler = () => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(handleSelection, 150)
    }

    document.addEventListener('mouseup', debouncedHandler)
    document.addEventListener('keyup', debouncedHandler)

    return () => {
      document.removeEventListener('mouseup', debouncedHandler)
      document.removeEventListener('keyup', debouncedHandler)
      clearTimeout(timeoutId)
    }
  }, [handleSelection])

  // Listen for toggle from background script
  useEffect(() => {
    const handleToggle = () => toggle()
    window.addEventListener('ai-sidebar-toggle', handleToggle)
    return () => window.removeEventListener('ai-sidebar-toggle', handleToggle)
  }, [toggle])

  const handleFabClick = () => {
    setFabPosition(null)
    open()
  }

  return (
    <>
      {fabPosition && !isOpen && (
        <FloatingButton 
          position={fabPosition} 
          onClick={handleFabClick} 
        />
      )}
      <Sidebar />
    </>
  )
}

