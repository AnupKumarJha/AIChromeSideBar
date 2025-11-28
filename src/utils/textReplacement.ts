/**
 * Replaces the currently selected text on the page with new content.
 * Handles various editable elements: input, textarea, and contenteditable.
 */
export function replaceSelectedText(newText: string): boolean {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) {
    console.warn('No selection found')
    return false
  }

  const activeElement = document.activeElement

  // Handle input and textarea elements
  if (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement) {
    return replaceInInputElement(activeElement, newText)
  }

  // Handle contenteditable elements
  const range = selection.getRangeAt(0)
  const container = range.commonAncestorContainer

  // Check if we're in a contenteditable context
  const editableAncestor = findEditableAncestor(container)
  if (editableAncestor) {
    return replaceInContentEditable(selection, range, newText)
  }

  // Fallback: Try to replace in the selection anyway (might not persist)
  return replaceInContentEditable(selection, range, newText)
}

/**
 * Replaces selected text in input/textarea elements
 */
function replaceInInputElement(
  element: HTMLInputElement | HTMLTextAreaElement,
  newText: string
): boolean {
  const start = element.selectionStart ?? 0
  const end = element.selectionEnd ?? 0

  if (start === end) {
    console.warn('No text selected in input element')
    return false
  }

  const currentValue = element.value
  const newValue = currentValue.substring(0, start) + newText + currentValue.substring(end)

  // Update the value
  element.value = newValue

  // Trigger input event for React/Vue/etc. to pick up the change
  element.dispatchEvent(new Event('input', { bubbles: true }))
  element.dispatchEvent(new Event('change', { bubbles: true }))

  // Set cursor position after the inserted text
  const newCursorPos = start + newText.length
  element.setSelectionRange(newCursorPos, newCursorPos)
  element.focus()

  return true
}

/**
 * Replaces selected text in contenteditable elements or regular DOM
 */
function replaceInContentEditable(
  selection: Selection,
  range: Range,
  newText: string
): boolean {
  try {
    // Delete the current selection
    range.deleteContents()

    // Create a text node with the new content
    const textNode = document.createTextNode(newText)
    range.insertNode(textNode)

    // Move cursor to end of inserted text
    range.setStartAfter(textNode)
    range.setEndAfter(textNode)
    selection.removeAllRanges()
    selection.addRange(range)

    // Trigger input event for frameworks
    const editableElement = findEditableAncestor(textNode)
    if (editableElement) {
      editableElement.dispatchEvent(new Event('input', { bubbles: true }))
    }

    return true
  } catch (error) {
    console.error('Failed to replace text:', error)
    return false
  }
}

/**
 * Finds the nearest contenteditable ancestor
 */
function findEditableAncestor(node: Node): HTMLElement | null {
  let current: Node | null = node

  while (current && current !== document.body) {
    if (current instanceof HTMLElement) {
      if (current.isContentEditable) {
        return current
      }
    }
    current = current.parentNode
  }

  return null
}

/**
 * Gets the currently selected text from the page
 */
export function getSelectedText(): string {
  const selection = window.getSelection()
  return selection?.toString().trim() || ''
}

/**
 * Checks if text replacement is possible in the current context
 */
export function canReplaceText(): boolean {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) return false

  const selectedText = selection.toString().trim()
  if (!selectedText) return false

  const activeElement = document.activeElement

  // Check if in input/textarea
  if (activeElement instanceof HTMLInputElement || activeElement instanceof HTMLTextAreaElement) {
    const start = activeElement.selectionStart ?? 0
    const end = activeElement.selectionEnd ?? 0
    return start !== end
  }

  // Check if in contenteditable
  const range = selection.getRangeAt(0)
  const editableAncestor = findEditableAncestor(range.commonAncestorContainer)
  
  return editableAncestor !== null
}

