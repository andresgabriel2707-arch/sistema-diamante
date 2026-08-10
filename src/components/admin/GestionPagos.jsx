import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API_URL from '../../config/api';

const GestionPagos = () => {
  const [pagos, setPagos] = useState([]);
  const [error, setError] = useState('');
  const [procesando, setProcesando] = useState(null);

  const cargarPagos = async () => {
    try {
      const token =
        localStorage.getItem('token') ||
        sessionStorage.getItem('token');

      const respuesta = await fetch(`${API_URL}/api/pagos`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        throw new Error(
          datos.error || 'No fue posible cargar los pagos.'
        );
      }

      setPagos(Array.isArray(datos) ? datos : []);
      setError('');
    } catch (err) {
      setError(err.message || 'Error al cargar pagos.');
    }
  };

  useEffect(() => {
    cargarPagos();
  }, []);

  const decidirPago = async (pagoId, accion) => {
    setProcesando(`${pagoId}-${accion}`);

    try {
      const token =
        localStorage.getItem('token') ||
        sessionStorage.getItem('token');

      const respuesta = await fetch(
        `${API_URL}/api/pagos/${pagoId}/${accion}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const datos = await respuesta.json().catch(() => ({}));

      if (!respuesta.ok) {
        throw new Error(
          datos.error || 'No fue posible actualizar el pago.'
        );
      }

      await cargarPagos();
    } catch (err) {
      setError(err.message || 'No fue posible actualizar el pago.');
    } finally {
      setProcesando(null);
    }
  };

  const pendientes = pagos.filter(
    (pago) => pago.estado === 'pendiente_validacion'
  );

  return (
    <section style={{ padding: '20px', color: '#fff' }}>
      <Link
        to='/admin'
        style={{
          display: 'inline-block',
          marginBottom: '16px',
          color: '#d4af37',
          textDecoration: 'none',
          border: '1px solid #d4af37',
          borderRadius: '6px',
          padding: '8px 12px',
          fontWeight: '700',
        }}
      >
        ← Volver al panel
      </Link>

      <h2 style={{ color: '#d4af37', marginTop: 0 }}>
        Validación de pagos
      </h2>

      <p style={{ color: '#bbb' }}>
        Revisa el comprobante cargado por el huésped antes de aprobar o rechazar su reserva.
      </p>

      {error && (
        <div
          style={{
            color: '#ffb4b4',
            background: '#3d0000',
            padding: '12px',
            borderRadius: '6px',
            marginBottom: '16px',
          }}
        >
          {error}
        </div>
      )}

      {!error && pendientes.length === 0 && (
        <p style={{ color: '#aaa' }}>
          No hay comprobantes pendientes de validación.
        </p>
      )}

      <div style={{ display: 'grid', gap: '16px', marginTop: '16px' }}>
        {pendientes.map((pago) => (
          <article
            key={pago.id}
            style={{
              background: '#141414',
              border: '1px solid #d4af37',
              borderRadius: '10px',
              padding: '18px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '15px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: '#d4af37' }}>
                  Reserva #{pago.reservaId}
                </h3>

                <p style={{ margin: '8px 0' }}>
                  {pago.nombres || 'Huésped'} · {pago.correo || 'Sin correo'}
                </p>

                <p style={{ margin: 0 }}>
                  Método: {pago.metodo} · Abono:{' '}
                  {Number(pago.monto || 0).toLocaleString('es-CO')}
                </p>
              </div>

              <div style={{ alignSelf: 'center' }}>
                {pago.comprobante_url ? (
                  <a
                    href={pago.comprobante_url}
                    target='_blank'
                    rel='noreferrer'
                    style={{ color: '#d4af37', fontWeight: '700' }}
                  >
                    Abrir comprobante
                  </a>
                ) : (
                  <span style={{ color: '#ffb703' }}>
                    Comprobante no disponible
                  </span>
                )}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                gap: '10px',
                marginTop: '16px',
              }}
            >
              <button
                onClick={() => decidirPago(pago.id, 'aprobar')}
                disabled={Boolean(procesando)}
                style={botonAprobar}
              >
                {procesando === `${pago.id}-aprobar`
                  ? 'Aprobando...'
                  : 'Aprobar reserva'}
              </button>

              <button
                onClick={() => decidirPago(pago.id, 'rechazar')}
                disabled={Boolean(procesando)}
                style={botonRechazar}
              >
                {procesando === `${pago.id}-rechazar`
                  ? 'Rechazando...'
                  : 'Rechazar comprobante'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

const botonAprobar = {
  background: '#198754',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  padding: '10px 14px',
  cursor: 'pointer',
  fontWeight: '700',
};

const botonRechazar = {
  background: '#a52a2a',
  color: '#fff',
  border: 'none',
  borderRadius: '6px',
  padding: '10px 14px',
  cursor: 'pointer',
  fontWeight: '700',
};

export default GestionPagos;