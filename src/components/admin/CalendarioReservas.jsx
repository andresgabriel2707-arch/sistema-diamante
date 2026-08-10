import React, { useState, useEffect } from 'react';
import API_URL from '../../config/api';

export default function CalendarioReservas() {
  const [reservas, setReservas] = useState([]);
  const [cabanas, setCabanas] = useState([]);
  const [mesActual, setMesActual] = useState(new Date());
  const [cargando, setCargando] = useState(true);
  
  // Estado para controlar el día seleccionado que abrirá el modal
  const [diaSeleccionado, setDiaSeleccionado] = useState(null);

  // Colores distintivos para cada cabaña
  const coloresCabanas = {
    1: { bg: '#3a2e00', border: '#d4af37', text: '#f3e5ab' }, // Cabaña 1
    2: { bg: '#002b3a', border: '#38bdf8', text: '#bae6fd' }, // Cabaña 2
    3: { bg: '#3a001e', border: '#f43f5e', text: '#fbcfe8' }, // Cabaña 3
  };

  useEffect(() => {
  cargarDatos();

  const intervalo = setInterval(() => {
    cargarDatos();
  }, 3000); // se actualiza cada 3 segundos

  return () => clearInterval(intervalo);
}, []);

  const cargarDatos = async () => {
    try {
      const storedToken = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      const [resCabanas, resReservas] = await Promise.all([
        fetch(`${API_URL}/api/cabanas`),
        fetch(`${API_URL}/api/reservas`, {
  headers: { Authorization: `Bearer ${storedToken}` }
})
      ]);

      if (resCabanas.ok) {
        const dataCabanas = await resCabanas.json();
        setCabanas(dataCabanas);
      }

      if (resReservas.ok) {
        const dataReservas = await resReservas.json();
        setReservas(Array.isArray(dataReservas) ? dataReservas : dataReservas.reservas || []);
      }
    } catch (error) {
      console.error('Error al cargar datos del calendario:', error);
    } finally {
      setCargando(false);
    }
  };

  const cambiarMes = (direccion) => {
    const nuevoMes = new Date(mesActual);
    nuevoMes.setMonth(nuevoMes.getMonth() + direccion);
    setMesActual(nuevoMes);
  };

  const obtenerDiasDelMes = () => {
    const año = mesActual.getFullYear();
    const mes = mesActual.getMonth();
    const primerDia = new Date(año, mes, 1);
    const ultimoDia = new Date(año, mes + 1, 0);
    
    let diasArray = [];
    const diaSemanaInicio = primerDia.getDay();
    
    for (let i = 0; i < diaSemanaInicio; i++) {
      diasArray.push(null);
    }

    for (let i = 1; i <= ultimoDia.getDate(); i++) {
      diasArray.push(new Date(año, mes, i));
    }

    return diasArray;
  };

  const formatearFechaISO = (fecha) => {
    if (!fecha) return '';
    return new Date(fecha).toISOString().split('T')[0];
  };

  const obtenerReservasDelDia = (fecha) => {
    if (!fecha) return [];
    const fechaStr = formatearFechaISO(fecha);

    return reservas.filter(res => {
      const llegada = formatearFechaISO(res.fecha_llegada || res.fechaLlegada);
      const salida = formatearFechaISO(res.fecha_salida || res.fechaSalida);
      return fechaStr >= llegada && fechaStr < salida;
    });
  };

  const obtenerNombreCabana = (cabanaId) => {
    const cabanaEncontrada = cabanas.find(c => c.id === cabanaId || c.id_cabana === cabanaId);
    return cabanaEncontrada ? (cabanaEncontrada.nombre || cabanaEncontrada.nombre_cabana) : `Cabaña ${cabanaId}`;
  };

  const nombreMes = mesActual.toLocaleString('es-ES', { month: 'long', year: 'numeric' });
  const diasMes = obtenerDiasDelMes();
  const nombresDias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  return (
    <div style={{ padding: '30px 20px', color: '#fff', maxWidth: '1200px', margin: '0 auto', position: 'relative' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', flexWrap: 'wrap', gap: '15px' }}>
        <h2 style={{ color: '#d4af37', margin: 0, textTransform: 'capitalize' }}>
          📅 Calendario De Ocupación - {nombreMes}
        </h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => cambiarMes(-1)}
            style={{ padding: '8px 16px', backgroundColor: '#222', color: '#d4af37', border: '1px solid #d4af37', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            ← Mes Anterior
          </button>
          <button 
            onClick={() => setMesActual(new Date())}
            style={{ padding: '8px 16px', backgroundColor: '#d4af37', color: '#000', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Hoy
          </button>
          <button 
            onClick={() => cambiarMes(1)}
            style={{ padding: '8px 16px', backgroundColor: '#222', color: '#d4af37', border: '1px solid #d4af37', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Mes Siguiente →
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '15px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {cabanas.map(cabana => {
          const idCab = cabana.id || cabana.id_cabana;
          const nomCab = cabana.nombre || cabana.nombre_cabana;
          const estilo = coloresCabanas[idCab] || { bg: '#222', border: '#fff', text: '#fff' };
          return (
            <div key={idCab} style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#141414', padding: '6px 12px', borderRadius: '6px', border: `1px solid ${estilo.border}` }}>
              <div style={{ width: '12px', height: '12px', backgroundColor: estilo.border, borderRadius: '50%' }}></div>
              <span style={{ fontSize: '0.9rem', color: estilo.text }}>{nomCab}</span>
            </div>
          );
        })}
      </div>

      {cargando ? (
        <p style={{ textAlign: 'center', color: '#aaa', padding: '40px' }}>Sincronizando calendario...</p>
      ) : (
        <div style={{ backgroundColor: '#141414', border: '1px solid #333', borderRadius: '10px', padding: '15px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px', marginBottom: '10px', textAlign: 'center' }}>
            {nombresDias.map(dia => (
              <div key={dia} style={{ fontWeight: 'bold', color: '#d4af37', padding: '8px 0', fontSize: '0.95rem' }}>
                {dia}
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px' }}>
            {diasMes.map((fecha, index) => {
              if (!fecha) {
                return <div key={`empty-${index}`} style={{ backgroundColor: '#101010', borderRadius: '8px', minHeight: '100px', opacity: 0.2 }}></div>;
              }

              const reservasDelDia = obtenerReservasDelDia(fecha);
              const esHoy = formatearFechaISO(fecha) === formatearFechaISO(new Date());
              const tieneReservas = reservasDelDia.length > 0;

              return (
                <div 
                  key={fecha.toISOString()}
                  onClick={() => setDiaSeleccionado(fecha)}
                  style={{
                    backgroundColor: esHoy ? '#1f1b0c' : '#1a1a1a',
                    border: esHoy ? '2px solid #d4af37' : '1px solid #333',
                    borderRadius: '8px',
                    minHeight: '100px',
                    padding: '10px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = '#22c55e'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = esHoy ? '#d4af37' : '#333'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.95rem', fontWeight: 'bold', color: esHoy ? '#d4af37' : '#fff' }}>
                      {fecha.getDate()}
                    </span>
                    {tieneReservas ? (
                      <span style={{ fontSize: '0.7rem', backgroundColor: '#15803d', color: '#f0fdf4', padding: '2px 6px', borderRadius: '10px', fontWeight: 'bold', border: '1px solid #22c55e' }}>
                        {reservasDelDia.length} 🏠
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.7rem', backgroundColor: '#333', color: '#888', padding: '2px 6px', borderRadius: '10px' }}>
                        0 🏠
                      </span>
                    )}
                  </div>

                  {tieneReservas ? (
                    <div style={{ fontSize: '0.75rem', color: '#4ade80', fontStyle: 'italic', textAlign: 'center', padding: '10px 0', fontWeight: '600' }}>
                      Haz clic para ver
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.75rem', color: '#555', textAlign: 'center', padding: '10px 0' }}>
                      Disponible
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL / VENTANA FLOTANTE AL HACER CLIC EN UN DÍA */}
      {diaSeleccionado && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            padding: '20px'
          }}
          onClick={() => setDiaSeleccionado(null)}
        >
          <div 
            style={{
              backgroundColor: '#1a1a1a',
              border: '2px solid #d4af37',
              borderRadius: '12px',
              padding: '25px',
              width: '100%',
              maxWidth: '450px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
              color: '#fff'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #333', paddingBottom: '10px' }}>
              <h3 style={{ color: '#d4af37', margin: 0, textTransform: 'capitalize' }}>
                📅 {diaSeleccionado.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </h3>
              <button 
                onClick={() => setDiaSeleccionado(null)}
                style={{ backgroundColor: 'transparent', border: 'none', color: '#aaa', fontSize: '1.2rem', cursor: 'pointer', fontWeight: 'bold' }}
              >
                ✕
              </button>
            </div>

            <div>
              {obtenerReservasDelDia(diaSeleccionado).length === 0 ? (
                <p style={{ textAlign: 'center', color: '#888', margin: '20px 0' }}>
                  No hay reservas registradas para este día. ¡Cabañas totalmente disponibles!
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '300px', overflowY: 'auto' }}>
                  {obtenerReservasDelDia(diaSeleccionado).map((res, i) => {
                    const cabanaId = res.cabana_id || res.id_cabana || 1;
                    const estilo = coloresCabanas[cabanaId] || { bg: '#222', border: '#d4af37', text: '#fff' };
                    const nombreCabana = obtenerNombreCabana(cabanaId);

                    return (
                      <div 
                        key={i}
                        style={{
                          backgroundColor: estilo.bg,
                          borderLeft: `5px solid ${estilo.border}`,
                          padding: '12px 15px',
                          borderRadius: '8px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '1rem', fontWeight: 'bold', color: estilo.text }}>
                            👤 {res.nombres}
                          </span>
                          <span style={{ fontSize: '0.85rem', backgroundColor: 'rgba(0,0,0,0.4)', padding: '3px 8px', borderRadius: '6px', fontWeight: 'bold', color: '#fff' }}>
                            🏠 {nombreCabana}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.8rem', opacity: 0.85, display: 'flex', justifyContent: 'space-between' }}>
                          <span>Salida: {res.fecha_salida || res.fechaSalida}</span>
                          {res.telefono && <span>📞 {res.telefono}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ marginTop: '20px', textAlign: 'right' }}>
              <button 
                onClick={() => setDiaSeleccionado(null)}
                style={{ padding: '8px 20px', backgroundColor: '#d4af37', color: '#000', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}