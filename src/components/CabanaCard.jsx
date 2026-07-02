import React from 'react';

const CabanaCard = ({ cabana }) => {
  return (
    <div style={{ 
      border: '1px solid #d4af37', 
      padding: '20px', 
      borderRadius: '12px', 
      background: '#1a1a1a' 
    }}>
      <img 
        src={cabana.imagen} 
        alt={cabana.nombre} 
        style={{ width: '100%', borderRadius: '8px', marginBottom: '15px' }} 
      />
      <h2 style={{ fontSize: '20px', margin: '0 0 10px 0', color: '#fff' }}>{cabana.nombre}</h2>
      <p style={{ color: '#ccc' }}>{cabana.descripcion}</p>
      <p style={{ color: '#d4af37', fontWeight: 'bold' }}>${cabana.precio.toLocaleString()} COP</p>
      <button style={{ 
        background: '#d4af37', 
        border: 'none', 
        padding: '10px 20px', 
        cursor: 'pointer',
        color: '#000',
        fontWeight: 'bold',
        borderRadius: '5px'
      }}>
        Reservar
      </button>
    </div>
  );
};

export default CabanaCard;