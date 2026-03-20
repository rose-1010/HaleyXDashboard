import React, { useState, useEffect, useCallback } from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout/legacy';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { Save, Hash, BarChart2, PieChart, Table as TableIcon, Calendar } from 'lucide-react';
import WidgetRenderer from '../components/WidgetRenderer';
import WidgetConfigSidebar from '../components/WidgetConfigSidebar';

const ResponsiveGridLayout = WidthProvider(Responsive);

const getDefaultSettings = (type) => {
  switch (type) {
    case 'kpi':
      return { metric: 'Total amount', aggregation: 'Sum', format: 'Number', precision: 0, width: 2, height: 2 };
    case 'bar':
    case 'line':
    case 'area':
    case 'scatter':
      return { xAxis: 'Product', yAxis: 'Total amount', chartColor: '#54bd95', showDataLabel: false, width: 5, height: 5 };
    case 'pie':
      return { chartData: 'Product', showLegend: true, width: 4, height: 4 };
    case 'table':
      return { columns: ['Customer name', 'Product', 'Total amount', 'Status'], pagination: '5', fontSize: 14, headerBackground: '#54bd95', width: 4, height: 4 };
    case 'date':
      return { width: 3, height: 1 };
    default:
      return {};
  }
};

// Simplified preview components for better palette visualization
const KpiPreview = () => (
  <div style={{ 
    display: 'flex', 
    flexDirection: 'column', 
    alignItems: 'center', 
    justifyContent: 'center',
    height: '100%',
    color: '#54bd95',
    fontSize: '24px',
    fontWeight: 'bold'
  }}>
    <div>$100.00</div>
    <div style={{ fontSize: '10px', color: '#8c9baf', marginTop: '4px' }}>Total Sales</div>
  </div>
);

const ChartPreview = ({ type }) => {
  const mockData = [
    { name: 'A', value: 40 },
    { name: 'B', value: 30 },
    { name: 'C', value: 20 }
  ];

  if (type === 'pie') {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        height: '100%',
        position: 'relative'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          background: 'conic-gradient(#54bd95 0deg 144deg, #2D8CFF 144deg 252deg, #FFB020 252deg 360deg)',
          position: 'relative'
        }} />
      </div>
    );
  }

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'flex-end', 
      justifyContent: 'space-around',
      height: '100%',
      padding: '8px'
    }}>
      {mockData.map((item, i) => (
        <div key={i} style={{
          width: '12px',
          height: `${item.value * 0.8}px`,
          backgroundColor: ['#54bd95', '#2D8CFF', '#FFB020'][i],
          borderRadius: '2px'
        }} />
      ))}
    </div>
  );
};

const TablePreview = () => (
  <div style={{ 
    height: '100%', 
    overflow: 'hidden',
    fontSize: '10px',
    padding: '4px'
  }}>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ background: '#54bd95' }}>
          <th style={{ padding: '2px', color: 'white', fontSize: '8px' }}>Name</th>
          <th style={{ padding: '2px', color: 'white', fontSize: '8px' }}>Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr><td style={{ padding: '2px' }}>John</td><td style={{ padding: '2px' }}>$50</td></tr>
        <tr><td style={{ padding: '2px' }}>Jane</td><td style={{ padding: '2px' }}>$30</td></tr>
      </tbody>
    </table>
  </div>
);

const DatePreview = () => (
  <div style={{ 
    display: 'flex', 
    alignItems: 'center', 
    justifyContent: 'center',
    height: '100%',
    gap: '8px',
    fontSize: '10px'
  }}>
    <div style={{
      padding: '4px 8px',
      border: '1px solid #54bd95',
      borderRadius: '4px',
      color: '#54bd95'
    }}>
      2024-01-01
    </div>
    <span style={{ color: '#8c9baf' }}>to</span>
    <div style={{
      padding: '4px 8px',
      border: '1px solid #54bd95',
      borderRadius: '4px',
      color: '#54bd95'
    }}>
      2024-12-31
    </div>
  </div>
);

