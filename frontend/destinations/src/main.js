import { jsx as _jsx } from "react/jsx-runtime";
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
function mountDestinations() {
    let container = document.getElementById('my-destinations-app');
    // If the shortcode div is missing, create it at the end of <body>
    if (!container) {
        console.warn('my-destinations: #my-destinations-app not found in DOM, creating it at the end of <body>.');
        container = document.createElement('div');
        container.id = 'my-destinations-app';
        document.body.appendChild(container);
    }
    const root = createRoot(container);
    root.render(_jsx(StrictMode, { children: _jsx(App, {}) }));
}
mountDestinations();
