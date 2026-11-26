import React from 'react';
import ReactDOM from 'react-dom/client';
import Explorer from './Explorer';
import './tokens.css';
import './primitives.css';
import './explorer.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><Explorer /></React.StrictMode>,
);
