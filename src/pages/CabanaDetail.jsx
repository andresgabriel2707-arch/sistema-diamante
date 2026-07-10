import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { cabanas } from '../data/cabanasData';
import ReservaForm from '../components/ReservaForm';

const CabanaDetail = () => {
  const { id } = useParams();
  const numericId = Number(id);
  const cabana = cabanas.find((c) => c.id === numericId);

  if (!cabana) {
    return (
      <div style={{ padding: '40px', color: '#fff' }}>
        <h2 style={{ color: '#d4af37' }}>Cabaña no encontrada</h2>
        <p>La cabaña solicitada no existe.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px', color: '#fff' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ marginBottom: '18px' }}>
          <Link to="/" style={{ color: '#d4af37', textDecoration: 'none', fontWeight: '600' }}>← Volver al inicio</Link>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '30px', alignItems: 'start' }}>
        <div>
          <div style={{ width: '100%', maxWidth: '900px', marginBottom: '20px', borderRadius: '8px', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <img src={cabana.imagen} alt={cabana.nombre} style={{ width: '100%', height: 'auto', objectFit: 'contain', display: 'block' }} />
          </div>
          <h1 style={{ color: '#d4af37' }}>{cabana.nombre}</h1>
          <p style={{ color: '#cfcfcf', fontSize: '18px' }}>{cabana.descripcion}</p>
          <p style={{ color: '#d4af37', fontWeight: '700', fontSize: '20px' }}>${cabana.precio.toLocaleString()} COP</p>

          <section style={{ marginTop: '20px' }}>
            <h3 style={{ color: '#d4af37' }}>Detalles</h3>
            <ul style={{ color: '#ccc' }}>
              <li>Jacuzzi privado</li>
              <li>Wi-Fi incluido</li>
              <li>Desayuno opcional</li>
              <li>Capacidad: 4 personas</li>
            </ul>
          </section>
        </div>

        <aside style={{ background: '#1a1a1a', padding: '18px', borderRadius: '8px', border: '1px solid #2b2b2b' }}>
          <h3 style={{ color: '#d4af37' }}>Reservar esta cabaña</h3>
          <p style={{ color: '#ccc' }}>Completa el formulario para reservar la cabaña seleccionada.</p>
          <ReservaForm />
        </aside>
      </div>
    </div>
  </div>
  );
};

export default CabanaDetail;
