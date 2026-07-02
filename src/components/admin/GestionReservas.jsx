import React, { useState, useEffect } from 'react';

const GestionReservas = () => {
  const [reservas, setReservas] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/reservas')
      .then(res => res.json())
      .then(data => setReservas(data))
      .catch(err => console.error("Error al cargar reservas:", err));
  }, []);

  return (
    <div style={{ padding: '20px', border: '1px solid #d4af37', borderRadius: '8px' }}>
      <h2 style={{ color: '#d4af37' }}>Gestión de Reservas</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #d4af37' }}>
            <th style={{ textAlign: 'left' }}>Nombre</th>
            <th style={{ textAlign: 'left' }}>Celular</th>
            <th style={{ textAlign: 'left' }}>Fecha Llegada</th>
          </tr>
        </thead>
        <tbody>
          {reservas.map(r => (
            <tr key={r.id} style={{ borderBottom: '1px solid #333' }}>
              <td>{r.nombres}</td>
              <td>{r.celular}</td>
              <td>{new Date(r.fecha_llegada).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default GestionReservas;