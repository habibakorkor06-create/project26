import { useState } from 'react';
import { API, getHeaders } from '../storeApi';

// Turns a saved date into the format the date input needs
const toInput = (date) => {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

// The popup for BOTH adding a bag (bag = null) and editing a bag (bag = the bag)
export default function BagFormModal({ bag, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: bag ? bag.title : '',
    description: bag ? bag.description : '',
    originalPrice: bag ? bag.originalPrice : '',
    discountedPrice: bag ? bag.discountedPrice : '',
    quantityAvailable: bag ? bag.quantityAvailable : '',
    pickupStart: bag ? toInput(bag.pickupStart) : '',
    pickupEnd: bag ? toInput(bag.pickupEnd) : '',
  });
  const [error, setError] = useState('');

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async () => {
    // editing -> PUT to /bags/:id      adding -> POST to /bags
    const url = bag ? `${API}/bags/${bag._id}` : `${API}/bags`;
    const method = bag ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: getHeaders(),
      body: JSON.stringify({
        ...form,
        pickupStart: new Date(form.pickupStart).toISOString(),
        pickupEnd: new Date(form.pickupEnd).toISOString(),
      }),
    });
    const data = await res.json();
    if (res.ok) onSaved(data);
    else setError(data.message);
  };

  return (
    <div className="overlay">
      <div className="modal">
        <h2>{bag ? 'Edit bag' : 'Add new bag'}</h2>

        <label>Bag title</label>
        <input name="title" value={form.title} onChange={change} />

        <label>Description</label>
        <input name="description" value={form.description} onChange={change} />

        <div className="row">
          <div>
            <label>Original price (EGP)</label>
            <input name="originalPrice" type="number" value={form.originalPrice} onChange={change} />
          </div>
          <div>
            <label>Discounted price (EGP)</label>
            <input name="discountedPrice" type="number" value={form.discountedPrice} onChange={change} />
          </div>
        </div>

        <label>Quantity</label>
        <input name="quantityAvailable" type="number" value={form.quantityAvailable} onChange={change} />

        <div className="row">
          <div>
            <label>Pickup starts</label>
            <input name="pickupStart" type="datetime-local" value={form.pickupStart} onChange={change} />
          </div>
          <div>
            <label>Pickup ends</label>
            <input name="pickupEnd" type="datetime-local" value={form.pickupEnd} onChange={change} />
          </div>
        </div>

        {error && <p className="error">{error}</p>}

        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={save}>Save bag</button>
        </div>
      </div>
    </div>
  );
}