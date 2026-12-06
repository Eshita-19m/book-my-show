import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fallbackPoster, store } from '../services/store';

export default function Wishlist() {
  const { user, toggleWishlist } = useAuth();
  const toast = useToast();
  const [shows, setShows] = useState([]);

  useEffect(() => {
    if (user) setShows(store.getWishlist(user.id));
  }, [user?.id, user?.wishlist?.length]);

  const handleRemove = (e, showId) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(showId);
    setShows((prev) => prev.filter((s) => s._id !== showId));
    toast('Removed from wishlist', 'info');
  };

  return (
    <>
      <div className="section-bar">
        <div>
          <h1>My wishlist</h1>
          <p className="muted">Saved shows and upcoming events you want to book.</p>
        </div>
        <Link to="/" className="btn ghost small">Browse all shows</Link>
      </div>

      {shows.length === 0 ? (
        <div className="panel center">
          <p className="muted">Your wishlist is empty. Tap the heart icon on any show to save it here.</p>
          <Link to="/" className="btn" style={{ marginTop: '0.8rem' }}>Explore shows</Link>
        </div>
      ) : (
        <div className="grid">
          {shows.map((s) => {
            const seatsLeft = Math.max(0, s.rows * s.seatsPerRow - (s.bookedSeats?.length || 0));
            return (
              <article key={s._id} className="card">
                <button
                  type="button"
                  className="wish-btn on"
                  onClick={(e) => handleRemove(e, s._id)}
                  aria-label={`Remove ${s.title} from wishlist`}
                >
                  ♥
                </button>
                <Link to={`/shows/${s._id}`} className="card-link">
                  <div className="card-media">
                    <img
                      src={s.posterUrl || fallbackPoster(s.title, s.category)}
                      alt={s.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = fallbackPoster(s.title, s.category);
                      }}
                    />
                    <span className="tag card-badge-top">{s.category}</span>
                    {s.reviewCount > 0 && (
                      <span className="card-rating-overlay">
                        <span className="star-icon">★</span> {s.averageRating} ({s.reviewCount})
                      </span>
                    )}
                  </div>
                  <div className="card-body">
                    <h3>{s.title}</h3>
                    <p className="card-meta">{s.venue}, {s.city}</p>
                    <p className="card-meta">
                      {new Date(s.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                    <div className="card-foot">
                      <span className="price">From ₹{s.price}</span>
                      <span className="muted small-text">{seatsLeft} left</span>
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
