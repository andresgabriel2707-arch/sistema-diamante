import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import API_URL from '../config/api';

const LoginCliente = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [esRegistro, setEsRegistro] = useState(location.state?.mode === 'register');
  const [mensajeError, setMensajeError] = useState('');
  const [formData, setFormData] = useState({
    documento: '',
    nombres: '',
    celular: '',
    correo: '',
    password: '',
    fechaNacimiento: '',
  });

  useEffect(() => {
    if (location.state?.mode) {
      setEsRegistro(location.state.mode === 'register');
    }

    try {
      if (location.state?.reservaContexto) {
        sessionStorage.setItem('reserva_context', JSON.stringify(location.state.reservaContexto));
        sessionStorage.setItem('destino_reserva', location.state.reservaContexto.path);
      }
      const contextoGuardado = location.state?.reservaContexto
        ? JSON.stringify(location.state.reservaContexto)
        : sessionStorage.getItem('reserva_context');
      if (!contextoGuardado) return;
      const { data } = JSON.parse(contextoGuardado);
      if (!data) return;
      setFormData((actual) => ({
        ...actual,
        documento: data.documento || actual.documento,
        nombres: data.nombres || actual.nombres,
        celular: data.celular || actual.celular,
        correo: data.correo || actual.correo,
        fechaNacimiento: data.fechaNacimiento || actual.fechaNacimiento,
      }));
    } catch (error) {
      console.error('No fue posible recuperar el contexto de la reserva:', error);
    }
  }, [location.state]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Función para guardar sesión, avisar al Navbar y redirigir
  const guardarSesionYRedirigir = (token, usuarioData) => {
    const usuarioCliente = { ...usuarioData, rol: 'cliente' };
    // 1. Guardar datos en el storage con la clave 'usuario' que busca App.js
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuarioCliente));
    sessionStorage.setItem('token', token);
    sessionStorage.setItem('usuario', JSON.stringify(usuarioCliente));

    // 2. Disparar el evento global para que el Navbar actualice el nombre de inmediato
    window.dispatchEvent(new Event('auth-change'));

    // 3. Redirigir al flujo pendiente o al inicio
    const destinoPendiente = location.state?.reservaContexto?.path || sessionStorage.getItem('destino_reserva');
    if (destinoPendiente) {
      sessionStorage.removeItem('destino_reserva');
      navigate(destinoPendiente);
    } else {
      navigate('/');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensajeError('');

    if (esRegistro) {
      try {
        const res = await fetch(`${API_URL}/api/auth/register-cliente`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        if (res.ok) {
          const data = await res.json();
          const token = data.token;
          const usuario = data.usuario;
          if (!token || !usuario) {
            setMensajeError('El servidor no devolvió una sesión válida.');
            return;
          }
          guardarSesionYRedirigir(token, usuario);
        } else {
          const data = await res.json().catch(() => ({}));
          setMensajeError(data.error || 'No fue posible registrar la cuenta. Revisa los datos.');
        }
      } catch (err) {
        setMensajeError('No fue posible conectar con el servidor. Verifica que el backend esté iniciado.');
      }
    } else {
      try {
        const res = await fetch(`${API_URL}/api/auth/login-cliente`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ correo: formData.correo, password: formData.password }),
        });

        if (res.ok) {
          const data = await res.json();
          guardarSesionYRedirigir(data.token, data.usuario);
        } else {
          setMensajeError('Correo o contraseña incorrectos.');
        }
      } catch (err) {
        setMensajeError('Error de conexión con el servidor.');
      }
    }
  };

  return (
    <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div style={{ background: '#141414', border: '1px solid #d4af37', borderRadius: '12px', padding: '30px', width: '100%', maxWidth: '420px', color: '#fff' }}>
        
        {/* Selector Login / Registro */}
        <div style={{ display: 'flex', marginBottom: '20px', borderBottom: '1px solid #333' }}>
          <button
            type="button"
            onClick={() => { setEsRegistro(false); setMensajeError(''); }}
            style={{ flex: 1, padding: '10px', background: 'none', border: 'none', color: !esRegistro ? '#d4af37' : '#888', borderBottom: !esRegistro ? '2px solid #d4af37' : 'none', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Iniciar Sesión
          </button>
          <button
            type="button"
            onClick={() => { setEsRegistro(true); setMensajeError(''); }}
            style={{ flex: 1, padding: '10px', background: 'none', border: 'none', color: esRegistro ? '#d4af37' : '#888', borderBottom: esRegistro ? '2px solid #d4af37' : 'none', fontWeight: 'bold', cursor: 'pointer' }}
          >
            Crear Cuenta
          </button>
        </div>

        <h2 style={{ color: '#d4af37', marginTop: 0, textAlign: 'center' }}>
          {esRegistro ? 'Registro de Huésped' : 'Ingreso de Clientes'}
        </h2>

        {mensajeError && (
          <div style={{ background: '#3d0000', color: '#ff8888', padding: '10px', borderRadius: '4px', marginBottom: '15px', fontSize: '14px', textAlign: 'center' }}>
            {mensajeError}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {esRegistro && (
            <>
              <input name="documento" placeholder="Número de Documento" value={formData.documento} onChange={handleChange} required style={{ padding: '10px', background: '#222', border: '1px solid #444', color: '#fff', borderRadius: '4px' }} />
              <input name="nombres" placeholder="Nombres Completos" value={formData.nombres} onChange={handleChange} required style={{ padding: '10px', background: '#222', border: '1px solid #444', color: '#fff', borderRadius: '4px' }} />
              <input name="celular" type="tel" placeholder="Número de Celular" value={formData.celular} onChange={handleChange} required style={{ padding: '10px', background: '#222', border: '1px solid #444', color: '#fff', borderRadius: '4px' }} />
              <label style={{ fontSize: '12px', color: '#aaa' }}>
                Fecha de nacimiento
                <input name="fechaNacimiento" type="date" value={formData.fechaNacimiento} onChange={handleChange} required style={{ width: '100%', padding: '10px', background: '#222', border: '1px solid #444', color: '#fff', borderRadius: '4px', marginTop: '4px' }} />
              </label>
            </>
          )}

          <input name="correo" type="email" placeholder="Correo electrónico" value={formData.correo} onChange={handleChange} required style={{ padding: '10px', background: '#222', border: '1px solid #444', color: '#fff', borderRadius: '4px' }} />
          <input name="password" type="password" placeholder="Contraseña" value={formData.password} onChange={handleChange} required style={{ padding: '10px', background: '#222', border: '1px solid #444', color: '#fff', borderRadius: '4px' }} />

          <button type="submit" style={{ backgroundColor: '#d4af37', color: '#000', fontWeight: 'bold', padding: '12px', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: '10px' }}>
            {esRegistro ? 'Registrarme' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginCliente;
