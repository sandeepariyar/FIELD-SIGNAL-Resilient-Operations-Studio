import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import 'maplibre-gl/dist/maplibre-gl.css';
import './design-system/tokens.css';
import './design-system/primitives.css';
import './styles.css';

// The managed preview host can normalize a directory URL to its path without
// the trailing slash. Keep the readable route working on fallback-capable hosts.
if (window.location.pathname.replace(/\/$/, '') === '/design-system') {
  window.location.replace('/design-system/index.html');
} else {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode><App /></React.StrictMode>,
  );
}
