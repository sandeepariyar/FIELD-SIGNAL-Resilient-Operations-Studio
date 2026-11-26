import React from 'react';
import ReactDOM from 'react-dom/client';
import '../design-system/tokens.css';
import './info.css';
import InfoPage from './InfoPage';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><InfoPage /></React.StrictMode>,
);
