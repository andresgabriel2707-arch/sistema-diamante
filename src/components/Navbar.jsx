import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);

  // Leer sesión guardada en localStorage al cargar el componente
  useEffect(() => {
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado) {
      setUsuario(JSON.parse(usuarioGuardado));
    }
  }, []);

  // Función para cerrar sesión
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setUsuario(null);
    alert('Sesión cerrada correctamente');
    navigate('/');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.logo}>
        <Link to="/" style={styles.linkLogo}>Diamante Macanal</Link>
      </div>

      <div style={styles.menu}>
        <Link to="/" style={styles.link}>Inicio</Link>
        <Link to="/cabanas" style={styles.link}>Cabañas</Link>

        {usuario ? (
          // Vista cuando EL CLIENTE está logueado
          <div style={styles.userSection}>
            <span style={styles.greeting}>👋 Hola, <strong>{usuario.nombres}</strong></span>
            <Link to="/mis-reservas" style={styles.btnSecundario}>Mis Reservas</Link>
            <button onClick={handleLogout} style={styles.btnDanger}>Cerrar Sesión</button>
          </div>
        ) : (
          // Vista cuando NO HAY SESIÓN iniciada
          <div style={styles.userSection}>
            <Link to="/login-cliente" style={styles.btnPrimary}>Iniciar Sesión / Registro</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

// Estilos básicos en línea para previsualización rápida
const styles = {
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 30px', backgroundColor: '#1e293b', color: '#fff' },
  logo: { fontSize: '1.4rem', fontWeight: 'bold' },
  linkLogo: { color: '#6366f1', textDecoration: 'none' },
  menu: { display: 'flex', alignItems: 'center', gap: '20px' },
  link: { color: '#f8fafc', textDecoration: 'none' },
  userSection: { display: 'flex', alignItems: 'center', gap: '15px' },
  greeting: { color: '#e2e8f0' },
  btnPrimary: { padding: '8px 16px', backgroundColor: '#6366f1', color: '#fff', borderRadius: '6px', textDecoration: 'none' },
  btnSecundario: { padding: '8px 16px', backgroundColor: '#334155', color: '#fff', borderRadius: '6px', textDecoration: 'none' },
  btnDanger: { padding: '8px 16px', backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }
};