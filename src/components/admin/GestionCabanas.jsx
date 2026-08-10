import React, { useState, useEffect } from 'react';
import API_URL from '../../config/api';

export default function GestionCabanas() {
  const [cabanas, setCabanas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  
  // Estado del formulario para crear/editar cabaña
  const [cabanaActual, setCabanaActual] = useState({
    id: null,
    nombre: '',
    detalles: '',
    precio: '',
    imagenes: ['', '', '', '', '', ''] // Espacio listo para las 6 imágenes
  });

  useEffect(() => {
    cargarCabanas();
  }, []);

  const cargarCabanas = async () => {
    try {
      const res = await fetch(`${API_URL}/api/cabanas`);
      if (res.ok) {
        const data = await res.json();
        setCabanas(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error al cargar las cabañas:', error);
    } finally {
      setCargando(false);
    }
  };

  const abrirModalCrear = () => {
    setModoEdicion(false);
    setCabanaActual({
      id: null,
      nombre: '',
      detalles: '',
      precio: '',
      imagenes: ['', '', '', '', '', '']
    });
    setModalAbierto(true);
  };

  const abrirModalEditar = (cabana) => {
    setModoEdicion(true);
    // Mapeamos los campos asegurando compatibilidad con los nombres de la BD
    setCabanaActual({
      id: cabana.id || cabana.id_cabana,
      nombre: cabana.nombre || cabana.nombre_cabana || '',
      detalles: cabana.descripcion || cabana.detalles || '',
      precio: cabana.precio_noche || cabana.precio || '',
      imagenes: cabana.imagenes && Array.isArray(cabana.imagenes) 
        ? [...cabana.imagenes, '', '', '', '', ''].slice(0, 6) 
        : ['', '', '', '', '', '']
    });
    setModalAbierto(true);
  };

  const manejarCambioImagen = (index, valor) => {
    const nuevasImagenes = [...cabanaActual.imagenes];
    nuevasImagenes[index] = valor;
    setCabanaActual({ ...cabanaActual, imagenes: nuevasImagenes });
  };

  const guardarCabana = async (e) => {
    e.preventDefault();
    try {
      const storedToken = localStorage.getItem('token') || sessionStorage.getItem('token');
      const url = modoEdicion 
        ? `${API_URL}/api/cabanas/${cabanaActual.id}` 
        : `${API_URL}/api/cabanas`;
      
      const metodo = modoEdicion ? 'PUT' : 'POST';

      const respuesta = await fetch(url, {
        method: metodo,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${storedToken}`
        },
        body: JSON.stringify({
          nombre: cabanaActual.nombre,
          descripcion: cabanaActual.detalles,   // Coincide con la columna 'descripcion' de MySQL
          precio_noche: cabanaActual.precio,    // Coincide con la columna 'precio_noche' de MySQL
          imagenes: cabanaActual.imagenes.filter(img => img.trim() !== '') // Envía solo las URLs ingresadas
        })
      });

      if (respuesta.ok) {
        setModalAbierto(false);
        cargarCabanas();
      } else {
        alert('Hubo un error al guardar la cabaña.');
      }
    } catch (error) {
      console.error('Error al enviar los datos de la cabaña:', error);
    }
  };

  return (
    <div style={{ padding: '30px 20px', color: '#fff', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
        <h2 style={{ color: '#d4af37', margin: 0 }}>
          🏠 Gestión de Cabañas (Admin)
        </h2>
        <button 
          onClick={abrirModalCrear}
          style={{ padding: '10px 20px', backgroundColor: '#d4af37', color: '#000', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          + Agregar Nueva Cabaña
        </button>
      </div>

      {cargando ? (
        <p style={{ textAlign: 'center', color: '#aaa', padding: '40px' }}>Cargando cabañas...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          {cabanas.map((cabana) => {
            const idCab = cabana.id || cabana.id_cabana;
            const nombreCab = cabana.nombre || cabana.nombre_cabana;
            const detallesCab = cabana.descripcion || cabana.detalles || 'Sin detalles registrados.';
            const precioCab = cabana.precio_noche || cabana.precio || '0';

            return (
              <div 
                key={idCab}
                style={{
                  backgroundColor: '#141414',
                  border: '1px solid #333',
                  borderRadius: '10px',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <h3 style={{ color: '#d4af37', margin: 0 }}>{nombreCab}</h3>
                    <span style={{ backgroundColor: '#1f1b0c', color: '#d4af37', border: '1px solid #d4af37', padding: '4px 8px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                      ${Number(precioCab).toLocaleString()} / Noche
                    </span>
                  </div>
                  <p style={{ color: '#aaa', fontSize: '0.9rem', lineHeight: '1.4', marginBottom: '15px' }}>
                    {detallesCab}
                  </p>
                  
                  <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '15px' }}>
                    📷 Imágenes configuradas: {cabana.imagenes ? cabana.imagenes.length : 0} / 6 listas
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid #222', paddingTop: '15px' }}>
                  <button 
                    onClick={() => abrirModalEditar(cabana)}
                    style={{ padding: '6px 14px', backgroundColor: '#222', color: '#38bdf8', border: '1px solid #38bdf8', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.85rem' }}
                  >
                    Editar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL PARA CREAR / EDITAR CABAÑA Y SUS 6 IMÁGENES */}
      {modalAbierto && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setModalAbierto(false)}
        >
          <div 
            style={{
              backgroundColor: '#1a1a1a',
              border: '2px solid #d4af37',
              borderRadius: '12px',
              padding: '25px',
              width: '100%',
              maxWidth: '600px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
              color: '#fff'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #333', paddingBottom: '10px' }}>
              <h3 style={{ color: '#d4af37', margin: 0 }}>
                {modoEdicion ? '✏️ Editar Cabaña' : '➕ Agregar Nueva Cabaña'}
              </h3>
              <button 
                onClick={() => setModalAbierto(false)}
                style={{ backgroundColor: 'transparent', border: 'none', color: '#aaa', fontSize: '1.2rem', cursor: 'pointer', fontWeight: 'bold' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={guardarCabana} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', color: '#d4af37', marginBottom: '5px' }}>Nombre de la Cabaña:</label>
                <input 
                  type="text" 
                  required
                  value={cabanaActual.nombre}
                  onChange={(e) => setCabanaActual({ ...cabanaActual, nombre: e.target.value })}
                  placeholder="Ej. Cabaña Zafiro"
                  style={{ width: '100%', padding: '10px', backgroundColor: '#101010', border: '1px solid #333', borderRadius: '6px', color: '#fff', fontSize: '0.95rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', color: '#d4af37', marginBottom: '5px' }}>Precio por Noche ($):</label>
                <input 
                  type="number" 
                  required
                  value={cabanaActual.precio}
                  onChange={(e) => setCabanaActual({ ...cabanaActual, precio: e.target.value })}
                  placeholder="Ej. 150000"
                  style={{ width: '100%', padding: '10px', backgroundColor: '#101010', border: '1px solid #333', borderRadius: '6px', color: '#fff', fontSize: '0.95rem' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', color: '#d4af37', marginBottom: '5px' }}>Detalles / Descripción:</label>
                <textarea 
                  rows="3"
                  required
                  value={cabanaActual.detalles}
                  onChange={(e) => setCabanaActual({ ...cabanaActual, detalles: e.target.value })}
                  placeholder="Describe las comodidades, capacidad, camas, etc."
                  style={{ width: '100%', padding: '10px', backgroundColor: '#101010', border: '1px solid #333', borderRadius: '6px', color: '#fff', fontSize: '0.95rem', resize: 'vertical' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.9rem', color: '#d4af37', marginBottom: '5px' }}>
                  URLs de las 6 Imágenes (Preparado para el futuro gestor visual):
                </label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {cabanaActual.imagenes.map((imgUrl, index) => (
                    <input 
                      key={index}
                      type="url"
                      value={imgUrl}
                      onChange={(e) => manejarCambioImagen(index, e.target.value)}
                      placeholder={`URL Imagen #${index + 1}`}
                      style={{ width: '100%', padding: '8px 10px', backgroundColor: '#101010', border: '1px solid #333', borderRadius: '6px', color: '#fff', fontSize: '0.85rem' }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button 
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  style={{ padding: '10px 20px', backgroundColor: '#222', color: '#aaa', border: '1px solid #444', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  style={{ padding: '10px 20px', backgroundColor: '#d4af37', color: '#000', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  Guardar Cabaña
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}