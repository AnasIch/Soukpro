import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/tokens.css';
import './styles/shadcn-theme.css';
import './index.css';
import './styles/motion.css';
import App from './App';

// Scroll-reveal hidden states apply only once JavaScript runs (styles/motion.css).
document.documentElement.classList.add('js');

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
