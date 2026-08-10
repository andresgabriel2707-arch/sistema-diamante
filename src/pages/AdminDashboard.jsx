import React, { useState, useEffect, useCallback } from 'react';
import GestionReservas from '../components/admin/GestionReservas';
import CalendarioReservas from '../components/admin/CalendarioReservas';
import GestionPagos from '../components/admin/GestionPagos';
import API_URL from '../config/api';

const AdminDashboard = () => {
  const [reservas, setReservas] = useState([]);

  const cerrarSesion = () => {
    sessionStorage.removeItem('token');
    window.dispatchEvent(new Event('auth-change'));
    window.location.href = '/login';
  };

  const fetchReservas = useCallback(async () => {
    try {
      const token = sessionStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/reservas`, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      });

      if (!res.ok) {
        console.error('Respuesta con error del servidor:', res.status);
        setReservas([]);
        return;
      }

      const data = await res.json();
      setReservas(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error al cargar reservas en panel admin:', err);
      setReservas([]);
    }
  }, []);

  useEffect(() => {
    fetchReservas();
  }, [fetchReservas]);

  return (
    <div style={{ padding: '20px', color: '#f0f0f0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ color: '#d4af37' }}>PANEL DE ADMINISTRACIÓN</h1>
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
        {/* Únicamente dejamos tus 3 componentes base */}
        <GestionReservas reservas={reservas} onReservasUpdated={fetchReservas} />
        <CalendarioReservas reservas={reservas} />
        <GestionPagos reservas={reservas} />
      </div>
    </div>
  );
};

export default AdminDashboard;