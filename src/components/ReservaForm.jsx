import React, { useState } from 'react';
import { toast, Toaster } from 'react-hot-toast';

const ReservaForm = () => {
  const [formData, setFormData] = useState({
    documento: '',
    nombres: '',
    celular: '',
    correo: '',
    fechaNacimiento: '',
    fechaLlegada: ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Mostrar datos del formulario (debug - usa error para que no se filtre)
    console.error('Datos del formulario (raw):', formData);

    // Validación cliente: comprobar campos obligatorios
    const required = ['documento', 'nombres', 'celular', 'correo', 'fechaNacimiento', 'fechaLlegada'];
    const missing = required.filter(key => !formData[key]);
    if (missing.length > 0) {
      toast.error(`Faltan campos: ${missing.join(', ')}`);
      console.error('Campos faltantes en formulario:', missing);
      setLoading(false);
      return;
    }

    try {
      // Mapear a snake_case para compatibilidad con backend si corresponde
      // Enviar múltiples alias para maximizar compatibilidad con diferentes backends
      const payload = {
        // identificadores
        documento: formData.documento,
        doc: formData.documento,

        // contacto / nombre
        nombres: formData.nombres,
        nombre: formData.nombres,
        nombre_completo: formData.nombres,

        // telefono / celular
        celular: formData.celular,
        telefono: formData.celular,

        // correo
        correo: formData.correo,
        email: formData.correo,

        // fechas (ambas variantes)
        fechaNacimiento: formData.fechaNacimiento,
        fecha_nacimiento: formData.fechaNacimiento,
        fechaLlegada: formData.fechaLlegada,
        fecha_llegada: formData.fechaLlegada,

        // opcionales: id de cabaña (si se integra más adelante)
        cabanaId: null,
        cabana_id: null,
      };

      // Log visible (error) para evitar filtros de consola
      console.error('Enviando payload reserva (debug):', payload);

      const response = await fetch('http://localhost:5000/api/reservas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        toast.success('¡Reserva exitosa! Te esperamos pronto.', {
          style: { background: '#d4af37', color: '#000', fontWeight: 'bold' },
        });
        setFormData({ documento: '', nombres: '', celular: '', correo: '', fechaNacimiento: '', fechaLlegada: '' });
      } else {
        // Log detallado para depuración
        try {
          const text = await response.text();
          console.error('Reserva fallida:', response.status, text);
        } catch (e) {
          console.error('Reserva fallida, no se pudo leer el cuerpo:', response.status);
        }
        toast.error('Hubo un problema, intenta de nuevo.');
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
      <form onSubmit={handleSubmit} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '400px', margin: 'auto' }}>
        <h2 style={{ color: '#d4af37' }}>Reservar Cabaña</h2>

        <label htmlFor="documento" style={{ fontSize: '14px' }}>Documento</label>
        <input id="documento" name="documento" value={formData.documento} onChange={handleChange} placeholder="Documento" required />

        <label htmlFor="nombres" style={{ fontSize: '14px' }}>Nombres</label>
        <input id="nombres" name="nombres" value={formData.nombres} onChange={handleChange} placeholder="Nombres" required />

        <label htmlFor="celular" style={{ fontSize: '14px' }}>Celular</label>
        <input id="celular" name="celular" type="tel" value={formData.celular} onChange={handleChange} placeholder="Celular" required />

        <label htmlFor="correo" style={{ fontSize: '14px' }}>Correo</label>
        <input id="correo" name="correo" type="email" value={formData.correo} onChange={handleChange} placeholder="Correo" required />

        <label htmlFor="fechaNacimiento" style={{ fontSize: '14px' }}>Fecha de nacimiento</label>
        <input id="fechaNacimiento" name="fechaNacimiento" type="date" value={formData.fechaNacimiento} onChange={handleChange} required />

        <label htmlFor="fechaLlegada" style={{ fontSize: '14px' }}>Fecha de llegada</label>
        <input id="fechaLlegada" name="fechaLlegada" type="date" value={formData.fechaLlegada} onChange={handleChange} required />

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading}
          style={{ backgroundColor: '#d4af37', border: 'none', padding: '10px', cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Enviando...' : 'Confirmar'}
        </button>
      </form>
    </>
  );
};

export default ReservaForm;