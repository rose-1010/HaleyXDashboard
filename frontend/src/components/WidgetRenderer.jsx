import React from 'react';
import { Settings, Trash2 } from 'lucide-react';
import KpiWidget from './widgets/KpiWidget';
import ChartWidget from './widgets/ChartWidget';
import TableWidget from './widgets/TableWidget';
import DateFilterWidget from './widgets/DateFilterWidget';
import ErrorBoundary from './ErrorBoundary';

export default function WidgetRenderer({ widget, onDelete, onConfigure, isEditMode = false }) {
  if (!widget) return <div style={{ padding: 16, color: 'var(--text-muted)' }}>No widget data</div>;

  const renderContent = () => {
    try {
      switch (widget.type) {
        case 'kpi':     return <KpiWidget widget={widget} />;
        case 'bar': case 'line': case 'area': case 'scatter': case 'pie':
          return <ChartWidget widget={widget} />;
        case 'table':   return <TableWidget widget={widget} />;
        case 'date':    return <DateFilterWidget widget={widget} />;
        default:        return <div style={{ color: 'var(--text-muted)', padding: 16 }}>Unknown widget type: {widget.type}</div>;
      }
    } catch (error) {
      console.error('Widget render error:', error);
      return <div style={{ color: 'var(--danger)', padding: 16 }}>Widget error: {error.message}</div>;
    }
  };

  return (
    <div className="widget-card">
      {isEditMode && (
        <div className="widget-overlay">
          <button className="btn-icon" onClick={e => { e.stopPropagation(); onConfigure?.(); }} title="Configure">
            <Settings size={13} />
          </button>
          <button className="btn-icon danger" onClick={e => { e.stopPropagation(); onDelete?.(); }} title="Delete">
            <Trash2 size={13} />
          </button>
        </div>
      )}
      <div className="widget-header">
        <div className="widget-title">{widget.title || 'Untitled'}</div>
        {widget.settings?.description && (
          <div className="widget-desc">{widget.settings.description}</div>
        )}
      </div>
      <div className="widget-body">
        <ErrorBoundary>
          {renderContent()}
        </ErrorBoundary>
      </div>
    </div>
  );
}
