import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const GestionReservas = ({ reservas, onReservasUpdated }) => {
  const [reservasCargadas, setReservasCargadas] = useState([]);
  const [cabanas, setCabanas] = useState([]);
  const [cabanaId, setCabanaId] = useState('');
  const [cabanaSeleccionada, setCabanaSeleccionada] = useState(null);

  // Formulario del cliente
  const [clienteForm, setClienteForm] = useState({
    documento: '',
    nombres: '',
    celular: '',
    correo: '',
    fechaNacimiento: ''
  });

  // Fechas de hospedaje
  const [fechas, setFechas] = useState({
    fechaLlegada: '',
    fechaSalida: ''
  });

  const [numeroHuespedes, setNumeroHuespedes] = useState(2);

  const [noches, setNoches] = useState(0);
  const [totalPagar, setTotalPagar] = useState(0);
  const [cargando, setCargando] = useState(false);

  const reservasMostradas = reservas?.length ? reservas : reservasCargadas;

  const cargarReservas = async () => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const res = await fetch('http://localhost:5000/api/reservas', {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    if (!res.ok) throw new Error('No se pudieron cargar las reservas');
    const data = await res.json();
    setReservasCargadas(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    cargarReservas().catch((error) => console.error(error));
  }, []);

  useEffect(() => {
    const cargarCabanas = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/cabanas');
        if (!res.ok) throw new Error('Error al cargar cabañas');
        const data = await res.json();
        setCabanas(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error('Error al obtener cabañas:', error);
      }
    };

    cargarCabanas();
  }, []);

  useEffect(() => {
    if (cabanaId && cabanas.length) {
      const encontrada = cabanas.find((c) => Number(c.id) === Number(cabanaId));
      setCabanaSeleccionada(encontrada || null);
    } else {
      setCabanaSeleccionada(null);
    }
  }, [cabanaId, cabanas]);

  // Cálculo de noches y total a pagar
  useEffect(() => {
    if (fechas.fechaLlegada && fechas.fechaSalida && cabanaSeleccionada) {
      const inicio = new Date(fechas.fechaLlegada);
      const fin = new Date(fechas.fechaSalida);
      const diffTime = fin - inicio;
      const diffDias = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDias > 0) {
        setNoches(diffDias);
        setTotalPagar(diffDias * Number(cabanaSeleccionada.precio_noche || cabanaSeleccionada.precio || 0));
      } else {
        setNoches(0);
        setTotalPagar(0);
      }
    } else {
      setNoches(0);
      setTotalPagar(0);
    }
  }, [fechas.fechaLlegada, fechas.fechaSalida, cabanaSeleccionada]);

  const handleClienteChange = (e) => {
    setClienteForm({ ...clienteForm, [e.target.name]: e.target.value });
  };

  const handleFechasChange = (e) => {
    setFechas({ ...fechas, [e.target.name]: e.target.value });
  };

  // Cambio de estado de reservas existentes (Confirmar/Cancelar)
  const eliminarReserva = async (id) => {
    try {
      const token = sessionStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/reservas/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        }
      });

      if (res.ok) {
        if (onReservasUpdated) onReservasUpdated();
      } else {
        alert('Error al eliminar la reserva');
      }
    } catch (err) {
      console.error(err);
      alert('Error de conexión al eliminar la reserva');
    }
  };

  // Crear Reserva Manual + Cliente
  const handleSubmitManual = async (e) => {
    e.preventDefault();

    if (!cabanaSeleccionada) {
      alert('⚠️ Selecciona una cabaña para la reserva.');
      return;
    }

    if (noches <= 0) {
      alert('⚠️ La fecha de salida debe ser posterior a la fecha de llegada.');
      return;
    }

    setCargando(true);

    try {
      // 1. Validar cruce de fechas (Protegido con doble nomenclatura)
      const hayCruce = reservasMostradas.some((res) => {
        const resCabanaId = res.cabana_id || res.cabanaId;
        if (Number(resCabanaId) !== Number(cabanaSeleccionada.id) || res.estado === 'Cancelada') return false;

        const resLlegada = new Date(res.fechaLlegada || res.fecha_llegada);
        const resSalida = new Date(res.fechaSalida || res.fecha_salida);
        const nuevaLlegada = new Date(fechas.fechaLlegada);
        const nuevaSalida = new Date(fechas.fechaSalida);

        return nuevaLlegada < resSalida && nuevaSalida > resLlegada;
      });

      if (hayCruce) {
        alert(`❌ La ${cabanaSeleccionada.nombre} ya está reservada en ese rango de fechas.`);
        setCargando(false);
        return;
      }

      // 2. Crear la reserva manual. El administrador no necesita crear una cuenta de cliente.
     const payloadReserva = {
      documento: clienteForm.documento,
      nombres: clienteForm.nombres,
      celular: clienteForm.celular,
      correo: clienteForm.correo,
      fecha_nacimiento: clienteForm.fechaNacimiento,
      fecha_llegada: fechas.fechaLlegada,
      fecha_salida: fechas.fechaSalida,
      cabana_id: Number(cabanaSeleccionada.id),
      numero_huespedes: Number(numeroHuespedes),
      total_pagar: totalPagar,
      origen: 'manual_admin'
};

      const resReserva = await fetch('http://localhost:5000/api/reservas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token') || sessionStorage.getItem('token')}`
        },
        body: JSON.stringify(payloadReserva)
      });

      if (resReserva.ok) {
        alert('✅ Reserva manual creada con éxito y cliente registrado.');

        // Limpiar formulario
        setCabanaId('');
        setClienteForm({ documento: '', nombres: '', celular: '', correo: '', fechaNacimiento: '' });
        setFechas({ fechaLlegada: '', fechaSalida: '' });

        await cargarReservas();
        if (onReservasUpdated) onReservasUpdated();
      } else {
        const errData = await resReserva.json();
        alert(`❌ Error al crear reserva: ${errData.error || 'Error en servidor'}`);
      }
    } catch (err) {
      console.error(err);
      alert('❌ Error de conexión al crear reserva manual.');
    } finally {
      setCargando(false);
    }
  };

  // Función robusta para formatear fechas sin importar si vienen con 'T', hora o formato vacíos
  const formatearFecha = (f) => {
    if (!f || f === 'N/A' || f === 'undefined') return 'N/A';
    return String(f).split('T')[0];
  };

  return (
    <div style={{ backgroundColor: '#111', padding: '20px', borderRadius: '10px', border: '1px solid #333' }}>
      <h2 style={{ color: '#d4af37', marginTop: 0, marginBottom: '20px' }}>GESTIÓN DE RESERVAS</h2>

      {/* TABLA DE RESERVAS */}
      <div style={{ overflowX: 'auto', marginBottom: '35px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #d4af37', color: '#d4af37' }}>
              <th style={{ padding: '10px' }}>Nombre</th>
              <th style={{ padding: '10px' }}>Celular</th>
              <th style={{ padding: '10px' }}>Fecha Llegada</th>
              <th style={{ padding: '10px' }}>Fecha Salida</th>
              <th style={{ padding: '10px' }}>Estado</th>
              <th style={{ padding: '10px' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {reservasMostradas.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ padding: '15px', textAlign: 'center', color: '#aaa' }}>
                  No hay reservas registradas.
                </td>
              </tr>
            ) : (
              reservasMostradas.map((r, idx) => (
                <tr key={r.id || idx} style={{ borderBottom: '1px solid #222' }}>
                  <td style={{ padding: '10px' }}>{r.nombres || r.huesped || 'N/A'}</td>
                  <td style={{ padding: '10px' }}>{r.celular || 'N/A'}</td>
                  <td style={{ padding: '10px' }}>{formatearFecha(r.fechaLlegada || r.fecha_llegada)}</td>
                  {/* 👇 Blindado para leer tanto fechaSalida como fecha_salida */}
                  <td style={{ padding: '10px' }}>{formatearFecha(r.fechaSalida || r.fecha_salida)}</td>
                  <td style={{ padding: '10px', color: r.estado === 'Confirmada' ? '#4ade80' : '#eab308' }}>
                    {r.estado || 'Pendiente'}
                  </td>
                  <td style={{ padding: '10px' }}>
                    {r.estado === 'pendiente_validacion' && (
                      <Link to="/admin/pagos" style={{ color: '#d4af37', marginRight: '10px', fontWeight: '700' }}>
                        Validar pago
                      </Link>
                    )}
                    <button
                      onClick={() => eliminarReserva(r.id)}
                      style={{ padding: '6px 12px', cursor: 'pointer', backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px' }}
                      type="button"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* FORMULARIO MEJORADO: CREAR RESERVA MANUAL */}
      <div style={{ backgroundColor: '#181818', border: '1px solid #d4af37', padding: '20px', borderRadius: '8px', maxWidth: '650px' }}>
        <h3 style={{ color: '#d4af37', marginTop: 0, marginBottom: '15px' }}>➕ Crear reserva manual</h3>

        <form onSubmit={handleSubmitManual} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          {/* 1. SELECCIONAR CABAÑA */}
          <div>
            <label style={{ color: '#d4af37', fontSize: '0.85rem', fontWeight: 'bold' }}>1. Cabaña:</label>
            <select value={cabanaId} onChange={(e) => setCabanaId(e.target.value)} required style={inputStyle}>
              <option value="">-- Selecciona una cabaña --</option>
              {cabanas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} (${Number(c.precio_noche || c.precio || 0).toLocaleString()} / noche)
                </option>
              ))}
            </select>
          </div>

          {/* 2. DATOS DEL CLIENTE */}
          <div>
            <label style={{ color: '#d4af37', fontSize: '0.85rem', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>
              2. Datos del Cliente:
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <input type="text" name="documento" placeholder="Documento ID" value={clienteForm.documento} onChange={handleClienteChange} required style={inputStyle} />
              <input type="text" name="nombres" placeholder="Nombres completos" value={clienteForm.nombres} onChange={handleClienteChange} required style={inputStyle} />
              <input type="text" name="celular" placeholder="Celular" value={clienteForm.celular} onChange={handleClienteChange} required style={inputStyle} />
              <input type="email" name="correo" placeholder="Correo electrónico" value={clienteForm.correo} onChange={handleClienteChange} required style={inputStyle} />
              <div style={{ gridColumn: 'span 2' }}>
                <span style={{ fontSize: '0.75rem', color: '#aaa' }}>Fecha de nacimiento:</span>
                <input type="date" name="fechaNacimiento" value={clienteForm.fechaNacimiento} onChange={handleClienteChange} required style={inputStyle} />
              </div>
            </div>
          </div>
        {/* Número de huéspedes */}
   <div>
  <label style={{ color: '#d4af37', fontSize: '0.85rem', fontWeight: 'bold', display: 'block', marginBottom: '6px' }}>
    Número de huéspedes:
  </label>

  <input
    type="number"
    min="1"
    max={cabanaSeleccionada?.capacidad || 4}
    value={numeroHuespedes}
    onChange={(e) => setNumeroHuespedes(Number(e.target.value))}
    style={inputStyle}
     required
  />
        </div>
          {/* 3. FECHAS DE HOSPEDAJE */}
          <div>
            <label style={{ color: '#d4af37', fontSize: '0.85rem', fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>
              3. Fechas:
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#aaa' }}>Fecha de llegada:</span>
                <input type="date" name="fechaLlegada" value={fechas.fechaLlegada} onChange={handleFechasChange} required style={inputStyle} />
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#aaa' }}>Fecha de salida:</span>
                <input type="date" name="fechaSalida" value={fechas.fechaSalida} onChange={handleFechasChange} required style={inputStyle} />
              </div>
            </div>
          </div>

          {/* CÁLCULO DE TOTAL */}
          {noches > 0 && cabanaSeleccionada && (
            <div style={{ backgroundColor: '#222', padding: '10px 15px', borderRadius: '5px', border: '1px solid #d4af37', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.85rem' }}>Noches: <strong style={{ color: '#d4af37' }}>{noches}</strong></span>
              <span style={{ fontSize: '1rem' }}>Total: <strong style={{ color: '#4ade80' }}>${totalPagar.toLocaleString()}</strong></span>
            </div>
          )}

          <button
            type="submit"
            disabled={cargando}
            style={{
              padding: '10px',
              backgroundColor: cargando ? '#555' : '#d4af37',
              color: '#000',
              border: 'none',
              borderRadius: '5px',
              fontWeight: 'bold',
              cursor: cargando ? 'not-allowed' : 'pointer',
              marginTop: '5px'
            }}
          >
            {cargando ? 'Guardando...' : 'Crear reserva'}
          </button>
        </form>
      </div>
    </div>
  );
};

const inputStyle = {
  width: '100%',
  padding: '8px',
  backgroundColor: '#222',
  border: '1px solid #444',
  color: '#fff',
  borderRadius: '4px',
  boxSizing: 'border-box',
  marginTop: '2px'
};

export default GestionReservas;
