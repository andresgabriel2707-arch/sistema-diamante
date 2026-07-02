import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import Footer from './Footer';

const Layout = () => {
  return (
    // Este div es el que debe tener el fondo negro para toda la página
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#0a0a0a', 
      color: '#f0f0f0',
      paddingBottom: '20px'
    }}>
      <nav style={{ 
        padding: '20px', 
        borderBottom: '2px solid #d4af37', 
        display: 'flex', 
        gap: '20px' 
      }}>
        <Link to="/" style={{ color: '#d4af37', textDecoration: 'none', fontWeight: 'bold' }}>Inicio</Link>
        <Link to="/admin" style={{ color: '#d4af37', textDecoration: 'none', fontWeight: 'bold' }}>Admin</Link>
      </nav>
      
      <main>
        <Outlet /> 
      </main>
      <Footer />
    </div>
  );
};

export default Layout;