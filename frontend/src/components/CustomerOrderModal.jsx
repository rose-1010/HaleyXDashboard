import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const COUNTRIES = ['United States', 'Canada', 'Australia', 'Singapore', 'Hong Kong'];
const PRODUCTS = [
  { name: 'Fiber Internet 300 Mbps', price: 50 },
  { name: '5GUnlimited Mobile Plan', price: 60 },
  { name: 'Fiber Internet 1 Gbps', price: 100 },
  { name: 'Business Internet 500 Mbps', price: 120 },
  { name: 'VoIP Corporate Package', price: 80 }
];
const CREATORS = ['Mr. Michael Harris', 'Mr. Ryan Cooper', 'Ms. Olivia Carter', 'Mr. Lucas Martin'];
const STATUSES = ['Pending', 'In progress', 'Completed'];

const FIELDS = ['firstName', 'lastName', 'email', 'phone', 'street', 'city', 'state', 'postal'];
const FIELD_LABELS = {
  firstName: 'First Name', lastName: 'Last Name', email: 'Email ID',
  phone: 'Phone Number', street: 'Street Address', city: 'City',
  state: 'State / Province', postal: 'Postal Code',
};

const DEFAULT_FORM = {
  firstName: '', lastName: '', email: '', phone: '', street: '', city: '', state: '', postal: '',
  country: 'United States', product: PRODUCTS[0].name, quantity: 1,
  unitPrice: PRODUCTS[0].price, status: 'Pending', createdBy: CREATORS[0]
};

export default function CustomerOrderModal({ isOpen, onClose, onSave, orderData }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm(orderData ? { ...DEFAULT_FORM, ...orderData } : DEFAULT_FORM);
    setErrors({});
  }, [orderData, isOpen]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleProduct = (e) => {
    const p = PRODUCTS.find(x => x.name === e.target.value);
    setForm(f => ({ ...f, product: e.target.value, unitPrice: p?.price ?? 0 }));
  };

  const validate = () => {
    const errs = {};
    FIELDS.forEach(f => { if (!form[f]) errs[f] = 'Please fill the field'; });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) onSave({ ...form, quantity: Number(form.quantity), unitPrice: Number(form.unitPrice) });
  };

  if (!isOpen) return null;

  const total = (Number(form.quantity) * Number(form.unitPrice)).toFixed(2);

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{orderData ? 'Edit Order' : 'Create Order'}</h2>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Customer Info */}
            <div className="section-heading">Customer Information</div>
            <div className="form-grid">
              {FIELDS.map(f => (
                <div className="form-group" key={f}>
                  <label className="form-label">{FIELD_LABELS[f]} *</label>
                  <input
                    className="form-input"
                    value={form[f]}
                    onChange={e => set(f, e.target.value)}
                  />
                  {errors[f] && <span className="form-error">{errors[f]}</span>}
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Country *</label>
                <select className="form-select" value={form.country} onChange={e => set('country', e.target.value)}>
                  {COUNTRIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {/* Order Info */}
            <div className="section-heading" style={{ marginTop: 24 }}>Order Information</div>
            <div className="form-grid">
              <div className="form-group full">
                <label className="form-label">Choose Product *</label>
                <select className="form-select" value={form.product} onChange={handleProduct}>
                  {PRODUCTS.map(p => <option key={p.name}>{p.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Quantity *</label>
                <input className="form-input" type="number" min="1"
                  value={form.quantity}
                  onChange={e => set('quantity', Math.max(1, parseInt(e.target.value) || 1))} />
              </div>
              <div className="form-group">
                <label className="form-label">Unit Price</label>
                <div className="form-input-prefix">
                  <span className="prefix">$</span>
                  <input className="form-input" readOnly value={Number(form.unitPrice).toFixed(2)} />
                </div>
              </div>
              <div className="form-group full">
                <label className="form-label">Total Amount</label>
                <div className="form-input" style={{ color: 'var(--primary)', fontWeight: 700, background: 'rgba(84,189,149,0.07)' }}>
                  $ {total}
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Status *</label>
                <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
                  {STATUSES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Created By *</label>
                <select className="form-select" value={form.createdBy} onChange={e => set('createdBy', e.target.value)}>
                  {CREATORS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Submit</button>
          </div>
        </form>
      </div>
    </div>
  );
}