// Preview component for palette items
const WidgetPreview = React.memo(({ type }) => {
  const renderPreview = () => {
    switch (type) {
      case 'kpi': return <KpiPreview />;
      case 'bar': case 'line': case 'area': case 'scatter':
        return <ChartPreview type={type} />;
      case 'pie': return <ChartPreview type="pie" />;
      case 'table': return <TablePreview />;
      case 'date': return <DatePreview />;
      default: return <div style={{ color: '#8c9baf', fontSize: '10px' }}>Preview</div>;
    }
  };

  return (
    <div style={{ 
      width: '100%', 
      height: '60px', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'rgba(255,255,255,0.02)',
      borderRadius: '6px',
      overflow: 'hidden',
      border: '1px solid rgba(255,255,255,0.05)'
    }}>
      {renderPreview()}
    </div>
  );
});

const WIDGET_TYPES = [
  { type: 'kpi',     label: 'KPI Card',     Icon: Hash,      defaultW: 2, defaultH: 2 },
  { type: 'bar',     label: 'Bar Chart',    Icon: BarChart2, defaultW: 5, defaultH: 5 },
  { type: 'line',    label: 'Line Chart',   Icon: BarChart2, defaultW: 5, defaultH: 5 },
  { type: 'area',    label: 'Area Chart',   Icon: BarChart2, defaultW: 5, defaultH: 5 },
  { type: 'scatter', label: 'Scatter Plot', Icon: BarChart2, defaultW: 5, defaultH: 5 },
  { type: 'pie',     label: 'Pie Chart',    Icon: PieChart,  defaultW: 4, defaultH: 4 },
  { type: 'table',   label: 'Table',        Icon: TableIcon, defaultW: 4, defaultH: 4 },
  { type: 'date',    label: 'Date Filter',  Icon: Calendar,  defaultW: 3, defaultH: 1 },
];

const API_DASHBOARD = 'http://localhost:5000/api/dashboard';

