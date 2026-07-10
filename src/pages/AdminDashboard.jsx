import React, { useState, useEffect } from 'react';
import GestionReservas from '../components/admin/GestionReservas';
import CalendarioReservas from '../components/admin/CalendarioReservas';
import GestionPagos from '../components/admin/GestionPagos';

const AdminDashboard = () => {
  const [reservas, setReservas] = useState([]);

  const cerrarSesion = () => {
    sessionStorage.removeItem('token'); // Eliminamos el token de sesión
    window.location.href = '/login';    // Redirigimos al login
  };

  const fetchReservas = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/reservas');
      const data = await res.json();
      setReservas(data);
    } catch (err) {
      console.error('Error al cargar reservas en panel admin:', err);
    }
  };

  useEffect(() => {
    fetchReservas();
  }, []);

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
        <GestionReservas reservas={reservas} onReservasUpdated={fetchReservas} />
        <CalendarioReservas reservas={reservas} />
        <GestionPagos reservas={reservas} />
        
        {/* <GestionCabañas /> */}
      </div>
    </div>
  );
};

export default AdminDashboard;