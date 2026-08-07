import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000';

const formatearFecha = (fecha) => (fecha ? String(fecha).split('T')[0] : 'N/A');
const dinero = (valor) => `$${Number(valor || 0).toLocaleString('es-CO')}`;
const obtenerToken = () => localStorage.getItem('token') || sessionStorage.getItem('token');

export default function MisReservas() {
  const navigate = useNavigate();
  const [reservas, setReservas] = useState([]);
  const [instrucciones, setInstrucciones] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [metodos, setMetodos] = useState({});
  const [archivos, setArchivos] = useState({});
  const [subiendo, setSubiendo] = useState(null);

  const obtenerReservas = useCallback(async () => {
    try {
      const respuesta = await fetch(`${API_URL}/api/mis-reservas`, {
        headers: { Authorization: `Bearer ${obtenerToken()}` }
      });
      if (!respuesta.ok) throw new Error('No se pudieron consultar tus reservas.');
      const datos = await respuesta.json();
      setReservas(Array.isArray(datos) ? datos : []);
      setError('');
    } catch (err) {
      setError(err.message || 'Error de conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    obtenerReservas();
    fetch(`${API_URL}/api/pagos/instrucciones`)
      .then((respuesta) => respuesta.ok ? respuesta.json() : null)
      .then(setInstrucciones)
      .catch(() => setInstrucciones(null));
  }, [obtenerReservas]);

  const cargarComprobante = async (reserva) => {
    const metodo = metodos[reserva.id] || 'NEQUI';
    const archivo = archivos[reserva.id];
    if (!archivo) {
      setError('Selecciona la imagen o PDF de tu comprobante antes de enviarlo.');
      return;
    }

    setSubiendo(reserva.id);
    setError('');
    try {
      const datos = new FormData();
      datos.append('metodo_pago', metodo);
      datos.append('comprobante', archivo);
      const respuesta = await fetch(`${API_URL}/api/reservas/${reserva.id}/comprobante`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${obtenerToken()}` },
        body: datos
      });
      const resultado = await respuesta.json().catch(() => ({}));
      if (!respuesta.ok) throw new Error(resultado.error || 'No fue posible enviar el comprobante.');
      await obtenerReservas();
    } catch (err) {
      setError(err.message || 'No fue posible enviar el comprobante.');
    } finally {
      setSubiendo(null);
    }
  };

  const datosMetodo = (metodo) => {
    if (!instrucciones) return null;
    return metodo === 'BANCOLOMBIA' ? instrucciones.bancolombia : instrucciones.nequi;
  };

  if (cargando) return <p style={{ color: '#aaa', padding: '40px', textAlign: 'center' }}>Cargando tus reservas...</p>;

  return (
    <div style={{ padding: '40px 20px', color: '#fff', maxWidth: '900px', margin: '0 auto', minHeight: '80vh' }}>
      <h2 style={{ color: '#d4af37', borderBottom: '1px solid #333', paddingBottom: '15px', textAlign: 'center' }}>MIS RESERVAS</h2>
      {error && <div style={{ background: '#3d0000', color: '#ffb4b4', padding: '12px', borderRadius: '6px', marginBottom: '18px' }}>{error}</div>}

      {!error && reservas.length === 0 && (
        <div style={{ textAlign: 'center', padding: '40px', background: '#141414', borderRadius: '10px' }}>
          <p>No tienes reservas registradas.</p><button onClick={() => navigate('/')} style={botonPrimario}>Ver cabañas</button>
        </div>
      )}

      <div style={{ display: 'grid', gap: '20px' }}>
        {reservas.map((reserva) => {
          const total = Number(reserva.total_pagar || 0);
          const metodo = metodos[reserva.id] || 'NEQUI';
          const puedePagar = ['pendiente_pago', 'rechazada'].includes(reserva.estado);
          const datos = datosMetodo(metodo);
          return (
            <article key={reserva.id} style={{ background: '#141414', border: '1px solid #d4af37', borderRadius: '10px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '15px', flexWrap: 'wrap' }}>
                <div>
                  <h3 style={{ color: '#d4af37', margin: 0 }}>Reserva #{reserva.id} · {reserva.cabana_nombre || 'Cabaña'}</h3>
                  <p>Llegada: {formatearFecha(reserva.fecha_llegada)} · Salida: {formatearFecha(reserva.fecha_salida)}</p>
                  <p>Huéspedes: {reserva.numero_huespedes} · Estado: <strong>{reserva.estado}</strong></p>
                </div>
                <div style={{ textAlign: 'right' }}><strong style={{ color: '#d4af37', fontSize: '1.25rem' }}>{dinero(total)}</strong><br /><span>Abono requerido: {dinero(total * 0.5)}</span></div>
              </div>

              {puedePagar && (
                <section style={{ marginTop: '18px', padding: '16px', borderRadius: '8px', background: '#1d1d1d', border: '1px solid #444' }}>
                  <h4 style={{ color: '#d4af37', marginTop: 0 }}>Realiza tu abono y carga el comprobante</h4>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    {['NEQUI', 'BANCOLOMBIA'].map((opcion) => <label key={opcion}><input type="radio" checked={metodo === opcion} onChange={() => setMetodos((actual) => ({ ...actual, [reserva.id]: opcion }))} /> {opcion}</label>)}
                  </div>
                  {datos?.numero && <p>Envía a Nequi <strong>{datos.numero}</strong>{instrucciones?.titular ? ` · Titular: ${instrucciones.titular}` : ''}</p>}
                  {datos?.cuenta && <p>Cuenta Bancolombia <strong>{datos.cuenta}</strong>{datos.tipo ? ` · ${datos.tipo}` : ''}{instrucciones?.titular ? ` · Titular: ${instrucciones.titular}` : ''}</p>}
                  {datos && !datos.numero && !datos.cuenta && <p style={{ color: '#ffb703' }}>Los datos de pago aún no fueron configurados por el hotel.</p>}
                  <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(evento) => setArchivos((actual) => ({ ...actual, [reserva.id]: evento.target.files?.[0] }))} style={{ margin: '10px 0', display: 'block' }} />
                  <button onClick={() => cargarComprobante(reserva)} disabled={subiendo === reserva.id} style={botonPrimario}>{subiendo === reserva.id ? 'Enviando comprobante...' : 'Enviar comprobante'}</button>
                </section>
              )}

              {reserva.estado === 'pendiente_validacion' && <p style={{ color: '#ffcf54', marginTop: '18px' }}>Hemos recibido tu comprobante. Nuestro equipo está verificando el pago; la reserva se confirmará cuando validemos la transferencia.</p>}
              {reserva.estado === 'confirmada' && <p style={{ color: '#71e69a', marginTop: '18px' }}>Tu pago fue aprobado. La reserva está confirmada.</p>}
            </article>
          );
        })}
      </div>
    </div>
  );
}

const botonPrimario = { background: '#d4af37', color: '#111', border: 'none', borderRadius: '6px', padding: '10px 14px', fontWeight: '700', cursor: 'pointer' };
