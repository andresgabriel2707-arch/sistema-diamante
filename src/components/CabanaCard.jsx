import React from 'react';
import { Link } from 'react-router-dom';

const CabanaCard = ({ cabana, onReserve }) => {
  return (
    <div style={{ 
      border: '1px solid #d4af37', 
      padding: '20px', 
      borderRadius: '12px', 
      background: '#1a1a1a' 
    }}>
      <div style={{ width: '100%', maxHeight: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: '8px', marginBottom: '15px', background: '#000' }}>
        <img 
          src={cabana.imagen} 
          alt={cabana.nombre} 
          style={{ width: '100%', height: 'auto', objectFit: 'contain', display: 'block' }} 
        />
      </div>
      <h2 style={{ fontSize: '20px', margin: '0 0 10px 0', color: '#fff' }}>{cabana.nombre}</h2>
      <p style={{ color: '#ccc' }}>{cabana.descripcion}</p>
      <p style={{ color: '#d4af37', fontWeight: 'bold' }}>${cabana.precio.toLocaleString()} COP</p>
      <div style={{ marginTop: '12px' }}>
        <Link to={`/cabanas/${cabana.id}`} style={{ textDecoration: 'none' }}>
          <button style={{ 
            background: 'transparent',
            border: '1px solid #d4af37',
            padding: '10px 18px',
            cursor: 'pointer',
            color: '#d4af37',
            fontWeight: '700',
            borderRadius: '5px'
          }}
          type="button"
          aria-label={`Ver detalles ${cabana.nombre}`}
          >
            Ver detalles
          </button>
        </Link>
      </div>
    </div>
  );
};

export default CabanaCard;