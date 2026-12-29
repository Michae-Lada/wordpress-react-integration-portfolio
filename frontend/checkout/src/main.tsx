import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const MOUNT_ID = 'my-checkout-app';

function mountCheckout() {
  const container = document.getElementById(MOUNT_ID);

  // ❌ If container not found, DO NOTHING
  if (!container) return;

  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountCheckout);
} else {
  mountCheckout();
}
