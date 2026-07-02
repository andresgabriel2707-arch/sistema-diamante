import React from 'react';

const Footer = () => {
  return (
    <footer style={{ 
      marginTop: '50px',
      padding: '30px', 
      borderTop: '2px solid #d4af37', 
      textAlign: 'center',
      background: '#1a1a1a',
      color: '#fff'
    }}>
      <p style={{ margin: '0 0 10px 0' }}>© 2026 Sistema de Gestión de Cabañas</p>
      <p style={{ fontSize: '14px', color: '#ccc' }}>
        Soluciones digitales para el turismo en Macanal.
      </p>
    </footer>
  );
};

export default Footer;