import React from 'react';
import { cabanas } from '../data/cabanasData';
import CabanaCard from '../components/CabanaCard';
import HeroBanner from '../components/HeroBanner'; // 1. Importa el banner
import ReservaForm from '../components/ReservaForm';

const Home = () => {
  return (
    <div>
      <HeroBanner /> {/* 2. El banner aparece primero */}
      
      <div style={{ padding: '40px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '30px' }}>Nuestras Cabañas</h2>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
          gap: '30px' 
        }}>
          {cabanas.map((cabana) => (
            <CabanaCard key={cabana.id} cabana={cabana} />
          ))}
        </div>
        <ReservaForm />
      </div>
    </div>
  );
};

export default Home;