import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, AreaChart, Area, ScatterChart, Scatter,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts';

const API = 'http://localhost:5000/api/orders';

const FIELD_MAP = {
  'Product': 'product', 'Status': 'status', 'Created by': 'createdBy',
  'Quantity': 'quantity', 'Unit price': 'unitPrice', 'Total amount': 'totalAmount',
  'Duration': 'totalAmount',
};

const PALETTE = ['#54bd95', '#2D8CFF', '#FFB020', '#FF5E5E', '#9E77ED', '#00C49F', '#FF8042'];

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1a1e26', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 8, padding: '10px 14px', fontSize: 13 }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{label || payload[0].name}</div>
      <div style={{ color: '#54bd95' }}>{Number(payload[0].value).toLocaleString()}</div>
    </div>
  );
};

const AXIS_STYLE = { fill: '#8c9baf', fontSize: 11 };
const GRID_STYLE = { stroke: 'rgba(255,255,255,0.05)' };
const CHART_MARGIN = { top: 8, right: 8, left: -10, bottom: 16 };
const BAR_RADIUS = [4,4,0,0];
const CHART_LABEL = { position: 'top', fill: '#fff', fontSize: 10 };
const PIE_LABEL = { fill: '#fff', fontSize: 10 };
const CURSOR_STYLE = { fill: 'rgba(255,255,255,0.03)' };
const LINE_DOT = { r: 3, fill: '#0d0f12', strokeWidth: 2 };
const LINE_ACTIVE_DOT = { r: 5 };
const LEGEND_STYLE = { fontSize: 11 };

export default function ChartWidget({ widget }) {
  const [chartData, setChartData] = useState([]);
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });

  useEffect(() => {
    const handler = (e) => setDateRange(e.detail);
    window.addEventListener('dashboard-date-filter', handler);
    return () => window.removeEventListener('dashboard-date-filter', handler);
  }, []);

  const settingsStr = JSON.stringify(widget.settings || {});
  useEffect(() => {
    fetch(API).then(r => r.json()).then(data => {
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
      const type = widget.type;
      const groupField = type === 'pie'
        ? FIELD_MAP[widget.settings?.chartData] || 'product'
        : FIELD_MAP[widget.settings?.xAxis] || 'product';
      const valField = type === 'pie'
        ? 'totalAmount'
        : (FIELD_MAP[widget.settings?.yAxis] || 'totalAmount');

      const grouped = filteredData.reduce((acc, item) => {
        const g = item[groupField] || 'Unknown';
        acc[g] = (acc[g] || 0) + (Number(item[valField]) || 0);
        return acc;
      }, {});

      setChartData(Object.entries(grouped).map(([name, value]) => ({ name, value })));
    }).catch(() => setChartData([]));
  }, [settingsStr, widget.type, dateRange.startDate, dateRange.endDate]);

  const color = widget.settings?.chartColor || '#54bd95';
  const showLabel = widget.settings?.showDataLabel || false;

  const commonProps = { data: chartData, margin: CHART_MARGIN };

  if (!chartData.length) return <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8c9baf', fontSize: 13 }}>No data available</div>;

  const renderChart = () => {
    switch (widget.type) {
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid vertical={false} {...GRID_STYLE} />
            <XAxis dataKey="name" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
            <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} tickFormatter={v => v.toLocaleString()} />
            <Tooltip content={ChartTooltip} cursor={CURSOR_STYLE} />
            <Bar dataKey="value" fill={color} radius={BAR_RADIUS} label={showLabel ? CHART_LABEL : false} />
          </BarChart>
        );
      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid vertical={false} {...GRID_STYLE} />
            <XAxis dataKey="name" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
            <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} />
            <Tooltip content={ChartTooltip} />
            <Line type="monotone" dataKey="value" stroke={color} strokeWidth={2.5} dot={LINE_DOT} activeDot={LINE_ACTIVE_DOT} label={showLabel ? CHART_LABEL : false} />
          </LineChart>
        );
      case 'area':
        return (
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id={`areaGrad_${widget.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.4} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} {...GRID_STYLE} />
            <XAxis dataKey="name" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
            <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} />
            <Tooltip content={ChartTooltip} />
            <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill={`url(#areaGrad_${widget.id})`} label={showLabel ? CHART_LABEL : false} />
          </AreaChart>
        );
      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            <CartesianGrid {...GRID_STYLE} />
            <XAxis dataKey="name" name="Category" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
            <YAxis dataKey="value" name="Value" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
            <Tooltip content={ChartTooltip} />
            <Scatter data={chartData} fill={color} />
          </ScatterChart>
        );
      case 'pie':
        return (
          <PieChart>
            <Pie data={chartData} cx="50%" cy="50%" outerRadius="80%" paddingAngle={3} dataKey="value"
              label={showLabel ? PIE_LABEL : false}>
              {chartData.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} stroke="rgba(0,0,0,0.3)" />)}
            </Pie>
            <Tooltip content={ChartTooltip} />
            {widget.settings?.showLegend !== false && <Legend wrapperStyle={LEGEND_STYLE} />}
          </PieChart>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
        <ResponsiveContainer width="99%" height="99%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
