import React from 'react';
import represaImg from '../assets/banner.jpg'; // Asegúrate de tener esta imagen en tu carpeta assets

const HeroBanner = () => {
  return (
    <div style={{
      height: '80vh', // Ocupa el 80% de la altura de la pantalla
      backgroundImage: `url(${represaImg})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      borderBottom: '4px solid #d4af37'
    }}>
      <div style={{ background: 'rgba(0,0,0,0.6)', padding: '20px', borderRadius: '10px' }}>
        <h1 style={{ color: '#fff', fontSize: '3rem' }}>Bienvenidos Diamante Macanal</h1>
        <p style={{ color: '#d4af37', fontSize: '1.2rem' }}>Descubre el descanso rodeado de naturaleza</p>
      </div>
    </div>
  );
};

export default HeroBanner;