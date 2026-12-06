import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fallbackPoster, MAX_SEATS, store, subscribeLive } from '../services/store';

function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function ShowDetails() {
  const { id } = useParams();
  const { user, toggleWishlist, isWishlisted } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [show, setShow] = useState(null);
  const [holds, setHolds] = useState([]);
  const [selected, setSelected] = useState([]);
  const [holdExpiresAt, setHoldExpiresAt] = useState(null);
  const [remainingMs, setRemainingMs] = useState(0);

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [comment, setComment] = useState('');
  const [editingReviewId, setEditingReviewId] = useState(null);

  const loadData = () => {
    try {
      const { show: fetchedShow, holds: fetchedHolds } = store.getShow(id);
      setShow(fetchedShow);
      setHolds(fetchedHolds);
      setReviews(store.getShowReviews(id));
      setMessages(store.getChatMessages(id));
      if (user) {
        const mine = fetchedHolds.filter((h) => h.userId === user.id);
        setSelected(mine.map((h) => h.seat));
        setHoldExpiresAt(mine.length > 0 ? mine[0].expiresAt : null);
      }
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, [id, user?.id]);

  useEffect(() => {
    return subscribeLive(({ event, payload }) => {
      if (event === 'seatsUpdated' && payload.showId === id) {
        loadData();
      } else if (event === 'holdsUpdated' && payload.showId === id) {
        setHolds(payload.holds || []);
        if (user) {
          const mine = (payload.holds || []).filter((h) => h.userId === user.id);
          setSelected(mine.map((h) => h.seat));
          setHoldExpiresAt(mine.length > 0 ? mine[0].expiresAt : null);
        }
      } else if (event === 'chatMessage' && payload.showId === id) {
        setMessages((prev) => [...prev, payload]);
      } else if (event === 'showsChanged' || event === 'dbChanged') {
        loadData();
      }
    });
  }, [id, user?.id]);

  useEffect(() => {
    if (!holdExpiresAt || selected.length === 0) {
      setRemainingMs(0);
      return;
    }
    const tick = () => {
      const diff = new Date(holdExpiresAt).getTime() - Date.now();
      if (diff <= 0) {
        setRemainingMs(0);
        setHoldExpiresAt(null);
        setSelected([]);
        if (user) store.releaseHold(user.id, id);
        toast('Your 5-minute seat hold expired', 'info');
      } else {
        setRemainingMs(diff);
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [holdExpiresAt, selected.length]);

  const heldByOthersSet = useMemo(() => {
    const now = Date.now();
    return new Set(
      holds
        .filter((h) => new Date(h.expiresAt).getTime() > now && (!user || h.userId !== user.id))
        .map((h) => h.seat)
    );
  }, [holds, user?.id]);

  const myReview = useMemo(
    () => (user ? reviews.find((r) => r.user?._id === user.id) : null),
    [reviews, user?.id]
  );

  if (!show) return <p className="muted">Loading show…</p>;

  const rowLetters = Array.from({ length: show.rows }, (_, i) => String.fromCharCode(65 + i));
  const seatNumbers = Array.from({ length: show.seatsPerRow }, (_, i) => i + 1);
  const total = selected.length * show.price;
  const remaining = show.rows * show.seatsPerRow - show.bookedSeats.length;
  const wishlisted = isWishlisted(show._id);

  const toggleSeat = (seat) => {
    if (show.bookedSeats.includes(seat) || heldByOthersSet.has(seat)) return;
    const isRemoving = selected.includes(seat);
    if (!isRemoving && selected.length >= MAX_SEATS) {
      toast(`You can select up to ${MAX_SEATS} seats`, 'error');
      return;
    }
    const nextSeats = isRemoving ? selected.filter((s) => s !== seat) : [...selected, seat];

    if (!user) {
      setSelected(nextSeats);
      return;
    }
    try {
      const res = store.holdSeats(user.id, id, nextSeats);
      setSelected(res.myHeldSeats);
      setHolds(res.holds);
      setHoldExpiresAt(res.expiresAt);
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const clearSelection = () => {
    if (!user) {
      setSelected([]);
      return;
    }
    const res = store.releaseHold(user.id, id);
    setSelected([]);
    setHolds(res.holds);
    setHoldExpiresAt(null);
  };

  const handleBook = () => {
    if (!user) return navigate('/login', { state: { from: `/shows/${id}` } });
    try {
      const booking = store.createBooking(user.id, id, selected);
      toast(`Booked! Reference ${booking.bookingRef}.`, 'success');
      setSelected([]);
      setHoldExpiresAt(null);
      navigate('/my-bookings');
    } catch (e) {
      toast(e.message, 'error');
    }
  };

  const handleWishlist = () => {
    if (!user) {
      toast('Log in to save shows to your wishlist', 'info');
      return navigate('/login', { state: { from: `/shows/${id}` } });
    }
    const added = toggleWishlist(show._id);
    toast(added ? 'Added to wishlist' : 'Removed from wishlist', 'success');
  };

  const sendChat = (e) => {
    e.preventDefault();
    if (!text.trim() || !user) return;
    const msg = store.sendChatMessage(user, id, text);
    setMessages((prev) => [...prev, msg]);
    setText('');
  };

  const submitReview = (e) => {
    e.preventDefault();
    if (comment.trim().length < 3) return toast('Please enter at least 3 characters', 'error');
    try {
      if (editingReviewId) {
        store.updateReview(user.id, id, editingReviewId, { rating, title: reviewTitle, comment });
        toast('Review updated', 'success');
      } else {
        store.createReview(user.id, id, { rating, title: reviewTitle, comment });
        toast('Thanks for your review!', 'success');
      }
      setEditingReviewId(null);
      setReviewTitle('');
      setComment('');
      setRating(5);
      loadData();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const startEditReview = (r) => {
    setEditingReviewId(r._id);
    setRating(r.rating);
    setReviewTitle(r.title || '');
    setComment(r.comment);
  };

  const deleteReview = (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      store.deleteReview(user.id, user.role, id, reviewId);
      toast('Review deleted', 'info');
      loadData();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="detail">
      <div className="detail-main">
        <section className="detail-banner">
          <div className="detail-head">
            <img
              src={show.posterUrl || fallbackPoster(show.title, show.category)}
              alt={show.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = fallbackPoster(show.title, show.category);
              }}
            />
            <div>
              <div className="detail-badges">
                <span className="tag">{show.category}</span>
                {show.reviewCount > 0 && (
                  <span className="rating-pill">
                    <span className="star-icon">★</span> {show.averageRating} · {show.reviewCount}{' '}
                    {show.reviewCount === 1 ? 'review' : 'reviews'}
                  </span>
                )}
              </div>
              <h1>{show.title}</h1>
              <p className="muted">{show.venue}, {show.city}</p>
              <p>{new Date(show.date).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })}</p>
              {show.description && <p className="muted" style={{ marginTop: '0.5rem' }}>{show.description}</p>}
              <div className="detail-actions-row">
                <span className="tag">₹{show.price} per seat · {remaining} seats left</span>
                <button type="button" className="btn ghost small" onClick={handleWishlist}>
                  {wishlisted ? '♥ Saved in wishlist' : '♡ Save to wishlist'}
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="seat-stage-card">
          <div className="screen" aria-hidden="true">Stage / Screen This Way</div>
          <div className="seat-map" role="group" aria-label="Seat map">
            {rowLetters.map((r) => (
              <div className="seat-row" key={r}>
                <span className="row-label">{r}</span>
                {seatNumbers.map((n) => {
                  const seat = `${r}${n}`;
                  const taken = show.bookedSeats.includes(seat);
                  const heldByOther = !taken && heldByOthersSet.has(seat);
                  const on = selected.includes(seat);
                  return (
                    <button
                      key={seat}
                      className={`seat ${taken ? 'taken' : heldByOther ? 'held' : on ? 'picked' : ''}`}
                      disabled={taken || heldByOther}
                      onClick={() => toggleSeat(seat)}
                      aria-label={`Seat ${seat} ${
                        taken ? 'booked' : heldByOther ? 'held by another user' : on ? 'selected' : 'available'
                      }`}
                      aria-pressed={on}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="legend">
            <span><i className="seat" /> Available</span>
            <span><i className="seat picked" /> Selected</span>
            <span><i className="seat held" /> Held</span>
            <span><i className="seat taken" /> Booked</span>
          </div>
        </div>

        <section className="reviews-section" id="reviews">
          <div className="reviews-header">
            <div>
              <h2>Audience reviews</h2>
              <p className="muted small-text">
                {show.reviewCount > 0
                  ? `Rated ${show.averageRating} out of 5 based on ${show.reviewCount} ${show.reviewCount === 1 ? 'review' : 'reviews'}`
                  : 'No reviews yet — be the first to share your thoughts!'}
              </p>
            </div>
          </div>

          {user && (!myReview || editingReviewId) && (
            <form className="review-form" onSubmit={submitReview}>
              <b>{editingReviewId ? 'Edit your review' : 'Write a review'}</b>
              <div className="star-picker" role="group" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className={`star-btn ${star <= rating ? 'on' : ''}`}
                    onClick={() => setRating(star)}
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <input
                placeholder="Headline (optional)"
                maxLength={100}
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
              />
              <textarea
                rows="3"
                placeholder="How was the venue, atmosphere, and show?"
                maxLength={1000}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <div className="row" style={{ marginTop: 0 }}>
                <button className="btn small">{editingReviewId ? 'Update review' : 'Post review'}</button>
                {editingReviewId && (
                  <button
                    type="button"
                    className="btn ghost small"
                    onClick={() => {
                      setEditingReviewId(null);
                      setReviewTitle('');
                      setComment('');
                      setRating(5);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}

          {!user && (
            <p className="muted small-text" style={{ marginBottom: '1rem' }}>
              Log in to leave a rating and review.
            </p>
          )}

          <div className="review-list">
            {reviews.map((r) => {
              const isMine = user && r.user?._id === user.id;
              const canDelete = isMine || user?.role === 'admin';
              return (
                <article key={r._id} className="review-card">
                  <div className="review-top">
                    <div>
                      <b>{r.user?.name || 'Audience member'}</b>
                      {r.verifiedBooking && <span className="verified-badge">✓ Verified ticket</span>}
                      <div className="small-text muted">
                        {'★'.repeat(Math.round(r.rating))}{'☆'.repeat(5 - Math.round(r.rating))} ·{' '}
                        {new Date(r.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                      </div>
                    </div>
                    {(isMine || canDelete) && (
                      <div className="actions">
                        {isMine && !editingReviewId && (
                          <button type="button" className="btn ghost small" onClick={() => startEditReview(r)}>
                            Edit
                          </button>
                        )}
                        {canDelete && (
                          <button type="button" className="btn ghost small danger" onClick={() => deleteReview(r._id)}>
                            Delete
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  {r.title && <p style={{ fontWeight: 700, marginTop: '0.45rem' }}>{r.title}</p>}
                  <p style={{ marginTop: '0.25rem' }}>{r.comment}</p>
                </article>
              );
            })}
          </div>
        </section>
      </div>

      <aside className="side">
        <div className="panel">
          <h3>Your selection</h3>
          {selected.length === 0 ? (
            <p className="muted">Tap available seats on the map to reserve them for 5 minutes.</p>
          ) : (
            <>
              <div className="seat-pills">
                {selected.map((s) => (
                  <span key={s} className="seat-pill">{s}</span>
                ))}
              </div>
              {user && remainingMs > 0 && (
                <div className="hold-banner">
                  <span>Seats held for you</span>
                  <span>{formatCountdown(remainingMs)}</span>
                </div>
              )}
              <p className="price" style={{ marginTop: '0.6rem' }}>Total ₹{total}</p>
            </>
          )}
          <button className="btn full" disabled={selected.length === 0} onClick={handleBook}>
            {user ? 'Confirm & book tickets' : 'Log in to book'}
          </button>
          {selected.length > 0 && (
            <button type="button" className="btn ghost full small" onClick={clearSelection}>
              Release selection
            </button>
          )}
        </div>

        <div className="panel">
          <h3>Live room chat</h3>
          <div className="chat-log">
            {messages.length === 0 && <p className="muted">Nobody has said anything yet.</p>}
            {messages.map((m, i) => (
              <p key={m.id || i}><b>{m.user}:</b> {m.text}</p>
            ))}
          </div>
          {user ? (
            <form className="chat-form" onSubmit={sendChat}>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Message other viewers"
                maxLength={300}
              />
              <button className="btn small">Send</button>
            </form>
          ) : (
            <p className="muted small-text">Log in to join the live show chat.</p>
          )}
        </div>
      </aside>
    </div>
  );
}
