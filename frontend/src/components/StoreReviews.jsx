import { useEffect, useState } from 'react';
import { useAuth } from '../AuthContext';
import './StoreReviews.css';

const API = 'http://localhost:3000/api';

const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});

function Stars({ value }) {
  return (
    <span className="rv-stars" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(value) ? 'on' : ''}>★</span>
      ))}
    </span>
  );
}

export default function StoreReviews({ storeId }) {
  const { user } = useAuth();
  const myId = user?.id || user?._id;

  const [data, setData] = useState({ averageRating: null, count: 0, reviews: [] });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const res = await fetch(`${API}/stores/${storeId}/reviews`);
    setData(await res.json());
  };
  useEffect(() => { load(); }, [storeId]);

  const reset = () => { setEditingId(null); setComment(''); setRating(5); };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const url = editingId ? `${API}/reviews/${editingId}` : `${API}/stores/${storeId}/reviews`;
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ rating, comment }),
      });
      const body = await res.json();
      if (!res.ok) return setError(body.message);
      reset();
      load();
    } catch {
      setError('Cannot reach the server.');
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (r) => {
    setEditingId(r._id);
    setRating(r.rating);
    setComment(r.comment || '');
  };

  const remove = async (id) => {
    await fetch(`${API}/reviews/${id}`, { method: 'DELETE', headers: authHeaders() });
    load();
  };

  return (
    <section className="rv">
      <div className="rv-summary">
        <h2>Reviews</h2>
        {data.averageRating ? (
          <>
            <span className="rv-average">{data.averageRating}</span>
            <div>
              <Stars value={data.averageRating} />
              <div className="rv-count">{data.count} review{data.count === 1 ? '' : 's'}</div>
            </div>
          </>
        ) : (
          <span className="rv-count">No reviews yet</span>
        )}
      </div>

      {user?.role === 'customer' && (
        <form className="rv-form" onSubmit={submit}>
          <h3>{editingId ? 'Edit your review' : 'Leave a review'}</h3>

          <div className="rv-picker" role="radiogroup" aria-label="Your rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                className={n <= rating ? 'on' : ''}
                onClick={() => setRating(n)}
                aria-label={`${n} stars`}
              >
                ★
              </button>
            ))}
          </div>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell others about your bag"
          />

          <div className="rv-actions">
            <button className="rv-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Save changes' : 'Post review'}
            </button>
            {editingId && (
              <button className="rv-secondary" type="button" onClick={reset}>
                Cancel
              </button>
            )}
          </div>

          {error && <p className="rv-error">{error}</p>}
        </form>
      )}

      {data.reviews.length === 0 && (
        <p className="rv-empty">Be the first to review this store.</p>
      )}

      {data.reviews.map((r) => (
        <article className="rv-card" key={r._id}>
          <div className="rv-avatar">{(r.customer?.name || '?').charAt(0).toUpperCase()}</div>
          <div className="rv-body">
            <div className="rv-top">
              <span className="rv-name">{r.customer?.name}</span>
              <Stars value={r.rating} />
              <span className="rv-date">{new Date(r.createdAt).toLocaleDateString()}</span>
            </div>
            {r.comment && <p className="rv-comment">{r.comment}</p>}
            {r.customer?._id === myId && (
              <div className="rv-mine">
                <button className="rv-link" onClick={() => startEdit(r)}>Edit</button>
                <button className="rv-link danger" onClick={() => remove(r._id)}>Delete</button>
              </div>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
