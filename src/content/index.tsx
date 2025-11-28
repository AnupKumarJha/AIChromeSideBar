import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import styles from './styles.css?inline'

const SHADOW_HOST_ID = 'ai-sidebar-extension-root'

console.log('[AI Sidebar] Content script loaded')

function injectShadowDOM() {
  console.log('[AI Sidebar] Injecting shadow DOM...')
  
  // Prevent double injection
  if (document.getElementById(SHADOW_HOST_ID)) {
    console.log('[AI Sidebar] Already injected, skipping')
    return
  }

  // Create shadow host
  const shadowHost = document.createElement('div')
  shadowHost.id = SHADOW_HOST_ID
  shadowHost.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
    z-index: 2147483647;
    pointer-events: none;
  `
  document.body.appendChild(shadowHost)

  // Attach shadow DOM
  const shadowRoot = shadowHost.attachShadow({ mode: 'open' })

  // Inject styles into shadow DOM
  const styleSheet = document.createElement('style')
  styleSheet.textContent = styles
  shadowRoot.appendChild(styleSheet)

  // Create React mount point
  const mountPoint = document.createElement('div')
  mountPoint.id = 'ai-sidebar-mount'
  mountPoint.style.cssText = `
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    pointer-events: none;
  `
  shadowRoot.appendChild(mountPoint)

  // Mount React app
  const root = ReactDOM.createRoot(mountPoint)
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
  
  console.log('[AI Sidebar] React app mounted successfully')
}

// Inject when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectShadowDOM)
} else {
  injectShadowDOM()
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'TOGGLE_SIDEBAR') {
    window.dispatchEvent(new CustomEvent('ai-sidebar-toggle'))
  }
})

