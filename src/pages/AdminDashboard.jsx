import React from 'react';
import GestionReservas from '../components/admin/GestionReservas';
import CalendarioReservas from '../components/admin/CalendarioReservas';

const AdminDashboard = () => {

  const cerrarSesion = () => {
    sessionStorage.removeItem('token'); // Eliminamos el token de sesión
    window.location.href = '/login';    // Redirigimos al login
  };

  return (
    <div style={{ padding: '20px', color: '#f0f0f0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ color: '#d4af37' }}>Panel de Administración</h1>
        <button 
          onClick={cerrarSesion} 
          style={{ 
            padding: '10px 20px', 
            backgroundColor: '#8b0000', 
            color: 'white', 
            border: 'none', 
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          Cerrar Sesión
        </button>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '40px', marginTop: '20px' }}>
        <GestionReservas />
        <CalendarioReservas />
        
        {/* <GestionCabañas /> */}
        {/* <GestionPagos /> */}
      </div>
    </div>
  );
};

export default AdminDashboard;