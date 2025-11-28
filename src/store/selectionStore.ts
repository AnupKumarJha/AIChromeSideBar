import { create } from 'zustand'

export interface SelectionPosition {
  top: number
  left: number
  width: number
  height: number
}

interface SelectionState {
  selectedText: string
  selectionPosition: SelectionPosition | null
  activeElement: Element | null
  setSelectedText: (text: string) => void
  setSelectionPosition: (position: SelectionPosition | null) => void
  setActiveElement: (element: Element | null) => void
  clearSelection: () => void
}

export const useSelectionStore = create<SelectionState>((set) => ({
  selectedText: '',
  selectionPosition: null,
  activeElement: null,
  setSelectedText: (text) => set({ selectedText: text }),
  setSelectionPosition: (position) => set({ selectionPosition: position }),
  setActiveElement: (element) => set({ activeElement: element }),
  clearSelection: () => set({ selectedText: '', selectionPosition: null }),
}))

