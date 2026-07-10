import React, { useState, useEffect } from 'react';

const GestionReservas = ({ reservas: parentReservas = [], onReservasUpdated }) => {
  const [reservas, setReservas] = useState(parentReservas);
  const [loading, setLoading] = useState(false);
  const [manualData, setManualData] = useState({
    documento: '',
    nombres: '',
    celular: '',
    correo: '',
    fechaNacimiento: '',
    fechaLlegada: '',
  });

  const normalizeId = (reserva) => reserva.id || reserva._id || reserva.id_reserva || reserva.reserva_id || null;

  const fetchReservas = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/reservas');
      if (!res.ok) {
        const text = await res.text();
        console.error('Error cargando reservas:', res.status, text);
        return;
      }
      const data = await res.json();
      setReservas(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error al cargar reservas:', err);
    }
  };

  const refreshReservas = async () => {
    if (typeof onReservasUpdated === 'function') {
      await onReservasUpdated();
    } else {
      await fetchReservas();
    }
  };

  useEffect(() => {
    if (parentReservas.length) {
      setReservas(parentReservas);
    } else {
      fetchReservas();
    }
  }, [parentReservas]);

  const updateStatus = async (id, status) => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/reservas/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const text = await response.text();
        console.error('No se pudo actualizar el estado:', response.status, text);
      }
      await refreshReservas();
    } catch (err) {
      console.error('Error actualizando estado:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteReserva = async (id) => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/reservas/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        const text = await response.text();
        console.error('No se pudo eliminar la reserva:', response.status, text);
      }
      await refreshReservas();
    } catch (err) {
      console.error('Error eliminando reserva:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    const eliminar = window.confirm(
      '¿Deseas eliminar esta reserva de la base de datos? Presiona Aceptar para eliminarla o Cancelar para marcarla como cancelada.'
    );
    if (eliminar) {
      await deleteReserva(id);
    } else {
      await updateStatus(id, 'cancelada');
    }
  };

  const handleManualChange = (event) => {
    const { name, value } = event.target;
    setManualData((prev) => ({ ...prev, [name]: value }));
  };

  const handleManualSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    const requiredFields = ['documento', 'nombres', 'celular', 'correo', 'fechaNacimiento', 'fechaLlegada'];
    const missingFields = requiredFields.filter((field) => !manualData[field]);
    if (missingFields.length) {
      alert(`Faltan campos: ${missingFields.join(', ')}`);
      setLoading(false);
      return;
    }

    try {
      const payload = {
        documento: manualData.documento,
        doc: manualData.documento,
        nombres: manualData.nombres,
        nombre: manualData.nombres,
        nombre_completo: manualData.nombres,
        celular: manualData.celular,
        telefono: manualData.celular,
        correo: manualData.correo,
        email: manualData.correo,
        fechaNacimiento: manualData.fechaNacimiento,
        fecha_nacimiento: manualData.fechaNacimiento,
        fechaLlegada: manualData.fechaLlegada,
        fecha_llegada: manualData.fechaLlegada,
        status: 'pendiente',
        estado: 'pendiente',
      };

      console.error('Enviando reserva manual:', payload);
      const response = await fetch('http://localhost:5000/api/reservas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const responseText = await response.text();
      let createdReserva = null;
      try {
        createdReserva = JSON.parse(responseText);
      } catch (_) {
        createdReserva = responseText;
      }

      if (!response.ok) {
        console.error('Error creando reserva manual:', response.status, responseText);
      } else {
        console.error('Reserva manual creada con éxito:', response.status, createdReserva);
        if (createdReserva && typeof createdReserva === 'object') {
          setReservas((prev) => (Array.isArray(prev) ? [...prev, createdReserva] : [createdReserva]));
        }
      }

      setManualData({
        documento: '',
        nombres: '',
        celular: '',
        correo: '',
        fechaNacimiento: '',
        fechaLlegada: '',
      });
      await refreshReservas();
    } catch (err) {
      console.error('Error creando reserva manual:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #d4af37', borderRadius: '8px', backgroundColor: '#141414' }}>
      <h2 style={{ color: '#d4af37' }}>Gestión de Reservas</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #d4af37' }}>
            <th style={{ textAlign: 'left' }}>Nombre</th>
            <th style={{ textAlign: 'left' }}>Celular</th>
            <th style={{ textAlign: 'left' }}>Fecha Llegada</th>
            <th style={{ textAlign: 'left' }}>Estado</th>
            <th style={{ textAlign: 'left' }}>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {reservas.map((reserva, index) => {
            const id = normalizeId(reserva);
            const rowKey = id || index;
            const fecha = reserva.fecha_llegada || reserva.fechaLlegada || reserva.fecha || null;
            const status = (reserva.status || reserva.estado || 'pendiente').toString().toLowerCase();
            return (
              <tr key={rowKey} style={{ borderBottom: '1px solid #333' }}>
                <td>{reserva.nombres || reserva.nombre || '-'}</td>
                <td>{reserva.celular || reserva.telefono || '-'}</td>
                <td>{fecha ? new Date(fecha).toLocaleDateString() : '-'}</td>
                <td style={{ textTransform: 'capitalize' }}>{status}</td>
                <td>
                  <button
                    disabled={loading || status === 'confirmada' || !id}
                    onClick={() => id && updateStatus(id, 'confirmada')}
                    style={{ marginRight: '8px' }}
                  >
                    Confirmar
                  </button>
                  <button disabled={loading || !id} onClick={() => id && handleCancel(id)}>
                    Cancelar
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <section style={{ marginTop: '30px' }}>
        <h3 style={{ color: '#d4af37' }}>Crear reserva manual</h3>
        <form onSubmit={handleManualSubmit} style={{ display: 'grid', gap: '10px', maxWidth: '520px' }}>
          <input
            name="documento"
            value={manualData.documento}
            onChange={handleManualChange}
            placeholder="Documento"
            required
          />
          <input
            name="nombres"
            value={manualData.nombres}
            onChange={handleManualChange}
            placeholder="Nombres"
            required
          />
          <input
            name="celular"
            value={manualData.celular}
            onChange={handleManualChange}
            placeholder="Celular"
            required
          />
          <input
            name="correo"
            type="email"
            value={manualData.correo}
            onChange={handleManualChange}
            placeholder="Correo"
            required
          />
          <label style={{ color: '#fff', display: 'grid', gap: '4px' }}>
            Fecha de nacimiento
            <input
              name="fechaNacimiento"
              type="date"
              value={manualData.fechaNacimiento}
              onChange={handleManualChange}
              required
            />
          </label>
          <label style={{ color: '#fff', display: 'grid', gap: '4px' }}>
            Fecha de llegada
            <input
              name="fechaLlegada"
              type="date"
              value={manualData.fechaLlegada}
              onChange={handleManualChange}
              required
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            style={{ width: '160px', backgroundColor: '#d4af37', border: 'none', padding: '10px', cursor: loading ? 'not-allowed' : 'pointer' }}
          >
            {loading ? 'Guardando...' : 'Crear reserva'}
          </button>
        </form>
      </section>
    </div>
  );
};

export default GestionReservas;
