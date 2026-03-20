import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Widget Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ 
          padding: 20, 
          color: 'var(--danger)', 
          background: 'rgba(255,94,94,0.1)',
          border: '1px solid var(--danger)',
          borderRadius: '8px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>Widget Error</div>
          <div style={{ fontSize: 12, marginTop: 4 }}>
            {this.state.error?.message || 'Unknown error occurred'}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
