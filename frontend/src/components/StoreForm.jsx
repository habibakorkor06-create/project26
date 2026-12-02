import { useState } from 'react';
import { API, getHeaders } from '../storeApi';

// Shown only when the owner has no store yet
export default function StoreForm({ onCreated }) {
  const [form, setForm] = useState({ name: '', address: '', category: 'bakery', description: '' });
  const [error, setError] = useState('');

  // Update the field the user is typing in
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    const res = await fetch(`${API}/stores`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) onCreated(data);   // tell the dashboard the store is ready
    else setError(data.message);   // show the error
  };

  return (
    <div className="card form-card">
      <h2>Set up your store</h2>

      <label>Store name</label>
      <input name="name" value={form.name} onChange={change} />

      <label>Address</label>
      <input name="address" value={form.address} onChange={change} />

      <label>Category</label>
      <select name="category" value={form.category} onChange={change}>
        <option value="bakery">Bakery</option>
        <option value="restaurant">Restaurant</option>
        <option value="cafe">Cafe</option>
        <option value="grocery">Grocery</option>
        <option value="other">Other</option>
      </select>

      <label>Description</label>
      <input name="description" value={form.description} onChange={change} />

      {error && <p className="error">{error}</p>}
      <button className="btn-primary" onClick={submit}>Create store</button>
    </div>
  );
}