import React, { useState, useEffect } from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout/legacy';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { LayoutDashboard } from 'lucide-react';
import WidgetRenderer from '../components/WidgetRenderer';
import { Link } from 'react-router-dom';

const ResponsiveGridLayout = WidthProvider(Responsive);

const API_DASHBOARD = 'http://localhost:5000/api/dashboard';

export default function DashboardViewPage() {
  const [layouts, setLayouts] = useState({ lg: [], md: [], sm: [] });
  const [widgets, setWidgets] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(API_DASHBOARD)
      .then(r => r.json())
      .then(data => {
        try {
          const parsed = JSON.parse(data.layout || '{"lg":[],"md":[],"sm":[]}');
          const finalLayouts = Array.isArray(parsed) ? { lg: parsed, md: parsed, sm: parsed } : parsed;
          setLayouts(finalLayouts);
          setWidgets(JSON.parse(data.widgets || '{}'));
        } catch (e) {
          console.error('Layout parse error', e);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const lgItems = layouts.lg || [];

  if (loading) return <div style={{padding: 40, color: 'white'}}>Loading Dashboard...</div>;

  return (
    <div>
      <div className="dash-header">
        <div>
          <h1 style={{ fontSize: 26, marginBottom: 4 }}>Dashboard</h1>
          <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Real-time overview of your customer order metrics.</p>
        </div>
        <Link to="/configure" className="btn btn-primary">
          <LayoutDashboard size={15} /> Configure Dashboard
        </Link>
      </div>

      <div style={{ padding: 24 }}>
        {lgItems.length === 0 ? (
          <div className="empty-state" style={{ minHeight: 400 }}>
            <div className="empty-state-icon">
              <LayoutDashboard size={36} style={{ color: 'var(--primary)', opacity: 0.5 }} />
            </div>
            <h3 style={{ fontSize: 18 }}>No widgets configured yet</h3>
            <p style={{ fontSize: 14 }}>Click "Configure Dashboard" to add widgets to your dashboard.</p>
            <Link to="/configure" className="btn btn-primary" style={{ marginTop: 16 }}>
              Go to Configure
            </Link>
          </div>
        ) : (
          <ResponsiveGridLayout
            className="layout"
            layouts={layouts}
            breakpoints={{ lg: 1200, md: 768, sm: 480 }}
            cols={{ lg: 12, md: 8, sm: 4 }}
            rowHeight={60}
            isDraggable={false}
            isResizable={false}
            margin={[12, 12]}
          >
            {lgItems.map(item => (
              <div key={item.i}>
                <WidgetRenderer widget={widgets[item.i]} isEditMode={false} />
              </div>
            ))}
          </ResponsiveGridLayout>
        )}
      </div>
    </div>
  );
}
