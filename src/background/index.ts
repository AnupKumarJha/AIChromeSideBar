// Background service worker for AI Sidebar extension

chrome.runtime.onInstalled.addListener(() => {
  console.log('AI Sidebar extension installed')
})

// Listen for messages from content script
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'GET_STORAGE') {
    chrome.storage.local.get(message.keys).then(sendResponse)
    return true // Keep channel open for async response
  }
  
  if (message.type === 'SET_STORAGE') {
    chrome.storage.local.set(message.data).then(() => sendResponse({ success: true }))
    return true
  }
  
  return false
})

// Toggle sidebar on extension icon click
chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'TOGGLE_SIDEBAR' })
  }
})

export {}

