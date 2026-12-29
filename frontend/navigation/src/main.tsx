import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

const MOUNT_ID = 'my-new-options-app'
const GLOBAL_KEY = '__myNewOptionsRoot__'

function mount() {
  const el = document.getElementById(MOUNT_ID)

  // 1) If shortcode div isn't present yet, don't crash
  if (!el) {
    console.warn(`my-new-options: #${MOUNT_ID} not found (shortcode div missing).`)
    return
  }

  // 2) If this script is loaded twice, prevent double createRoot on same element
  const w = window as unknown as Record<string, unknown>

  // Store root on window so a second execution won't re-create it
  const existing = w[GLOBAL_KEY] as ReactDOM.Root | undefined
  if (existing) {
    // Already mounted somewhere — avoid React #299
    return
  }

  const root = ReactDOM.createRoot(el)
  w[GLOBAL_KEY] = root

  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount)
} else {
  mount()
}
