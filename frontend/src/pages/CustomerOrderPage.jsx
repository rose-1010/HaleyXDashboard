import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, RefreshCw } from 'lucide-react';
import CustomerOrderModal from '../components/CustomerOrderModal';

const API = 'http://localhost:5000/api/orders';

function getBadgeClass(status) {
  if (status === 'Completed') return 'badge badge-completed';
  if (status === 'In progress') return 'badge badge-progress';
  return 'badge badge-pending';
}

export default function CustomerOrderPage() {
  const [orders, setOrders] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(API);
      if (res.ok) setOrders(await res.json());
    } catch (err) { console.error('Failed to fetch orders:', err); }
    finally { setLoading(false); }
  };

  const handleSave = async (data) => {
    try {
      const isEdit = !!data.id;
      const res = await fetch(isEdit ? `${API}/${data.id}` : API, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) { 
        setIsModalOpen(false); 
        setEditingOrder(null); 
        fetchOrders(); 
      } else {
        const errData = await res.json();
        alert(`Save failed: ${errData.error || 'Unknown error'}. ${errData.details || ''}`);
      }
    } catch (err) { 
      console.error('Save failed', err); 
      alert('Save failed: Network error or server is down. Please ensure MongoDB is running.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
      if (res.ok) fetchOrders();
    } catch (err) { console.error('Delete failed', err); }
  };

  const filtered = orders.filter(o =>
    `${o.firstName} ${o.lastName} ${o.email} ${o.product}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Customer Orders</h1>
          <p className="page-subtitle">Manage and track all customer transactions.</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditingOrder(null); setIsModalOpen(true); }}>
          <Plus size={16} /> Create Order
        </button>
      </div>

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <div className="table-toolbar">
          <div className="search-wrap">
            <Search size={15} />
            <input
              className="search-input"
              placeholder="Search orders..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <button className="btn-icon" onClick={fetchOrders} title="Refresh">
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
          </button>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Product</th>
                <th>Order Date</th>
                <th>Qty</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
                <th>Status</th>
                <th>Created By</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="empty-state">
                      <div className="empty-state-icon">
                        <Plus size={32} style={{ color: 'var(--primary)', opacity: 0.5 }} />
                      </div>
                      <h3 style={{ fontSize: 16 }}>No orders found</h3>
                      <p style={{ fontSize: 13 }}>Click "Create Order" to add your first order.</p>
                    </div>
                  </td>
                </tr>
              ) : filtered.map(o => (
                <tr key={o.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{o.firstName} {o.lastName}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{o.phone}</div>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{o.email}</td>
                  <td style={{ fontSize: 13, maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.product}</td>
                  <td style={{ whiteSpace: 'nowrap', fontSize: 13 }}>{new Date(o.orderDate).toLocaleDateString()}</td>
                  <td>{o.quantity}</td>
                  <td style={{ textAlign: 'right', fontWeight: 600 }}>${Number(o.totalAmount).toFixed(2)}</td>
                  <td><span className={getBadgeClass(o.status)}>{o.status}</span></td>
                  <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{o.createdBy}</td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-icon" title="Edit" onClick={() => { setEditingOrder(o); setIsModalOpen(true); }}>
                        <Edit2 size={14} />
                      </button>
                      <button className="btn-icon danger" title="Delete" onClick={() => handleDelete(o.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <CustomerOrderModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingOrder(null); }}
        onSave={handleSave}
        orderData={editingOrder}
      />
    </div>
  );
}
