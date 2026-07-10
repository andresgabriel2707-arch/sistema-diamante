import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import Home from './pages/Home';
import CabanaDetail from './pages/CabanaDetail';

function App() {
  // Verificamos si hay token para saber si el usuario está logueado
  const [isLogged, setIsLogged] = useState(!!sessionStorage.getItem('token'));

  useEffect(() => {
    // Escucha cambios en el almacenamiento de sesión
    const handleStorageChange = () => setIsLogged(!!sessionStorage.getItem('token'));
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <Router>
      {/* Barra de navegación superior */}
      <nav style={{ 
        display: 'flex', 
        justifyContent: 'space-between', // Separa el Inicio a la izquierda y el Admin a la derecha
        padding: '15px 30px', 
        backgroundColor: '#1a1a1a',
        borderBottom: '2px solid #d4af37' 
      }}>
        <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontSize: '1.2rem' }}>Inicio</Link>
        
        {/* Aquí aparecerá el botón de Panel de Admin solo si estás logueado */}
        {isLogged && (
          <Link 
            to="/admin" 
            style={{ 
              color: '#d4af37', 
              textDecoration: 'none', 
              fontWeight: 'bold',
              border: '1px solid #d4af37',
              padding: '5px 15px',
              borderRadius: '5px'
            }}
          >
            Panel de Admin
          </Link>
        )}
        
        {/* Opcional: Si no estás logueado, podrías mostrar un botón de Login */}
        {!isLogged && (
          <Link to="/login" style={{ color: '#aaa', textDecoration: 'none' }}>Login</Link>
        )}
      </nav>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cabanas/:id" element={<CabanaDetail />} />
        <Route path="/login" element={<Login />} />
        <Route 
          path="/admin" 
          element={isLogged ? <AdminDashboard /> : <Navigate to="/login" />} 
        />
      </Routes>
    </Router>
  );
}

export default App;