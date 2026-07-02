import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './styles/Theme.css'; // Asegúrate de tener esta línea para tus colores
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);