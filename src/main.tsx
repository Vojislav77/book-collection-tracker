import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

// Apply saved or query theme synchronously before first paint to prevent flash
const paramTheme = new URLSearchParams(window.location.search).get('theme');
const initialTheme =
  paramTheme === 'dark' || paramTheme === 'light'
    ? paramTheme
    : localStorage.getItem('bookCollectionTheme') === 'dark'
    ? 'dark'
    : 'light';
document.documentElement.setAttribute('data-theme', initialTheme);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
