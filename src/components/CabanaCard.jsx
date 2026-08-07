import React from 'react';
import { Link } from 'react-router-dom';

const CabanaCard = ({ cabana }) => {
  return (
    <div
      style={{
        border: '1px solid #d4af37',
        padding: '20px',
        borderRadius: '12px',
        background: '#1a1a1a',
        display: 'flex',
        flexDirection: 'column',
        justify: 'space-between',
      }}
    >
      <div>
        <div
          style={{
            width: '100%',
            maxHeight: '220px',
            display: 'flex',
            alignItems: 'center',
            justify: 'center',
            overflow: 'hidden',
            borderRadius: '8px',
            marginBottom: '15px',
            background: '#000',
          }}
        >
          <img
            src={cabana.imagen || cabana.imagen_url || (cabana.imagenes && cabana.imagenes.length ? cabana.imagenes[0] : 'https://via.placeholder.com/400x300?text=Sin+imagen')}
            alt={cabana.nombre}
            style={{ width: '100%', height: 'auto', objectFit: 'contain', display: 'block' }}
          />
        </div>
        <h2 style={{ fontSize: '20px', margin: '0 0 10px 0', color: '#fff' }}>{cabana.nombre}</h2>
        <p style={{ color: '#ccc', fontSize: '14px', lineHeight: '1.4' }}>{cabana.descripcion}</p>
        <p style={{ color: '#d4af37', fontWeight: 'bold', fontSize: '18px' }}>
          ${cabana.precio ? cabana.precio.toLocaleString('es-CO') : '200.000'} COP{' '}
          <span style={{ fontSize: '12px', color: '#aaa', fontWeight: 'normal' }}>/ noche</span>
        </p>
      </div>

      <div style={{ marginTop: '18px' }}>
        <Link to={`/cabanas/${cabana.id}`} style={{ textDecoration: 'none', display: 'block' }}>
          <button
            style={{
              width: '100%',
              background: 'transparent',
              border: '1px solid #d4af37',
              padding: '10px',
              cursor: 'pointer',
              color: '#d4af37',
              fontWeight: '700',
              borderRadius: '5px',
            }}
            type="button"
          >
            Ver detalles
          </button>
        </Link>
      </div>
    </div>
  );
};

export default CabanaCard;
