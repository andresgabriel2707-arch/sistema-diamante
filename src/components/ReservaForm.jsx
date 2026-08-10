import React, { useState } from 'react';
import { toast, Toaster } from 'react-hot-toast';
import API_URL from '../config/api';

const PRECIO_NOCHE = 200000;

const ReservaForm = () => {
  const [formData, setFormData] = useState({
    documento: '',
    nombres: '',
    celular: '',
    correo: '',
    fechaNacimiento: '',
    fechaLlegada: '',
    fechaSalida: '',
  });
  const [loading, setLoading] = useState(false);

  // Cálculo de noches y total en tiempo real
  const calcularReserva = () => {
    if (!formData.fechaLlegada || !formData.fechaSalida) return { noches: 0, total: 0 };
    const inicio = new Date(formData.fechaLlegada);
    const fin = new Date(formData.fechaSalida);
    const diffMs = fin.getTime() - inicio.getTime();
    const noches = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    return {
      noches: noches > 0 ? noches : 0,
      total: noches > 0 ? noches * PRECIO_NOCHE : 0,
    };
  };

  const detalles = calcularReserva();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Verificación de Autenticación Obligatoria
    const token = sessionStorage.getItem('token');
    if (!token) {
      toast.error('Debes iniciar sesión o registrarte para realizar una reserva.');
      // Opcional: redirigir si usas react-router-dom -> window.location.href = '/login';
      return;
    }

    // 2. Validación de fechas
    if (detalles.noches <= 0) {
      toast.error('La fecha de salida debe ser posterior a la fecha de llegada.');
      return;
    }

    // 3. Validación de campos obligatorios
    const required = ['documento', 'nombres', 'celular', 'correo', 'fechaNacimiento', 'fechaLlegada', 'fechaSalida'];
    const missing = required.filter((key) => !formData[key]);
    if (missing.length > 0) {
      toast.error(`Faltan campos: ${missing.join(', ')}`);
      return;
    }

    setLoading(true);

    try {
      const payload = {
        documento: formData.documento,
        doc: formData.documento,

        nombres: formData.nombres,
        nombre: formData.nombres,
        nombre_completo: formData.nombres,

        celular: formData.celular,
        telefono: formData.celular,

        correo: formData.correo,
        email: formData.correo,

        fechaNacimiento: formData.fechaNacimiento,
        fecha_nacimiento: formData.fechaNacimiento,

        fechaLlegada: formData.fechaLlegada,
        fecha_llegada: formData.fechaLlegada,

        fechaSalida: formData.fechaSalida,
        fecha_salida: formData.fechaSalida,

        noches: detalles.noches,
        precio_noche: PRECIO_NOCHE,
        total_pago: detalles.total,
        total: detalles.total,

        status: 'pendiente',
        estado: 'pendiente',
      };

     const response = await fetch(`${API_URL}/api/reservas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`, // 👈 Token de autenticación incluido
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success('¡Reserva exitosa! Te esperamos pronto en Diamante Glamping.', {
          style: { background: '#d4af37', color: '#000', fontWeight: 'bold' },
        });
        setFormData({
          documento: '',
          nombres: '',
          celular: '',
          correo: '',
          fechaNacimiento: '',
          fechaLlegada: '',
          fechaSalida: '',
        });
      } else {
        const text = await response.text();
        console.error('Reserva fallida:', response.status, text);
        toast.error('Hubo un problema al procesar la reserva.');
      }
    } catch (error) {
      toast.error('Error de conexión con el servidor.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
      <form
        onSubmit={handleSubmit}
        style={{
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          maxWidth: '440px',
          margin: 'auto',
          backgroundColor: '#141414',
          borderRadius: '10px',
          border: '1px solid #d4af37',
          color: '#ffffff',
        }}
      >
        <h2 style={{ color: '#d4af37', margin: '0 0 10px 0' }}>Reservar Cabaña</h2>

        <label htmlFor="documento" style={{ fontSize: '14px' }}>Documento</label>
        <input id="documento" name="documento" value={formData.documento} onChange={handleChange} placeholder="Número de documento" required />

        <label htmlFor="nombres" style={{ fontSize: '14px' }}>Nombres completos</label>
        <input id="nombres" name="nombres" value={formData.nombres} onChange={handleChange} placeholder="Nombres y apellidos" required />

        <label htmlFor="celular" style={{ fontSize: '14px' }}>Celular</label>
        <input id="celular" name="celular" type="tel" value={formData.celular} onChange={handleChange} placeholder="Número de contacto" required />

        <label htmlFor="correo" style={{ fontSize: '14px' }}>Correo electrónico</label>
        <input id="correo" name="correo" type="email" value={formData.correo} onChange={handleChange} placeholder="correo@ejemplo.com" required />

        <label htmlFor="fechaNacimiento" style={{ fontSize: '14px' }}>Fecha de nacimiento</label>
        <input id="fechaNacimiento" name="fechaNacimiento" type="date" value={formData.fechaNacimiento} onChange={handleChange} required />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label htmlFor="fechaLlegada" style={{ fontSize: '14px', display: 'block', marginBottom: '4px' }}>Llegada</label>
            <input id="fechaLlegada" name="fechaLlegada" type="date" value={formData.fechaLlegada} onChange={handleChange} required style={{ width: '100%' }} />
          </div>
          <div>
            <label htmlFor="fechaSalida" style={{ fontSize: '14px', display: 'block', marginBottom: '4px' }}>Salida</label>
            <input id="fechaSalida" name="fechaSalida" type="date" value={formData.fechaSalida} onChange={handleChange} required style={{ width: '100%' }} />
          </div>
        </div>

        {/* Resumen dinámico de noches y total */}
        {detalles.noches > 0 && (
          <div style={{ padding: '12px', backgroundColor: '#1f1f1f', borderRadius: '6px', border: '1px solid #333', marginTop: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#ccc' }}>
              <span>Noches de hospedaje:</span>
              <strong style={{ color: '#fff' }}>{detalles.noches}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', marginTop: '6px', color: '#d4af37' }}>
              <span>Total a pagar:</span>
              <strong>${detalles.total.toLocaleString('es-CO')} COP</strong>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          style={{
            marginTop: '10px',
            backgroundColor: '#d4af37',
            color: '#000000',
            fontWeight: 'bold',
            border: 'none',
            padding: '12px',
            borderRadius: '6px',
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Procesando...' : 'Confirmar Reserva'}
        </button>
      </form>
    </>
  );
};

export default ReservaForm;