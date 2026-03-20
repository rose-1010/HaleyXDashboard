import React, { useState } from 'react';
import { Calendar } from 'lucide-react';

export default function DateFilterWidget({ widget }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const handleFilterChange = (start, end) => {
    setStartDate(start);
    setEndDate(end);
    window.dispatchEvent(new CustomEvent('dashboard-date-filter', { detail: { startDate: start, endDate: end } }));
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
      <div className="date-filter">
        <Calendar size={18} />
        <div className="date-inputs">
          <input 
            type="date" 
            className="date-input" 
            value={startDate}
            onChange={e => handleFilterChange(e.target.value, endDate)}
          />
          <span className="date-separator">to</span>
          <input 
            type="date" 
            className="date-input" 
            value={endDate}
            onChange={e => handleFilterChange(startDate, e.target.value)}
          />
        </div>
      </div>
      <p className="date-hint">Filters dashboard data by selected date range</p>
    </div>
  );
}
