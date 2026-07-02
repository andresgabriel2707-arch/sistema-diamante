import React from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

const CalendarioReservas = ({ eventos }) => (
  <div style={{ height: '500px', backgroundColor: '#1a1a1a', padding: '10px', borderRadius: '8px' }}>
    <h3 style={{ color: '#d4af37' }}>Calendario de Disponibilidad</h3>
    <Calendar
      localizer={localizer}
      events={eventos} // Los eventos vendrán desde el padre
      startAccessor="start"
      endAccessor="end"
      style={{ height: '400px' }}
    />
  </div>
);

export default CalendarioReservas;