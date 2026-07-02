import React, { useState } from 'react';
import { toast, Toaster } from 'react-hot-toast'; // 1. Importa esto

const ReservaForm = () => {
  const [formData, setFormData] = useState({ 
    documento: '', nombres: '', celular: '', correo: '', fechaNacimiento: '', fechaLlegada: '' 
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch('http://localhost:5000/api/reservas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        // 2. Aquí aparece el mensaje emergente profesional
        toast.success('¡Reserva exitosa! Te esperamos pronto.', {
          style: { background: '#d4af37', color: '#000', fontWeight: 'bold' },
        });
        setFormData({ documento: '', nombres: '', celular: '', correo: '', fechaNacimiento: '', fechaLlegada: '' });
      } else {
        toast.error('Hubo un problema, intenta de nuevo.');
      }
    } catch (error) {
      toast.error('Error de conexión con el servidor.');
    }
  };

  return (
    <>
      <Toaster position="top-center" reverseOrder={false} /> {/* 3. Pon esto aquí */}
      <form onSubmit={handleSubmit} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '400px', margin: 'auto' }}>
        <h2 style={{color: '#d4af37'}}>Reservar Cabaña</h2>
        <input name="documento" value={formData.documento} onChange={handleChange} placeholder="Documento" required />
        <input name="nombres" value={formData.nombres} onChange={handleChange} placeholder="Nombres" required />
        <input name="celular" value={formData.celular} onChange={handleChange} placeholder="Celular" required />
        <input name="correo" type="email" value={formData.correo} onChange={handleChange} placeholder="Correo" required />
        <input name="fechaNacimiento" type="date" value={formData.fechaNacimiento} onChange={handleChange} required />
        <input name="fechaLlegada" type="date" value={formData.fechaLlegada} onChange={handleChange} required />
        <button type="submit" style={{backgroundColor: '#d4af37', border: 'none', padding: '10px', cursor: 'pointer'}}>Confirmar</button>
      </form>
    </>
  );
};
export default ReservaForm;