import { create } from 'zustand'

export type ViewType = 'chat' | 'settings'

interface SidebarState {
  isOpen: boolean
  currentView: ViewType
  open: () => void
  close: () => void
  toggle: () => void
  setView: (view: ViewType) => void
}

export const useSidebarStore = create<SidebarState>((set) => ({
  isOpen: false,
  currentView: 'chat',
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
  setView: (view) => set({ currentView: view }),
}))

