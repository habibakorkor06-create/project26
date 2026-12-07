import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { API, getHeaders } from '../storeApi';
import './BrowseBags.css';

const CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'restaurant', label: 'Restaurant' },
  { value: 'cafe', label: 'Cafe' },
  { value: 'grocery', label: 'Grocery' },
  { value: 'other', label: 'Other' },
];

// Shows a date like "12/2/2026, 3:15 PM"
const formatDate = (date) =>
  new Date(date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });

export default function BrowseBags() {
  const [category, setCategory] = useState('all');
  const [bags, setBags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reservingId, setReservingId] = useState(null); // the bag being reserved right now
  const [order, setOrder] = useState(null);             // the confirmed order (shows the popup)
  const [notice, setNotice] = useState('');             // an error message after a failed reserve
  const [refresh, setRefresh] = useState(0);            // change it to reload the list

  // Load the available bags whenever the category changes (or after a reservation)
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetch(`${API}/bags?category=${category}`, { headers: getHeaders() })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Could not load bags');
        if (!cancelled) setBags(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof TypeError ? 'Cannot reach the server.' : err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [category, refresh]);

  const reserve = async (bag) => {
    setReservingId(bag._id);
    setNotice('');
    try {
      const res = await fetch(`${API}/orders`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ bagId: bag._id, quantity: 1 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Could not reserve this bag');
      setOrder(data); // opens the confirmation
    } catch (err) {
      setNotice(err instanceof TypeError ? 'Cannot reach the server.' : err.message);
    } finally {
      setReservingId(null);
      setRefresh((n) => n + 1); // reload so the quantity is up to date
    }
  };

  return (
    <div className="browse">
      <header className="browse-head">
        <h2>Available bags</h2>
        <p className="browse-muted">Reserve a surprise bag and pick it up during its time window.</p>
      </header>

      <div className="browse-filters">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            className={`browse-chip ${category === c.value ? 'active' : ''}`}
            onClick={() => setCategory(c.value)}
          >
            {c.label}
          </button>
        ))}
      </div>

      {notice && <div className="browse-notice">{notice}</div>}
      {error && <div className="browse-notice">{error}</div>}
      {loading && <p className="browse-muted">Loading bags...</p>}
      {!loading && !error && bags.length === 0 && (
        <p className="browse-muted">No bags available in this category right now.</p>
      )}

      <div className="browse-grid">
        {bags.map((bag) => (
          <div className="browse-card" key={bag._id}>
            <div className="browse-card-top">
              <span className="browse-tag">{bag.store?.category}</span>
              <span className="browse-left">{bag.quantityAvailable} left</span>
            </div>

            <h3>{bag.title}</h3>
            <p className="browse-store">
              {bag.store?.name} · {bag.store?.address}
            </p>
            {bag.store?._id && (
              <p>
                <Link to={`/stores/${bag.store._id}`}>See reviews</Link>
              </p>
            )}
            {bag.description && <p className="browse-muted">{bag.description}</p>}

            <div className="browse-price">
              <strong>{bag.discountedPrice} EGP</strong>
              <s>{bag.originalPrice} EGP</s>
            </div>

            <p className="browse-pickup">
              Pickup: {formatDate(bag.pickupStart)} – {formatDate(bag.pickupEnd)}
            </p>

            <button
              className="browse-reserve"
              disabled={reservingId === bag._id}
              onClick={() => reserve(bag)}
            >
              {reservingId === bag._id ? 'Reserving...' : 'Reserve'}
            </button>
          </div>
        ))}
      </div>

      {order && (
        <div className="browse-overlay" onClick={() => setOrder(null)}>
          <div className="browse-modal" onClick={(e) => e.stopPropagation()}>
            <div className="browse-check">✓</div>
            <h2>Reservation confirmed</h2>
            <p className="browse-muted">Show this at the store when you pick up your bag.</p>

            <div className="browse-summary">
              <div><span>Bag</span><strong>{order.bag?.title}</strong></div>
              <div><span>Store</span><strong>{order.store?.name}</strong></div>
              <div><span>Address</span><strong>{order.store?.address}</strong></div>
              <div><span>Quantity</span><strong>{order.quantity}</strong></div>
              <div>
                <span>Total to pay</span>
                <strong>{order.bag?.discountedPrice * order.quantity} EGP</strong>
              </div>
              <div className="browse-pickup-box">
                <span>Pickup time</span>
                <strong>
                  {formatDate(order.bag?.pickupStart)} – {formatDate(order.bag?.pickupEnd)}
                </strong>
              </div>
            </div>

            <button className="browse-reserve" onClick={() => setOrder(null)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}
