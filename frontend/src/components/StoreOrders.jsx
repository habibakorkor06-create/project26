import { useEffect, useState } from 'react';
import { getStoreOrders, markCollected } from '../ordersApi';
import './StoreOrders.css';

export default function StoreOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getStoreOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleCollect = async (id) => {
    setError('');
    try {
      await markCollected(id);
      // Update the status on screen without reloading
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, status: 'collected' } : o))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="store-orders">
      <h2>Incoming orders</h2>
      {error && <p className="store-orders-error">{error}</p>}
      {loading && <p className="muted">Loading orders...</p>}
      {!loading && orders.length === 0 && !error && (
        <p className="muted">No orders yet.</p>
      )}

      {orders.map((order) => (
        <div className="card store-order" key={order._id}>
          <div>
            <h3>{order.bag?.title || 'Bag no longer available'}</h3>
            <p className="muted">
              Customer: {order.customer?.name || 'Unknown'} · Quantity: {order.quantity}
            </p>
          </div>
          <div className="store-order-actions">
            <span className={`so-status so-${order.status}`}>{order.status}</span>
            {order.status === 'reserved' && (
              <button className="btn-primary" onClick={() => handleCollect(order._id)}>
                Mark as collected
              </button>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}