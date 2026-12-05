import { useEffect, useState } from 'react';
import { getMyOrders, cancelOrder } from '../ordersApi';
import './MyOrders.css';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getMyOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    setError('');
    try {
      await cancelOrder(id);
      // Update the status on screen without reloading
      setOrders((prev) =>
        prev.map((o) => (o._id === id ? { ...o, status: 'cancelled' } : o))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <p className="orders-message">Loading your orders...</p>;

  return (
    <div className="orders-page">
      <h2>My Orders</h2>
      {error && <p className="orders-error">{error}</p>}
      {orders.length === 0 && !error && (
        <p className="orders-message">You have no orders yet.</p>
      )}

      {orders.map((order) => (
        <div className="order-card" key={order._id}>
          <div className="order-info">
            <h3>{order.bag?.title || 'Bag no longer available'}</h3>
            <p>{order.store?.name} · {order.store?.address}</p>
            <p>Quantity: {order.quantity}</p>
            {order.bag && (
              <p>
                Pickup: {new Date(order.bag.pickupStart).toLocaleString()} to{' '}
                {new Date(order.bag.pickupEnd).toLocaleString()}
              </p>
            )}
          </div>
          <div className="order-actions">
            <span className={`status status-${order.status}`}>{order.status}</span>
            {order.status === 'reserved' && (
              <button onClick={() => handleCancel(order._id)}>Cancel</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}