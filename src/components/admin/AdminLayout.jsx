import React from 'react';
import { Outlet, Link } from 'react-router-dom';

const AdminLayout = () => {
  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#f0f0f0', padding: '20px' }}>
      <header style={{ borderBottom: '2px solid #d4af37', paddingBottom: '10px', marginBottom: '20px' }}>
        <nav style={{ display: 'flex', gap: '12px' }}>
          <Link to="/admin" style={{ color: '#d4af37', textDecoration: 'none', fontWeight: 'bold' }}>Panel</Link>
          <Link to="/admin/reservas" style={{ color: '#d4af37', textDecoration: 'none' }}>Reservas</Link>
          <Link to="/admin/calendario" style={{ color: '#d4af37', textDecoration: 'none' }}>Calendario</Link>
          <Link to="/admin/cabanas" style={{ color: '#d4af37', textDecoration: 'none' }}>Cabañas</Link>
          <Link to="/admin/pagos" style={{ color: '#d4af37', textDecoration: 'none' }}>Pagos</Link>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
