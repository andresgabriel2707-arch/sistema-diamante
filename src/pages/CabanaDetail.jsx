import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API_URL from '../config/api';

export default function CabanaDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [cabana, setCabana] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [reservaContextoPendiente, setReservaContextoPendiente] = useState(null);

  const [formData, setFormData] = useState({
    documento: '',
    nombres: '',
    celular: '',
    correo: '',
    fechaNacimiento: '',
    fechaLlegada: '',
    fechaSalida: '',
    numeroHuespedes: 1,
    metodoPago: 'TRANSFERENCIA'
  });

  const [noches, setNoches] = useState(0);
  const [totalPagar, setTotalPagar] = useState(0);
  const [errorReserva, setErrorReserva] = useState('');

  useEffect(() => {
    const activeToken = localStorage.getItem('token') || sessionStorage.getItem('token');
    const storedUser = localStorage.getItem('usuario') || sessionStorage.getItem('usuario');
    const storedReserva = sessionStorage.getItem('reserva_context');

    if (activeToken) setToken(activeToken);

    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUsuario(parsed);
        setFormData((prev) => ({
          ...prev,
          documento: parsed.documento || prev.documento,
          nombres: parsed.nombres || prev.nombres,
          celular: parsed.celular || prev.celular,
          correo: parsed.correo || prev.correo,
          fechaNacimiento: parsed.fechaNacimiento ? parsed.fechaNacimiento.split('T')[0] : prev.fechaNacimiento
        }));
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }

    if (storedReserva) {
      try {
        const parsedReserva = JSON.parse(storedReserva);
        if (parsedReserva.path === window.location.pathname && (!parsedReserva.cabanaId || String(parsedReserva.cabanaId) === String(id))) {
          setFormData((prev) => ({ ...prev, ...parsedReserva.data }));
        }
      } catch (error) {
        console.error('Error parsing reserva context:', error);
      }
    }
  }, [id]);

  useEffect(() => {
    const cargarCabana = async () => {
      try {
        const response = await fetch(`${API_URL}/api/cabanas`);
        if (!response.ok) throw new Error('No se pudo cargar la lista de cabañas');
        const data = await response.json();
        const seleccionada = Array.isArray(data) ? data.find((item) => String(item.id) === String(id)) : null;
        if (!seleccionada) {
          throw new Error('Cabaña no encontrada');
        }
        setCabana(seleccionada);
      } catch (error) {
        console.error('Error al cargar cabaña:', error);
      } finally {
        setCargando(false);
      }
    };
    cargarCabana();
  }, [id]);

  useEffect(() => {
    if (!cabana || !formData.fechaLlegada || !formData.fechaSalida) {
      setNoches(0);
      setTotalPagar(0);
      return;
    }

    const inicio = new Date(formData.fechaLlegada);
    const salida = new Date(formData.fechaSalida);
    const diffDias = Math.ceil((salida - inicio) / (1000 * 60 * 60 * 24));

    if (diffDias > 0) {
      setNoches(diffDias);
      setTotalPagar(diffDias * Number(cabana.precio_noche || cabana.precio || 0));
    } else {
      setNoches(0);
      setTotalPagar(0);
    }
  }, [cabana, formData.fechaLlegada, formData.fechaSalida]);

  const handleChange = (event) => {
    const value = event.target.name === 'numeroHuespedes' ? Number(event.target.value) : event.target.value;
    const nextForm = { ...formData, [event.target.name]: value };
    setFormData(nextForm);
    setErrorReserva('');
    sessionStorage.setItem('reserva_context', JSON.stringify({ path: window.location.pathname, data: nextForm }));
  };

  const handleReservaSubmit = async (event) => {
    event.preventDefault();
    setErrorReserva('');

    if (noches <= 0) {
      setErrorReserva('La fecha de salida debe ser posterior a la fecha de llegada.');
      return;
    }

    const activeToken = token || localStorage.getItem('token') || sessionStorage.getItem('token');
    let usuarioActivo = usuario;
    try {
      const usuarioGuardado = localStorage.getItem('usuario') || sessionStorage.getItem('usuario');
      if (usuarioGuardado) usuarioActivo = JSON.parse(usuarioGuardado);
    } catch (error) {
      console.error('No fue posible leer la sesión del cliente:', error);
    }
    const rolActivo = String(
      usuarioActivo?.rol || (usuarioActivo?.documento && usuarioActivo?.correo ? 'cliente' : '')
    ).toLowerCase();
    const esClienteAutenticado = Boolean(activeToken) && rolActivo === 'cliente';
    if (!esClienteAutenticado) {
      const context = {
        documento: formData.documento,
        nombres: formData.nombres,
        celular: formData.celular,
        correo: formData.correo,
        fechaNacimiento: formData.fechaNacimiento,
        fechaLlegada: formData.fechaLlegada,
        fechaSalida: formData.fechaSalida,
        numeroHuespedes: formData.numeroHuespedes,
        metodoPago: formData.metodoPago
      };
      const reservaContexto = { path: window.location.pathname, cabanaId: cabana.id, data: context };
      sessionStorage.setItem('destino_reserva', window.location.pathname);
      sessionStorage.setItem('reserva_context', JSON.stringify(reservaContexto));
      setReservaContextoPendiente(reservaContexto);
      setShowAuthModal(true);
      return;
    }

    try {
      const payload = {
        documento: formData.documento,
        nombres: formData.nombres,
        celular: formData.celular,
        correo: formData.correo,
        fecha_nacimiento: formData.fechaNacimiento,
        fecha_llegada: formData.fechaLlegada,
        fecha_salida: formData.fechaSalida,
        cabana_id: cabana.id,
        total_pagar: totalPagar,
        numero_huespedes: formData.numeroHuespedes,
        metodo_pago: formData.metodoPago,
        estado: 'pendiente_pago'
      };

      const response = await fetch(`${API_URL}/api/reservas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${activeToken}`
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (response.ok) {
        sessionStorage.removeItem('reserva_context');
        navigate('/mis-reservas');
      } else {
        setErrorReserva(data.error || 'No se pudo guardar la reserva.');
      }
    } catch (error) {
      console.error('Error al crear reserva:', error);
      setErrorReserva('Error de conexión con el servidor.');
    }
  };

  if (cargando) {
    return <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>Cargando la cabaña...</div>;
  }

  if (!cabana) {
    return <div style={{ color: '#fff', padding: '40px', textAlign: 'center' }}>Cabaña no encontrada.</div>;
  }

  return (
    <div style={{ padding: '30px', color: '#fff', maxWidth: '850px', margin: '0 auto' }}>
      <h2 style={{ color: '#d4af37', marginBottom: '15px', fontSize: '2rem' }}>{cabana.nombre}</h2>

      {(cabana.imagen_url || (cabana.imagenes && cabana.imagenes.length > 0) || cabana.imagen) && (
        <div style={{ width: '100%', height: '360px', borderRadius: '12px', overflow: 'hidden', marginBottom: '20px', border: '1px solid #d4af37', backgroundColor: '#111' }}>
          <img
            src={cabana.imagen_url || cabana.imagen || (cabana.imagenes && cabana.imagenes.length ? cabana.imagenes[0] : 'https://via.placeholder.com/800x360?text=Sin+imagen')}
            alt={cabana.nombre}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>
      )}

      <p style={{ fontSize: '1.1rem', lineHeight: '1.6', color: '#ccc', marginBottom: '15px' }}>{cabana.descripcion}</p>
      <p style={{ fontSize: '1.3rem', color: '#d4af37', fontWeight: 'bold' }}>
        Precio por noche: ${Number(cabana.precio_noche || cabana.precio || 0).toLocaleString()}
      </p>

      <form onSubmit={handleReservaSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '25px', backgroundColor: '#141414', padding: '25px', borderRadius: '12px', border: '1px solid #333' }}>
        <h3 style={{ color: '#d4af37', margin: '0 0 10px 0', borderBottom: '1px solid #333', paddingBottom: '10px' }}>📅 Completa tu Reserva</h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div>
            <label style={{ fontSize: '0.85rem', color: '#aaa' }}>Documento:</label>
            <input type="text" name="documento" value={formData.documento} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', color: '#aaa' }}>Nombres completos:</label>
            <input type="text" name="nombres" value={formData.nombres} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', color: '#aaa' }}>Celular de contacto:</label>
            <input type="text" name="celular" value={formData.celular} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', color: '#aaa' }}>Correo electrónico:</label>
            <input type="email" name="correo" value={formData.correo} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', color: '#aaa' }}>Fecha de Nacimiento:</label>
            <input type="date" name="fechaNacimiento" value={formData.fechaNacimiento} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', color: '#aaa' }}>Número de huéspedes:</label>
            <input type="number" name="numeroHuespedes" min="1" max={cabana.capacidad} value={formData.numeroHuespedes} onChange={handleChange} required style={inputStyle} />
            <small style={{ color: '#aaa' }}>Máximo: {cabana.capacidad} huéspedes.</small>
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', color: '#d4af37', fontWeight: 'bold' }}>Fecha de Llegada (Check-in):</label>
            <input type="date" name="fechaLlegada" value={formData.fechaLlegada} onChange={handleChange} required style={inputStyle} />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', color: '#d4af37', fontWeight: 'bold' }}>Fecha de Salida (Check-out):</label>
            <input type="date" name="fechaSalida" value={formData.fechaSalida} onChange={handleChange} required style={inputStyle} />
          </div>
        </div>

        {noches > 0 && (
          <div style={{ marginTop: '10px', backgroundColor: '#1e1e1e', padding: '15px', borderRadius: '8px', border: '1px solid #d4af37', display: 'grid', gap: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Noches a hospedar:</span>
              <strong style={{ color: '#d4af37' }}>{noches}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Total a pagar:</span>
              <strong style={{ color: '#4ade80' }}>${totalPagar.toLocaleString()}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Depósito mínimo (50%):</span>
              <strong style={{ color: '#60a5fa' }}>${Number((totalPagar * 0.5).toFixed(2)).toLocaleString()}</strong>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gap: '15px' }}>
          <label style={{ fontSize: '0.85rem', color: '#aaa' }}>
            Método de pago:
            <select name="metodoPago" value={formData.metodoPago} onChange={handleChange} style={{ ...inputStyle, marginTop: '6px' }}>
              <option value="TRANSFERENCIA">Transferencia</option>
              <option value="EFECTIVO">Efectivo</option>
            </select>
          </label>
        </div>

        {errorReserva && <div style={{ color: '#ffb703', backgroundColor: '#2a1f00', padding: '12px', borderRadius: '8px' }}>{errorReserva}</div>}

        <button type="submit" style={{ padding: '12px', backgroundColor: '#d4af37', color: '#000', border: 'none', borderRadius: '6px', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer', marginTop: '10px' }}>
          Confirmar Reserva
        </button>
      </form>

      {showAuthModal && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ width: '100%', maxWidth: '460px', backgroundColor: '#121212', borderRadius: '16px', padding: '24px', border: '1px solid #d4af37' }}>
            <h3 style={{ color: '#d4af37', marginBottom: '14px' }}>Inicia sesión o regístrate para reservar</h3>
            <p style={{ color: '#ccc', marginBottom: '20px' }}>
              Para realizar una reserva necesitas crear una cuenta o iniciar sesión. Esto nos permite gestionar tus reservas, pagos y confirmaciones. No perderás los datos que ya diligenciaste ni la cabaña seleccionada.
            </p>
            <p style={{ color: '#d4af37', fontSize: '0.9rem', marginBottom: '20px' }}>
              Elige una opción para continuar; tus datos ya fueron guardados y aparecerán en el registro.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  navigate('/login-cliente', { state: { mode: 'login', reservaContexto: reservaContextoPendiente } });
                }}
                style={{ flex: 1, backgroundColor: '#d4af37', border: 'none', color: '#000', padding: '12px 16px', borderRadius: '10px', cursor: 'pointer', fontWeight: '700' }}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  navigate('/login-cliente', { state: { mode: 'register', reservaContexto: reservaContextoPendiente } });
                }}
                style={{ flex: 1, backgroundColor: '#1f1f1f', border: '1px solid #d4af37', color: '#d4af37', padding: '12px 16px', borderRadius: '10px', cursor: 'pointer', fontWeight: '700' }}
              >
                Registrarme
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowAuthModal(false)}
              style={{ marginTop: '16px', background: 'transparent', border: 'none', color: '#aaa', cursor: 'pointer', textDecoration: 'underline' }}
            >
              Volver a la reserva
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const inputStyle = {
  width: '100%',
  padding: '10px',
  background: '#222',
  border: '1px solid #444',
  color: '#fff',
  borderRadius: '5px',
  marginTop: '4px',
  boxSizing: 'border-box'
};
