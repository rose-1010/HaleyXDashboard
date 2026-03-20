import React, { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';

const METRICS = ['Customer ID', 'Customer name', 'Email id', 'Address', 'Order date', 'Product', 'Created by', 'Status', 'Total amount', 'Unit price', 'Quantity'];
const NUMERIC_METRICS = ['Total amount', 'Unit price', 'Quantity'];
const CHART_AXES = ['Product', 'Quantity', 'Unit price', 'Total amount', 'Status', 'Created by', 'Duration'];
const PIE_DATA = ['Product', 'Quantity', 'Unit price', 'Total amount', 'Status', 'Created by'];
const TABLE_COLS = ['Customer ID', 'Customer name', 'Email id', 'Phone number', 'Address', 'Order ID', 'Order date', 'Product', 'Quantity', 'Unit price', 'Total amount', 'Status', 'Created by'];

export default function WidgetConfigSidebar({ isOpen, onClose, widget, onUpdate }) {
  const [form, setForm] = useState({});

  useEffect(() => {
    if (widget) {
      setForm({
        title: widget.title || 'Untitled',
        description: widget.settings?.description || '',
        width: widget.settings?.width || (widget.type === 'kpi' ? 2 : widget.type === 'date' ? 3 : 4),
        height: widget.settings?.height || (widget.type === 'kpi' ? 2 : widget.type === 'date' ? 1 : 4),
        metric: widget.settings?.metric || METRICS[0],
        aggregation: widget.settings?.aggregation || 'Sum',
        format: widget.settings?.format || 'Number',
        precision: widget.settings?.precision ?? 0,
        xAxis: widget.settings?.xAxis || 'Product',
        yAxis: widget.settings?.yAxis || 'Total amount',
        chartColor: widget.settings?.chartColor || '#54bd95',
        showDataLabel: widget.settings?.showDataLabel || false,
        chartData: widget.settings?.chartData || 'Product',
        showLegend: widget.settings?.showLegend !== false,
        columns: widget.settings?.columns || ['Customer name', 'Product', 'Total amount', 'Status'],
        pagination: widget.settings?.pagination || '5',
        fontSize: widget.settings?.fontSize || 14,
        headerBackground: widget.settings?.headerBackground || '#54bd95',
      });
    }
  }, [widget, isOpen]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => {
    if (!widget) return;
    onUpdate({ title: form.title, settings: { ...form } });
  };

  const toggleCol = (col) => {
    const cols = form.columns || [];
    const next = cols.includes(col) ? cols.filter(c => c !== col) : [...cols, col];
    set('columns', next);
  };

  if (!isOpen || !widget) return null;

  const typeLabel = { kpi: 'KPI Card', bar: 'Bar Chart', line: 'Line Chart', area: 'Area Chart', scatter: 'Scatter Plot', pie: 'Pie Chart', table: 'Table', date: 'Date Filter' }[widget.type] || widget.type;

  return (
    <div className="config-sidebar">
      <div className="config-sidebar-header">
        <span style={{ fontWeight: 600, fontSize: 15 }}>Configure Widget</span>
        <button className="btn-icon" onClick={onClose}><X size={16} /></button>
      </div>

      <div className="config-sidebar-body">
        {/* General */}
        <p className="config-section-title">General</p>
        <div className="form-group">
          <label className="form-label">Widget Title *</label>
          <input className="form-input" value={form.title || ''} onChange={e => set('title', e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Widget Type</label>
          <div className="readonly-field">{typeLabel}</div>
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" value={form.description || ''} onChange={e => set('description', e.target.value)} />
        </div>

        <p className="config-section-title">Widget Size</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div className="form-group">
            <label className="form-label">Width (Columns)</label>
            <input 
              className="form-input" 
              type="number" 
              min={1} 
              value={form.width || (widget.type === 'kpi' ? 2 : widget.type === 'date' ? 3 : 4)} 
              onChange={e => set('width', Math.max(1, parseInt(e.target.value) || 1))} 
            />
          </div>
          <div className="form-group">
            <label className="form-label">Height (Rows)</label>
            <input 
              className="form-input" 
              type="number" 
              min={1} 
              value={form.height || (widget.type === 'kpi' ? 2 : widget.type === 'date' ? 1 : 4)} 
              onChange={e => set('height', Math.max(1, parseInt(e.target.value) || 1))} 
            />
          </div>
        </div>

        {/* KPI Settings */}
        {widget.type === 'kpi' && (
          <>
            <p className="config-section-title">Data Settings</p>
            <div className="form-group">
              <label className="form-label">Select Metric</label>
              <select className="form-select" value={form.metric} onChange={e => set('metric', e.target.value)}>
                {METRICS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Aggregation</label>
              <select className="form-select" value={form.aggregation} onChange={e => set('aggregation', e.target.value)}
                disabled={!NUMERIC_METRICS.includes(form.metric)}>
                {['Sum', 'Average', 'Count'].map(a => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Data Format</label>
              <select className="form-select" value={form.format} onChange={e => set('format', e.target.value)}>
                {['Number', 'Currency'].map(f => <option key={f}>{f}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Decimal Precision</label>
              <input className="form-input" type="number" min={0} value={form.precision ?? 0} onChange={e => set('precision', Math.max(0, parseInt(e.target.value) || 0))} />
            </div>
          </>
        )}

        {/* Chart Settings */}
        {['bar','line','area','scatter'].includes(widget.type) && (
          <>
            <p className="config-section-title">Data Settings</p>
            <div className="form-group">
              <label className="form-label">X-Axis Data</label>
              <select className="form-select" value={form.xAxis} onChange={e => set('xAxis', e.target.value)}>
                {CHART_AXES.map(a => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Y-Axis Data</label>
              <select className="form-select" value={form.yAxis} onChange={e => set('yAxis', e.target.value)}>
                {CHART_AXES.map(a => <option key={a}>{a}</option>)}
              </select>
            </div>
            <p className="config-section-title">Styling</p>
            <div className="form-group">
              <label className="form-label">Chart Color</label>
              <div className="color-row">
                <input type="color" value={form.chartColor} onChange={e => set('chartColor', e.target.value)} />
                <span className="color-hex">{form.chartColor}</span>
              </div>
            </div>
            <label className="checkbox-row">
              <input type="checkbox" checked={!!form.showDataLabel} onChange={e => set('showDataLabel', e.target.checked)} />
              Show data labels
            </label>
          </>
        )}

        {/* Pie Chart Settings */}
        {widget.type === 'pie' && (
          <>
            <p className="config-section-title">Data Settings</p>
            <div className="form-group">
              <label className="form-label">Chart Data</label>
              <select className="form-select" value={form.chartData} onChange={e => set('chartData', e.target.value)}>
                {PIE_DATA.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <label className="checkbox-row" style={{ marginTop: 8 }}>
              <input type="checkbox" checked={!!form.showLegend} onChange={e => set('showLegend', e.target.checked)} />
              Show legend
            </label>
          </>
        )}

        {/* Table Settings */}
        {widget.type === 'table' && (
          <>
            <p className="config-section-title">Data Settings</p>
            <div className="form-group">
              <label className="form-label">Choose Columns</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 220, overflowY: 'auto' }}>
                {TABLE_COLS.map(col => (
                  <label key={col} className="checkbox-row" style={{ padding: '8px 10px' }}>
                    <input type="checkbox" checked={(form.columns || []).includes(col)} onChange={() => toggleCol(col)} />
                    {col}
                  </label>
                ))}
              </div>
            </div>
            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label">Sort by</label>
              <select className="form-select" value={form.sortBy || 'Order date'} onChange={e => set('sortBy', e.target.value)}>
                <option value="Ascending">Ascending</option>
                <option value="Descending">Descending</option>
                <option value="Order date">Order date</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Pagination</label>
              <select className="form-select" value={form.pagination || '5'} onChange={e => set('pagination', e.target.value)}>
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="15">15</option>
              </select>
            </div>
            <label className="checkbox-row" style={{ marginTop: 8 }}>
              <input type="checkbox" checked={!!form.applyFilter} onChange={e => set('applyFilter', e.target.checked)} />
              Apply filter
            </label>
            {form.applyFilter && (
              <div style={{ marginTop: 8, padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                <div className="form-group">
                  <label className="form-label">Filter Column</label>
                  <select className="form-select" value={form.filterColumn || ''} onChange={e => set('filterColumn', e.target.value)}>
                    <option value="">Select column</option>
                    {(form.columns || []).map(col => (
                      <option key={col} value={col}>{col}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Filter Value</label>
                  <input className="form-input" value={form.filterValue || ''} onChange={e => set('filterValue', e.target.value)} />
                </div>
              </div>
            )}
            <p className="config-section-title">Styling</p>
            <div className="form-group">
              <label className="form-label">Font Size</label>
              <input className="form-input" type="number" min={12} max={18} value={form.fontSize} onChange={e => set('fontSize', Math.min(18, Math.max(12, parseInt(e.target.value) || 14)))} />
            </div>
            <div className="form-group">
              <label className="form-label">Header Background</label>
              <div className="color-row">
                <input type="color" value={form.headerBackground} onChange={e => set('headerBackground', e.target.value)} />
                <span className="color-hex">{form.headerBackground}</span>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="config-sidebar-footer">
        <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleSave}>
          <Save size={15} /> Save Configuration
        </button>
      </div>
    </div>
  );
}
