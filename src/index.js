import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './styles/Theme.css'; // Asegúrate de tener esta línea para tus colores
import App from './App';
import API_URL from './config/api';

const nativeFetch = window.fetch.bind(window);
window.fetch = (input, init) => {
  if (typeof input === 'string' && input.startsWith('http://localhost:5000')) {
    return nativeFetch(`${API_URL}${input.slice('http://localhost:5000'.length)}`, init);
  }
  return nativeFetch(input, init);
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
