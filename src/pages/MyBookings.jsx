import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { store } from '../services/store';

export default function MyBookings() {
  const { user } = useAuth();
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');

  const load = () => {
    if (user) setBookings(store.getMyBookings(user.id));
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const cancel = (id) => {
    if (!window.confirm('Cancel this booking? Your seats will be released.')) return;
    try {
      store.cancelBooking(user.id, user.role, id);
      toast('Booking cancelled and seats released', 'success');
      load();
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const visibleBookings = useMemo(() => {
    if (filter === 'all') return bookings;
    return bookings.filter((b) => b.status === filter);
  }, [bookings, filter]);

  return (
    <>
      <div className="section-bar">
        <div>
          <h1>My bookings</h1>
          <p className="muted">Manage your e-tickets, seat passes, and cancellations.</p>
        </div>
        <div className="chips" style={{ marginTop: 0 }}>
          {['all', 'confirmed', 'cancelled'].map((f) => (
            <button
              key={f}
              className={`chip ${filter === f ? 'on' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {visibleBookings.length === 0 ? (
        <div className="panel center">
          <p className="muted">
            {bookings.length === 0
              ? 'You haven’t booked anything yet. Browse shows and pick your seats.'
              : `No ${filter} bookings found.`}
          </p>
          <Link to="/" className="btn" style={{ marginTop: '0.8rem' }}>Browse shows</Link>
        </div>
      ) : (
        <div className="list">
          {visibleBookings.map((b) => (
            <div className={`ticket ${b.status}`} key={b._id}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <span className={`status ${b.status}`}>{b.status}</span>
                  {b.show?.category && <span className="tag">{b.show.category}</span>}
                </div>
                <h3>{b.show?.title || 'Show removed'}</h3>
                {b.show && (
                  <p className="muted">
                    {b.show.venue}, {b.show.city} ·{' '}
                    {new Date(b.show.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </p>
                )}
                <div className="seat-pills">
                  {b.seats.map((seat) => (
                    <span key={seat} className="seat-pill">{seat}</span>
                  ))}
                </div>
                <p className="price">Total paid: ₹{b.totalAmount}</p>
              </div>
              <div className="ticket-side">
                <code>{b.bookingRef}</code>
                <div className="actions">
                  {b.show && (
                    <Link to={`/shows/${b.show._id}#reviews`} className="btn ghost small">
                      Review show
                    </Link>
                  )}
                  {b.status === 'confirmed' && (
                    <button className="btn ghost small danger" onClick={() => cancel(b._id)}>
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
