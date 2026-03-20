import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Settings } from 'lucide-react';

import CustomerOrderPage from './pages/CustomerOrderPage';
import DashboardConfigPage from './pages/DashboardConfigPage';
import DashboardViewPage from './pages/DashboardViewPage';

function Navigation() {
  const location = useLocation();
  return (
    <nav className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">H</div>
        <span className="brand-name">HalleyX</span>
      </div>
      <div className="nav-links">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </Link>
        <Link to="/configure" className={`nav-link ${location.pathname === '/configure' ? 'active' : ''}`}>
          <Settings size={20} />
          <span>Configure</span>
        </Link>
        <Link to="/orders" className={`nav-link ${location.pathname === '/orders' ? 'active' : ''}`}>
          <Users size={20} />
          <span>Customer Orders</span>
        </Link>
      </div>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navigation />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<DashboardViewPage />} />
            <Route path="/configure" element={<DashboardConfigPage />} />
            <Route path="/orders" element={<CustomerOrderPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
