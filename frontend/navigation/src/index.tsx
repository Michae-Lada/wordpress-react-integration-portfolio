import * as React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

const MOUNT_ID = 'my-new-options-app'

function mount() {
  let el = document.getElementById(MOUNT_ID)

  if (!el) {
    console.warn(`my-new-options: #${MOUNT_ID} not found, creating it in <body>.`)
    el = document.createElement('div')
    el.id = MOUNT_ID
    document.body.appendChild(el)
  }

  ReactDOM.createRoot(el).render(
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
