import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const MOUNT_ID = 'my-cart-app';

let container = document.getElementById(MOUNT_ID);

if (!container) {
  console.warn(`my-cart: #${MOUNT_ID} not found in DOM, creating it at the end of <body>.`);
  container = document.createElement('div');
  container.id = MOUNT_ID;
  document.body.appendChild(container);
}

if (container) {
  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}