export default function DashboardConfigPage() {
  const [layouts, setLayouts] = useState({ lg: [], md: [], sm: [] });
  const [widgets, setWidgets] = useState({});
  const [selectedId, setSelectedId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draggedWidget, setDraggedWidget] = useState(null);
  const [currentBreakpoint, setCurrentBreakpoint] = useState('lg');

  useEffect(() => { loadConfig(); }, []);

  const loadConfig = async () => {
    try {
      const res = await fetch(API_DASHBOARD);
      if (!res.ok) return;
      const data = await res.json();
      const parsedLayout = JSON.parse(data.layout || '{"lg":[],"md":[],"sm":[]}');
      const finalLayouts = Array.isArray(parsedLayout) ? { lg: parsedLayout, md: parsedLayout, sm: parsedLayout } : parsedLayout;
      setLayouts(finalLayouts);
      setWidgets(JSON.parse(data.widgets || '{}'));
    } catch (e) { console.error(e); }
  };

  const save = async () => {
    setSaving(true);
    try {
      await fetch(API_DASHBOARD, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ layout: JSON.stringify(layouts), widgets: JSON.stringify(widgets) }),
      });
      alert('Dashboard saved successfully!');
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  // Memoize onLayoutChange to prevent infinite loops
  const onLayoutChange = useCallback((currentLayout, allLayouts) => {
    setLayouts(prev => {
      if (JSON.stringify(prev) === JSON.stringify(allLayouts)) return prev;
      return allLayouts;
    });
  }, []);

  const onBreakpointChange = (newBreakpoint) => {
    setCurrentBreakpoint(newBreakpoint);
  };

  const onDrop = (currentLayout, layoutItem, e) => {
    try {
      let widgetMeta;
      try {
        const raw = e?.dataTransfer?.getData('text/plain');
        if (raw) widgetMeta = JSON.parse(raw);
      } catch (err) {}
      
      if (!widgetMeta && draggedWidget) {
        widgetMeta = draggedWidget;
      }
      
      if (!widgetMeta) return;
      
      const id = `widget_${Date.now()}`;
      const defaultSettings = getDefaultSettings(widgetMeta.type);
      
      const newWidget = {
        id,
        type: widgetMeta.type,
        title: 'Untitled',
        settings: defaultSettings
      };
      
      // Update widgets state
      setWidgets(prev => ({ ...prev, [id]: newWidget }));
      
      // Create new layout item based on dropped position
      const newLayoutItem = {
        ...layoutItem,
        i: id,
        w: widgetMeta.defaultW || 4,
        h: widgetMeta.defaultH || 4
      };
      
      // Update layouts for all breakpoints to ensure consistency
      setLayouts(prev => {
        const next = { ...prev };
        Object.keys(next).forEach(bp => {
          // Add the new item to all layouts. RGL will handle repositioning if it overlaps.
          const existing = next[bp] || [];
          if (!existing.some(item => item.i === id)) {
            next[bp] = [...existing, newLayoutItem];
          }
        });
        return next;
      });
      
      setDraggedWidget(null);
    } catch (err) { 
      console.error('Drop error:', err); 
    }
  };

  const deleteWidget = (id) => {
    if (!window.confirm('Delete this widget?')) return;
    setWidgets(prev => { const n = { ...prev }; delete n[id]; return n; });
    setLayouts(prev => {
      const n = { ...prev };
      Object.keys(n).forEach(bp => { n[bp] = (n[bp] || []).filter(item => item.i !== id); });
      return n;
    });
    if (selectedId === id) setSidebarOpen(false);
  };

  const openSettings = (id) => { setSelectedId(id); setSidebarOpen(true); };

  const updateWidget = (id, update) => setWidgets(prev => ({ ...prev, [id]: { ...prev[id], ...update } }));

  const lgItems = layouts.lg || [];

  return (
    <div className="config-shell">
      <div className="widget-palette">
        <h2 className="palette-title">Widget Palette</h2>
        {WIDGET_TYPES.map(({ type, label, Icon, defaultW, defaultH }) => (
          <div
            key={type}
            className="palette-item"
            draggable
            unselectable="on"
            onDragStart={e => {
              setDraggedWidget({ type, label, defaultW, defaultH });
              try { e.dataTransfer.setData('text/plain', JSON.stringify({ type, label, defaultW, defaultH })); } catch (err) {}
            }}
            onDragEnd={() => setDraggedWidget(null)}
          >
            <div className="palette-icon"><Icon size={18} /></div>
            <div style={{ flex: 1 }}>
              <div className="palette-label">{label}</div>
              <div className="palette-meta">{defaultW} × {defaultH} columns</div>
              <WidgetPreview type={type} />
            </div>
          </div>
        ))}
      </div>

      <div className="canvas-area">
        <div className="canvas-toolbar">
          <div>
            <div className="canvas-toolbar-title">Dashboard Configuration</div>
            <div className="canvas-toolbar-sub">Drag widgets from the palette to build your layout</div>
          </div>
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            <Save size={15} /> {saving ? 'Saving…' : 'Save Configuration'}
          </button>
        </div>

        <div className="canvas-body">
          {lgItems.length === 0 ? (
            <div style={{ 
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              color: 'var(--text-muted)',
              gap: 12,
              minHeight: 400,
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              pointerEvents: 'none'
            }}>
              <div className="empty-canvas-icon">
                <Hash size={40} style={{ color: 'var(--primary)', opacity: 0.5 }} />
              </div>
              <h3 style={{ fontSize: 18, color: 'var(--text)' }}>Empty Canvas</h3>
              <p style={{ fontSize: 14 }}>Drag a widget from the palette to get started</p>
            </div>
          ) : null}
          
          <ResponsiveGridLayout
            className="layout"
            layouts={layouts}
            breakpoints={{ lg: 1200, md: 768, sm: 480 }}
            cols={{ lg: 12, md: 8, sm: 4 }}
            rowHeight={60}
            onLayoutChange={onLayoutChange}
            onBreakpointChange={onBreakpointChange}
            onDrop={onDrop}
            isDroppable={true}
            droppingItem={{ i: '__dropping-elem__', w: draggedWidget?.defaultW || 4, h: draggedWidget?.defaultH || 4 }}
            margin={[12, 12]}
            style={{ minHeight: 400 }}
            useCSSTransforms={true}
            preventCollision={false}
          >
            {lgItems.map(item => (
              <div key={item.i}>
                <WidgetRenderer
                  widget={widgets[item.i]}
                  isEditMode={true}
                  onDelete={() => deleteWidget(item.i)}
                  onConfigure={() => openSettings(item.i)}
                />
              </div>
            ))}
          </ResponsiveGridLayout>
        </div>
      </div>

      <WidgetConfigSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        widget={selectedId ? widgets[selectedId] : null}
        onUpdate={(upd) => updateWidget(selectedId, upd)}
      />
    </div>
  );
}
