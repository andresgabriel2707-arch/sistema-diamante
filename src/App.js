import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import GestionCabanas from './components/admin/GestionCabanas';

// Importación de Páginas y Componentes
import Home from './pages/Home';
import CabanaDetail from './pages/CabanaDetail';
import LoginCliente from './pages/LoginCliente';
import MisReservas from './pages/MisReservas';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import CalendarioReservas from './components/admin/CalendarioReservas';
import AdminLayout from './components/admin/AdminLayout';
import GestionReservas from './components/admin/GestionReservas';
import GestionPagos from './components/admin/GestionPagos';

function App() {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(null);

  const cargarSesion = () => {
    const storedToken = localStorage.getItem('token') || sessionStorage.getItem('token');
    const storedUser = localStorage.getItem('usuario') || sessionStorage.getItem('usuario');

    setToken(storedToken);
    if (storedUser) {
      try {
        setUsuario(JSON.parse(storedUser));
      } catch (e) {
        setUsuario(null);
      }
    } else {
      setUsuario(null);
    }
  };

  useEffect(() => {
    cargarSesion();
    window.addEventListener('storage', cargarSesion);
    window.addEventListener('auth-change', cargarSesion);

    return () => {
      window.removeEventListener('storage', cargarSesion);
      window.removeEventListener('auth-change', cargarSesion);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('usuario');
    setToken(null);
    setUsuario(null);
    window.dispatchEvent(new Event('auth-change'));
    window.location.href = '/';
  };

  const rolUsuario = String(usuario?.rol || '').toLowerCase();
  const esAdmin = rolUsuario === 'admin';
  const esCliente = rolUsuario === 'cliente';
  const sesionSinRol = Boolean(token) && !esAdmin && !esCliente;

  return (
    <Router>
      {/* Barra de Navegación Superior */}
      <nav
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '15px 30px',
          backgroundColor: '#1a1a1a',
          borderBottom: '2px solid #d4af37',
        }}
      >
        <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontSize: '1.2rem', fontWeight: 'bold' }}>
          💎 Diamante Macanal
        </Link>

        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          <Link to="/" style={{ color: '#ccc', textDecoration: 'none', fontSize: '0.95rem' }}>
            Inicio
          </Link>
          {!esAdmin && (
            <Link
              to="/login"
              style={{ color: '#d4af37', textDecoration: 'none', fontSize: '0.9rem' }}
              title="Acceso exclusivo para personal del hotel"
            >
              🔒 Administrador
            </Link>
          )}

          {/* VISTA 1: CLIENTE LOGUEADO */}
          {token && esCliente && (
            <>
              <span style={{ color: '#fff', fontSize: '0.9rem' }}>
                👋 Hola, <strong style={{ color: '#d4af37' }}>{usuario.nombres}</strong>
              </span>
              <Link
                to="/mis-reservas"
                style={{
                  color: '#d4af37',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                }}
              >
                Mis Reservas
              </Link>
              <button
                onClick={handleLogout}
                style={{
                  backgroundColor: 'transparent',
                  border: '1px solid #ef4444',
                  color: '#ef4444',
                  padding: '5px 12px',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                Cerrar Sesión
              </button>
            </>
          )}

          {/* VISTA 2: ADMINISTRADOR LOGUEADO */}
          {token && esAdmin && !esCliente && (
            <>
              <Link
                to="/calendario"
                style={{
                  color: '#d4af37',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  border: '1px solid #d4af37',
                  padding: '5px 10px',
                  borderRadius: '5px'
                }}
              >
                📅 Ver Calendario
              </Link>
              <Link
                to="/admin/cabanas"
                style={{
                  color: '#d4af37',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  border: '1px solid #d4af37',
                  padding: '5px 10px',
                  borderRadius: '5px'
                }}
              >
                🏠 Gestionar Cabañas
              </Link>
              <Link
                to="/admin"
                style={{
                  color: '#d4af37',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  border: '1px solid #d4af37',
                  padding: '5px 15px',
                  borderRadius: '5px',
                }}
              >
                ⚙️ Panel de Admin
              </Link>
              <button
                onClick={handleLogout}
                style={{
                  backgroundColor: '#ef4444',
                  border: 'none',
                  color: '#fff',
                  padding: '5px 12px',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                Cerrar Sesión
              </button>
            </>
          )}

          {/* VISTA 3: SIN SESIÓN INICIADA */}
          {(!token || sesionSinRol) && (
            <>
              <Link
                to="/login-cliente"
                style={{
                  color: '#d4af37',
                  textDecoration: 'none',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                }}
              >
                Iniciar Sesión / Registrarse
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Definición de Rutas */}
      <Routes>
        {/* Rutas Públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/cabanas/:id" element={<CabanaDetail />} />

        {/* Ruta del Calendario protegida exclusivamente para Administradores */}
        <Route
          path="/calendario"
          element={token && esAdmin ? <CalendarioReservas /> : <Navigate to="/login" />}
        />

        {/* Rutas de Huéspedes / Clientes */}
        <Route path="/login-cliente" element={<LoginCliente />} />
        <Route
          path="/mis-reservas"
          element={token && esCliente ? <MisReservas /> : <Navigate to="/login-cliente" />}
        />

        {/* Rutas de Administración */}
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={token && esAdmin ? <AdminLayout /> : <Navigate to="/login" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="reservas" element={<GestionReservas reservas={[]} />} />
          <Route path="calendario" element={<CalendarioReservas />} />
          <Route path="cabanas" element={<GestionCabanas />} />
          <Route path="pagos" element={<GestionPagos reservas={[]} />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
