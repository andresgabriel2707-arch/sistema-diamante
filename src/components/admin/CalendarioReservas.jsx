import React from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

// Ahora acepta `reservas` y las mapea a eventos del calendario
const CalendarioReservas = ({ reservas = [], onSelectReserva }) => {
  const events = reservas.map(r => {
    const fecha = r.fecha_llegada || r.fechaLlegada || r.fecha_llegada;
    const start = fecha ? new Date(fecha) : new Date();
    // Asumir una estadía de 1 día; ajustar según modelo
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    const title = `${r.nombres || r.nombre || 'Reserva'} (${r.status || r.estado || 'pendiente'})`;
    return {
      id: r.id || r._id,
      title,
      start,
      end,
      reserva: r,
    };
  });

  const handleSelectEvent = (event) => {
    const r = event.reserva;
    if (onSelectReserva) onSelectReserva(r);
    else alert(`Reserva: ${r.nombres || r.nombre || '-'}\nEstado: ${r.status || r.estado || 'pendiente'}\nLlegada: ${event.start.toLocaleDateString()}`);
  };

  return (
    <div style={{ height: '500px', backgroundColor: '#1a1a1a', padding: '10px', borderRadius: '8px' }}>
      <h3 style={{ color: '#d4af37' }}>Calendario de Disponibilidad</h3>
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height: '400px' }}
        onSelectEvent={handleSelectEvent}
      />
    </div>
  );
};

export default CalendarioReservas;