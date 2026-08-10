import React, { useState, useEffect } from 'react';
import API_URL from '../../config/api';

export default function CrearReservaAdmin({ onReservaCreada }) {
  const [cabanas, setCabanas] = useState([]);
  const [cabanaId, setCabanaId] = useState('');
  const [cabanaSeleccionada, setCabanaSeleccionada] = useState(null);

  const [clienteForm, setClienteForm] = useState({
    documento: '',
    nombres: '',
    celular: '',
    correo: '',
    fechaNacimiento: ''
  });

  const [fechas, setFechas] = useState({
    fechaLlegada: '',
    fechaSalida: ''
  });

  const [numeroHuespedes, setNumeroHuespedes] = useState(2);
  const [noches, setNoches] = useState(0);
  const [totalPagar, setTotalPagar] = useState(0);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    const cargarCabanas = async () => {
      try {
        const res = await fetch(`${API_URL}/api/cabanas`);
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

  useEffect(() => {
    if (fechas.fechaLlegada && fechas.fechaSalida && cabanaSeleccionada) {
      const inicio = new Date(fechas.fechaLlegada);
      const fin = new Date(fechas.fechaSalida);
      const diffTime = fin - inicio;
      const diffDias = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDias > 0) {
        setNoches(diffDias);
        setTotalPagar(
  diffDias * Number(cabanaSeleccionada.precio_noche || cabanaSeleccionada.precio)
      );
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

  const handleSubmitManual = async (e) => {
    e.preventDefault();

    if (!cabanaSeleccionada) {
      alert('⚠️ Por favor selecciona una cabaña.');
      return;
    }

    if (noches <= 0) {
      alert('⚠️ La fecha de salida debe ser posterior a la fecha de llegada.');
      return;
    }

    setCargando(true);

    try {
      // 1. Validar si la cabaña ya está ocupada en esas fechas
     const resCheck = await fetch(`${API_URL}/api/reservas`);
      if (resCheck.ok) {
        const reservasExistentes = await resCheck.json();
        const listaReservas = Array.isArray(reservasExistentes) 
          ? reservasExistentes 
          : reservasExistentes.reservas || [];

        const hayCruce = listaReservas.some((res) => {
          if (res.cabana_id !== cabanaSeleccionada.id) return false;

          const resLlegada = new Date(res.fechaLlegada || res.fecha_llegada);
          const resSalida = new Date(res.fechaSalida || res.fecha_salida);
          const nuevaLlegada = new Date(fechas.fechaLlegada);
          const nuevaSalida = new Date(fechas.fechaSalida);

          return nuevaLlegada < resSalida && nuevaSalida > resLlegada;
        });

        if (hayCruce) {
          alert(`❌ La ${cabanaSeleccionada.nombre} ya está reservada en las fechas seleccionadas.`);
          setCargando(false);
          return;
        }
      }

      // 2. Crear la Reserva directamente con los datos de cliente y reserva
      const token = sessionStorage.getItem('token') || localStorage.getItem('token');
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
      const resReserva = await fetch(`${API_URL}/api/reservas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payloadReserva)
      });

      if (resReserva.ok) {
        alert('✅ Reserva manual creada con éxito y cliente registrado.');
        
        setCabanaId('');
        setClienteForm({ documento: '', nombres: '', celular: '', correo: '', fechaNacimiento: '' });
        setFechas({ fechaLlegada: '', fechaSalida: '' });

        if (onReservaCreada) onReservaCreada();
      } else {
        const errData = await resReserva.json();
        alert(`❌ Error al crear reserva: ${errData.error || 'Error en el servidor'}`);
      }

    } catch (err) {
      console.error(err);
      alert('❌ Error de conexión al procesar la reserva manual.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#141414', border: '1px solid #d4af37', borderRadius: '12px', padding: '25px', color: '#fff', maxWidth: '800px', margin: '0 auto' }}>
      <h3 style={{ color: '#d4af37', marginTop: 0, borderBottom: '1px solid #333', paddingBottom: '10px' }}>
        ➕ Crear Reserva Manual (Admin)
      </h3>

      <form onSubmit={handleSubmitManual} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Selección de Cabaña */}
        <div>
          <label style={{ display: 'block', color: '#d4af37', marginBottom: '6px', fontWeight: 'bold' }}>
            1. Seleccionar Cabaña:
          </label>
          <select value={cabanaId} onChange={(e) => setCabanaId(e.target.value)} required style={inputStyle}>
            <option value="">-- Selecciona una cabaña --</option>
            {cabanas.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre} - ${Number(c.precio_noche || c.precio || 0).toLocaleString()} / noche
              </option>
            ))}
          </select>
        </div>

        {/* Datos del Cliente */}
        <div>
          <label style={{ display: 'block', color: '#d4af37', marginBottom: '8px', fontWeight: 'bold' }}>
            2. Datos del Cliente (Creación Automática):
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <input type="text" name="documento" placeholder="Documento ID" value={clienteForm.documento} onChange={handleClienteChange} required style={inputStyle} />
            <input type="text" name="nombres" placeholder="Nombres Completos" value={clienteForm.nombres} onChange={handleClienteChange} required style={inputStyle} />
            <input type="text" name="celular" placeholder="Celular" value={clienteForm.celular} onChange={handleClienteChange} required style={inputStyle} />
            <input type="email" name="correo" placeholder="Correo Electrónico" value={clienteForm.correo} onChange={handleClienteChange} required style={inputStyle} />
            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ fontSize: '0.8rem', color: '#aaa', display: 'block' }}>Fecha de Nacimiento:</label>
              <input type="date" name="fechaNacimiento" value={clienteForm.fechaNacimiento} onChange={handleClienteChange} required style={inputStyle} />
            </div>
          </div>
        </div>

        {/* Fechas */}
        <div>
          <label style={{ display: 'block', color: '#d4af37', marginBottom: '8px', fontWeight: 'bold' }}>
            3. Fechas de Hospedaje:
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: '#aaa', display: 'block' }}>Fecha Llegada:</label>
              <input type="date" name="fechaLlegada" value={fechas.fechaLlegada} onChange={handleFechasChange} required style={inputStyle} />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: '#aaa', display: 'block' }}>Fecha Salida:</label>
              <input type="date" name="fechaSalida" value={fechas.fechaSalida} onChange={handleFechasChange} required style={inputStyle} />
            </div>
          </div>
        </div>

        {/* Resumen */}
        <div>
  <label
    style={{
      display: 'block',
      color: '#d4af37',
      marginBottom: '8px',
      fontWeight: 'bold'
    }}
  >
    4. Número de Huéspedes:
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
        {noches > 0 && cabanaSeleccionada && (
          <div style={{ backgroundColor: '#1e1e1e', border: '1px solid #d4af37', padding: '15px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ color: '#aaa', fontSize: '0.9rem' }}>Cabaña: </span>
              <strong style={{ color: '#fff' }}>{cabanaSeleccionada.nombre}</strong> <br />
              <span style={{ color: '#aaa', fontSize: '0.9rem' }}>Duración: </span>
              <strong style={{ color: '#d4af37' }}>{noches} noche(s)</strong>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ color: '#aaa', fontSize: '0.85rem' }}>Total a cobrar:</span>
              <div style={{ fontSize: '1.4rem', color: '#4ade80', fontWeight: 'bold' }}>
                ${totalPagar.toLocaleString()}
              </div>
            </div>
          </div>
        )}

        <button 
          type="submit" 
          disabled={cargando}
          style={{ 
            padding: '12px', 
            backgroundColor: cargando ? '#555' : '#d4af37', 
            color: '#000', 
            border: 'none', 
            borderRadius: '6px', 
            fontWeight: 'bold', 
            fontSize: '1rem', 
            cursor: cargando ? 'not-allowed' : 'pointer',
            marginTop: '10px'
          }}
        >
          {cargando ? 'Procesando...' : 'Guardar Reserva Manual y Crear Cliente'}
        </button>
      </form>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '10px',
  backgroundColor: '#222',
  border: '1px solid #444',
  color: '#fff',
  borderRadius: '5px',
  boxSizing: 'border-box',
  marginTop: '4px'
};