import React, { useState, useEffect } from 'react';
import CabanaCard from '../components/CabanaCard';
import HeroBanner from '../components/HeroBanner';

const Home = () => {
  const [cabanas, setCabanas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Asegúrate de que el puerto coincida con el que usa tu backend
    fetch('http://localhost:5000/api/cabanas')
      .then((res) => {
        if (!res.ok) throw new Error('Error en la respuesta del servidor');
        return res.json();
      })
      .then((data) => {
        setCabanas(Array.isArray(data) ? data : []);
        setCargando(false);
      })
      .catch((error) => {
        console.error('Error al cargar las cabañas en el inicio:', error);
        setCargando(false);
      });
  }, []);

  return (
    <div>
      <HeroBanner />
      
      <div style={{ padding: '40px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '30px', color: '#fff' }}>Nuestras Cabañas</h2>

        {cargando ? (
          <p style={{ textAlign: 'center', color: '#aaa', padding: '20px' }}>Cargando cabañas...</p>
        ) : cabanas.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#aaa', padding: '20px' }}>No hay cabañas disponibles en este momento.</p>
        ) : (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '30px' 
          }}>
            {cabanas.map((cabana) => {
              const imagenes = Array.isArray(cabana.imagenes) ? cabana.imagenes : [];
              const cabanaNormalizada = {
                id: cabana.id || cabana.id_cabana,
                nombre: cabana.nombre || cabana.nombre_cabana,
                descripcion: cabana.descripcion || cabana.detalles,
                precio: cabana.precio_noche || cabana.precio,
                imagenes,
                imagen_url: cabana.imagen_url || (imagenes.length ? imagenes[0] : null)
              };

              return <CabanaCard key={cabanaNormalizada.id} cabana={cabanaNormalizada} />;
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;