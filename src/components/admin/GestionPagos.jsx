import React, { useEffect, useMemo, useState } from 'react';
import { Toaster, toast } from 'react-hot-toast';

const STORAGE_KEY = 'gestion-pagos-diamante';

const GestionPagos = ({ reservas = [] }) => {
  const [pagos, setPagos] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [tipoMensaje, setTipoMensaje] = useState('success');
  const [formData, setFormData] = useState({
    reservaId: '',
    monto: '',
    metodo: 'transferencia',
    estado: 'pendiente',
    observacion: '',
  });

  const normalizeId = (reserva) => reserva?.id || reserva?._id || reserva?.id_reserva || reserva?.reserva_id || null;

  const fetchPagos = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/pagos');
      if (!response.ok) {
        throw new Error('No se pudieron cargar los pagos del backend');
      }
      const data = await response.json();
      setPagos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('No se pudieron cargar los pagos:', error);
    }
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setPagos(parsed);
        }
      }
    } catch (error) {
      console.error('No se pudieron cargar los pagos locales:', error);
    }

    fetchPagos();
  }, []);

  useEffect(() => {
    if (!reservas.length) return;
    const firstReservaId = normalizeId(reservas[0]);
    if (!formData.reservaId && firstReservaId) {
      setFormData((prev) => ({ ...prev, reservaId: firstReservaId }));
    }
  }, [reservas, formData.reservaId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pagos));
  }, [pagos]);

  const resumen = useMemo(() => {
    const total = pagos.reduce((sum, pago) => sum + Number(pago.monto || 0), 0);
    const pendientes = pagos.filter((pago) => pago.estado === 'pendiente').length;
    const confirmados = pagos.filter((pago) => pago.estado === 'confirmado').length;
    return { total, pendientes, confirmados };
  }, [pagos]);

  const mostrarAlerta = (texto, tipo = 'success') => {
    setMensaje(texto);
    setTipoMensaje(tipo);

    if (tipo === 'success') {
      toast.success(texto, { duration: 4000 });
    } else {
      toast.error(texto, { duration: 5000 });
    }

    if (typeof window !== 'undefined' && window.alert) {
      window.alert(texto);
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setMensaje('');
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.reservaId || !formData.monto) {
      alert('Selecciona una reserva y define un monto para registrar el pago.');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/pagos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reservaId: formData.reservaId,
          monto: Number(formData.monto),
          metodo: formData.metodo,
          estado: formData.estado,
          observacion: formData.observacion,
        }),
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || 'No se pudo guardar el pago');
      }

      const nuevoPago = await response.json();
      setPagos((prev) => [nuevoPago, ...prev]);
      mostrarAlerta('Pago registrado correctamente en el backend.', 'success');
      setFormData((prev) => ({ ...prev, monto: '', metodo: 'transferencia', estado: 'pendiente', observacion: '' }));
    } catch (error) {
      console.error('No se pudo registrar el pago:', error);
      mostrarAlerta('No se pudo registrar el pago en el backend. Revisa que el servidor esté corriendo y que la reserva exista.', 'error');
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #d4af37', borderRadius: '10px', backgroundColor: '#141414' }}>
      <Toaster position="top-right" />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ color: '#d4af37', margin: '0 0 8px' }}>Gestión de Pagos</h2>
          <p style={{ color: '#cfcfcf', margin: 0 }}>Vincula cada pago al código o ID de la reserva correspondiente.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ minWidth: '140px', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#1f1f1f', border: '1px solid #2d2d2d' }}>
            <div style={{ fontSize: '12px', color: '#aaa' }}>Total</div>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#d4af37' }}>${resumen.total.toFixed(2)}</div>
          </div>
          <div style={{ minWidth: '140px', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#1f1f1f', border: '1px solid #2d2d2d' }}>
            <div style={{ fontSize: '12px', color: '#aaa' }}>Pendientes</div>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#ffb703' }}>{resumen.pendientes}</div>
          </div>
          <div style={{ minWidth: '140px', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#1f1f1f', border: '1px solid #2d2d2d' }}>
            <div style={{ fontSize: '12px', color: '#aaa' }}>Confirmados</div>
            <div style={{ fontSize: '18px', fontWeight: '700', color: '#2ecc71' }}>{resumen.confirmados}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 360px) 1fr', gap: '20px', marginTop: '20px' }}>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '10px', padding: '16px', borderRadius: '8px', backgroundColor: '#1a1a1a', border: '1px solid #2b2b2b' }}>
          <label style={{ color: '#fff', display: 'grid', gap: '4px' }}>
            Reserva
            <select id="reserva-id" name="reservaId" value={formData.reservaId} onChange={handleChange} required>
              <option value="">Selecciona una reserva</option>
              {reservas.map((reserva) => {
                const id = normalizeId(reserva);
                return (
                  <option key={id || `${reserva.nombres}-${reserva.correo}`} value={id || ''}>
                    {id ? `${id} · ${reserva.nombres || reserva.nombre || 'Reserva'}` : 'Sin ID'}
                  </option>
                );
              })}
            </select>
          </label>

          <label style={{ color: '#fff', display: 'grid', gap: '4px' }}>
            Monto
            <input id="pago-monto" name="monto" type="number" min="0" step="0.01" value={formData.monto} onChange={handleChange} placeholder="Ej. 150" required />
          </label>

          <label style={{ color: '#fff', display: 'grid', gap: '4px' }}>
            Método
            <select id="pago-metodo" name="metodo" value={formData.metodo} onChange={handleChange}>
              <option value="transferencia">Transferencia</option>
              <option value="efectivo">Efectivo</option>
              <option value="tarjeta">Tarjeta</option>
            </select>
          </label>

          <label style={{ color: '#fff', display: 'grid', gap: '4px' }}>
            Estado
            <select id="pago-estado" name="estado" value={formData.estado} onChange={handleChange}>
              <option value="pendiente">Pendiente</option>
              <option value="confirmado">Confirmado</option>
              <option value="rechazado">Rechazado</option>
            </select>
          </label>

          <label style={{ color: '#fff', display: 'grid', gap: '4px' }}>
            Observación
            <textarea id="pago-observacion" name="observacion" value={formData.observacion} onChange={handleChange} rows="3" placeholder="Detalle del pago" />
          </label>

          <button type="submit" style={{ padding: '10px 12px', backgroundColor: '#d4af37', color: '#111', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '700' }}>
            Registrar pago
          </button>

          {mensaje ? (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: '6px',
                backgroundColor: tipoMensaje === 'success' ? '#1e4d2b' : '#4d1e1e',
                color: '#fff',
                fontSize: '14px',
                border: '1px solid ' + (tipoMensaje === 'success' ? '#2ecc71' : '#e74c3c')
              }}
            >
              {mensaje}
            </div>
          ) : null}
        </form>

        <div style={{ display: 'grid', gap: '10px' }}>
          {pagos.length === 0 ? (
            <div style={{ padding: '16px', borderRadius: '8px', backgroundColor: '#1a1a1a', border: '1px dashed #2b2b2b', color: '#aaa' }}>
              Aún no hay pagos registrados.
            </div>
          ) : (
            pagos.map((pago) => (
              <div key={pago.id} style={{ padding: '14px 16px', borderRadius: '8px', backgroundColor: '#1a1a1a', border: '1px solid #2b2b2b' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                  <strong style={{ color: '#fff' }}>{pago.reservaId}</strong>
                  <span style={{ color: '#d4af37', fontWeight: '700' }}>${Number(pago.monto).toFixed(2)}</span>
                </div>
                <div style={{ marginTop: '6px', color: '#cfcfcf', fontSize: '14px' }}>
                  {pago.nombres ? `${pago.nombres}${pago.correo ? ` · ${pago.correo}` : ''}` : 'Reserva no encontrada'}
                </div>
                <div style={{ marginTop: '6px', display: 'flex', gap: '8px', flexWrap: 'wrap', color: '#aaa', fontSize: '13px' }}>
                  <span>Método: {pago.metodo}</span>
                  <span>Estado: {pago.estado}</span>
                  <span>{new Date(pago.fecha).toLocaleString()}</span>
                </div>
                {pago.observacion ? <div style={{ marginTop: '8px', color: '#f3d98b', fontSize: '14px' }}>{pago.observacion}</div> : null}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default GestionPagos;