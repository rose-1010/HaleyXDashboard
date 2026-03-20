import React, { useState, useEffect } from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

const API = 'http://localhost:5000/api/orders';

const FIELD_MAP = {
  'Customer ID': 'id', 'Customer name': 'firstName', 'Email id': 'email',
  'Phone number': 'phone', 'Address': 'street', 'Order ID': 'id',
  'Order date': 'orderDate', 'Product': 'product', 'Quantity': 'quantity',
  'Unit price': 'unitPrice', 'Total amount': 'totalAmount',
  'Status': 'status', 'Created by': 'createdBy',
};

export default function TableWidget({ widget }) {
  const [data, setData] = useState([]);
  const [sortField, setSortField] = useState('orderDate');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });

  useEffect(() => {
    if (widget.settings?.sortBy === 'Ascending') setSortDir('asc');
    else if (widget.settings?.sortBy === 'Descending') setSortDir('desc');
    else { setSortField('orderDate'); setSortDir('desc'); }
  }, [widget.settings?.sortBy]);

  useEffect(() => {
    const handler = (e) => setDateRange(e.detail);
    window.addEventListener('dashboard-date-filter', handler);
    return () => window.removeEventListener('dashboard-date-filter', handler);
  }, []);

  const columns = widget.settings?.columns || ['Customer name', 'Product', 'Total amount', 'Status'];
  const pageSize = parseInt(widget.settings?.pagination) || 5;
  const headerBg = widget.settings?.headerBackground || '#54bd95';
  const fontSize = widget.settings?.fontSize || 13;

  useEffect(() => { 
    fetch(API).then(r => r.json()).then(setData).catch(() => setData([])); 
  }, []);

  const handleSort = (col) => {
    const field = FIELD_MAP[col];
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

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
  if (widget.settings?.applyFilter && widget.settings?.filterColumn && widget.settings?.filterValue !== undefined) {
    const fField = FIELD_MAP[widget.settings.filterColumn];
    if (fField) {
      const fVal = String(widget.settings.filterValue).toLowerCase();
      filteredData = filteredData.filter(d => String(d[fField] || '').toLowerCase().includes(fVal));
    }
  }

  const sorted = [...filteredData].sort((a, b) => {
    const av = a[sortField], bv = b[sortField];
    if (!av) return 1;
    const cmp = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
    return sortDir === 'asc' ? cmp : -cmp;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  const renderCell = (row, col) => {
    if (col === 'Customer name') return `${row.firstName} ${row.lastName}`;
    const field = FIELD_MAP[col];
    const val = row[field];
    if (col === 'Order date') return new Date(val).toLocaleDateString();
    if (col === 'Total amount' || col === 'Unit price') return `$${Number(val).toFixed(2)}`;
    if (col === 'Status') {
      const colors = { 'Completed': '#54bd95', 'In progress': '#2d8cff', 'Pending': '#ffb020' };
      return <span style={{ color: colors[val] || 'inherit', fontWeight: 500 }}>{val}</span>;
    }
    return val ?? '—';
  };

  return (
    <div className="widget-table-wrap">
      <div style={{ flex: 1, overflow: 'auto' }}>
        <table className="widget-table" style={{ fontSize }}>
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col} style={{ background: headerBg }}>
                  <button className="sort-btn" onClick={() => handleSort(col)}>
                    {col}
                    {sortField === FIELD_MAP[col] && (sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0
              ? <tr><td colSpan={columns.length} style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>No data</td></tr>
              : paged.map((row, i) => (
                <tr key={i}>
                  {columns.map(col => <td key={col}>{renderCell(row, col)}</td>)}
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
      <div className="pagination-row">
        <span>{sorted.length > 0 ? `${(page-1)*pageSize+1}–${Math.min(page*pageSize, sorted.length)} of ${sorted.length}` : '0 records'}</span>
        <div className="page-btns">
          <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
          <span style={{ padding: '3px 6px', fontSize: 11 }}>{page}/{totalPages}</span>
          <button className="page-btn" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
}
