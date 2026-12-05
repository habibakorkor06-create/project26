import { useEffect, useState } from 'react';
import { API, getHeaders } from '../storeApi';
import StoreForm from '../components/StoreForm';
import BagFormModal from '../components/BagFormModal';
import StoreOrders from '../components/StoreOrders';
import './StoreDashboard.css';

// Shows a date like "12/2/2026, 3:15 PM" (date and time, no seconds)
const formatDate = (date) =>
  new Date(date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });

export default function StoreDashboard() {
  const [store, setStore] = useState(null);           // my store (null = not created yet)
  const [bags, setBags] = useState([]);               // my bags
  const [showModal, setShowModal] = useState(false);  // is the popup open?
  const [editingBag, setEditingBag] = useState(null); // null = adding a new bag
  const [message, setMessage] = useState('');         // the success message

  // Load my store and my bags
  const loadData = async () => {
    const storeRes = await fetch(`${API}/stores/me`, { headers: getHeaders() });
    if (storeRes.ok) {
      setStore(await storeRes.json());
      const bagsRes = await fetch(`${API}/bags/my`, { headers: getHeaders() });
      setBags(await bagsRes.json());
    }
  };

  // Runs once when the page opens
  useEffect(() => {
    loadData();
  }, []);

  const showMessage = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 3000);
  };

  const openAdd = () => {
    setEditingBag(null);
    setShowModal(true);
  };

  const openEdit = (bag) => {
    setEditingBag(bag);
    setShowModal(true);
  };

  // After the popup saves: close it, reload the list, show a message
  const handleSaved = () => {
    setShowModal(false);
    loadData();
    showMessage('Bag saved successfully!');
  };

  const deleteBag = async (id) => {
    if (!window.confirm('Delete this bag?')) return;
    await fetch(`${API}/bags/${id}`, { method: 'DELETE', headers: getHeaders() });
    loadData();
    showMessage('Bag deleted');
  };

  return (
    <div className="dashboard">
      {/* No store yet -> show the create-store form */}
      {!store && <StoreForm onCreated={loadData} />}

      {/* Store exists -> show the bags */}
      {store && (
        <>
          <header className="page-head">
            <div>
              <h2>{store.name}</h2>
              <p className="muted">Manage your surprise bags</p>
            </div>
            <button className="btn-primary" onClick={openAdd}>+ Add new bag</button>
          </header>

          {bags.length === 0 && <p className="muted">No bags yet. Add your first bag.</p>}

          {bags.map((bag) => (
            <div className="card bag" key={bag._id}>
              <div>
                <h3>{bag.title}</h3>
                <p className="muted">{bag.description}</p>
                <div className="bag-meta">
                  <span className="price">{bag.discountedPrice} EGP</span>
                  <span className="old-price">{bag.originalPrice} EGP</span>
                  <span>{bag.quantityAvailable} left</span>
                  <span>
                    Pickup: {formatDate(bag.pickupStart)} – {formatDate(bag.pickupEnd)}
                  </span>
                </div>
              </div>
              <div className="bag-actions">
                <button className="edit-btn" onClick={() => openEdit(bag)}>Edit</button>
                <button className="icon-btn danger" onClick={() => deleteBag(bag._id)}>🗑</button>
              </div>
            </div>
          ))}
          <StoreOrders />
        </>
      )}

      {showModal && (
        <BagFormModal bag={editingBag} onClose={() => setShowModal(false)} onSaved={handleSaved} />
      )}
      {message && <div className="toast">{message}</div>}
    </div>
  );
}