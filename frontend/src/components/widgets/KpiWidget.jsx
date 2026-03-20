import React, { useState, useEffect } from 'react';

const API = 'http://localhost:5000/api/orders';

const METRIC_MAP = {
  'Total amount': 'totalAmount',
  'Unit price': 'unitPrice',
  'Quantity': 'quantity',
};

export default function KpiWidget({ widget }) {
  const [value, setValue] = useState(null);
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });

  useEffect(() => {
    const handler = (e) => setDateRange(e.detail);
    window.addEventListener('dashboard-date-filter', handler);
    return () => window.removeEventListener('dashboard-date-filter', handler);
  }, []);

  const settingsStr = JSON.stringify(widget.settings || {});
  useEffect(() => {
    fetch(API)
      .then(r => r.json())
      .then(data => {
        let filteredData = data;
        if (dateRange.startDate) {
          const start = new Date(dateRange.startDate);
          filteredData = filteredData.filter(d => new Date(d.orderDate) >= start);
        }
        if (dateRange.endDate) {
          const end = new Date(dateRange.endDate);
          end.setHours(23, 59, 59, 999);
          filteredData = filteredData.filter(d => new Date(d.orderDate) <= end);
        }
        const metric = widget.settings?.metric || 'Total amount';
        const field = METRIC_MAP[metric] || 'totalAmount';
        const agg = widget.settings?.aggregation || 'Sum';
        const vals = filteredData.map(d => Number(d[field]) || 0);
        let result = 0;
        if (agg === 'Sum') result = vals.reduce((a, b) => a + b, 0);
        else if (agg === 'Average') result = vals.reduce((a, b) => a + b, 0) / (vals.length || 1);
        else if (agg === 'Count') result = filteredData.length;
        setValue(result);
      })
      .catch(() => setValue(0));
  }, [settingsStr, dateRange.startDate, dateRange.endDate]);

  const fmt = (v) => {
    if (v === null) return '—';
    const prec = Number(widget.settings?.precision) || 0;
    const format = widget.settings?.format || 'Number';
    if (format === 'Currency') {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: prec, maximumFractionDigits: prec }).format(v);
    }
    return new Intl.NumberFormat('en-US', { minimumFractionDigits: prec, maximumFractionDigits: prec }).format(v);
  };

  const metric = widget.settings?.metric || 'Total amount';
  const aggregation = widget.settings?.aggregation || 'Sum';

  return (
    <div className="kpi-widget">
      <div className="kpi-value">{fmt(value)}</div>
      <div className="kpi-label">{aggregation} · {metric}</div>
    </div>
  );
}
