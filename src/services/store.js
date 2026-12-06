const DB_KEY = 'bms_db_v1';
const SESSION_KEY = 'bms_session_user_id';
const CHANNEL_NAME = 'bms_live_sync_v1';

export const MAX_SEATS = 8;
export const HOLD_DURATION_MS = 5 * 60 * 1000;

const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel(CHANNEL_NAME) : null;

function broadcast(event, payload = {}) {
  if (channel) {
    channel.postMessage({ event, payload, ts: Date.now() });
  }
}

export function subscribeLive(onEvent) {
  const handleMessage = (e) => onEvent(e.data);
  const handleStorage = (e) => {
    if (e.key === DB_KEY) onEvent({ event: 'dbChanged', payload: {} });
  };
  if (channel) channel.addEventListener('message', handleMessage);
  window.addEventListener('storage', handleStorage);
  return () => {
    if (channel) channel.removeEventListener('message', handleMessage);
    window.removeEventListener('storage', handleStorage);
  };
}

export function fallbackPoster(title = 'Showtime', category = 'Live') {
  const safeTitle = String(title).slice(0, 26).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const safeCat = String(category).toUpperCase().replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="560" viewBox="0 0 400 560">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#220915"/>
        <stop offset="55%" stop-color="#681430"/>
        <stop offset="100%" stop-color="#140812"/>
      </linearGradient>
    </defs>
    <rect width="400" height="560" fill="url(#g)"/>
    <circle cx="320" cy="95" r="110" fill="#f4b942" fill-opacity="0.16"/>
    <circle cx="70" cy="460" r="140" fill="#e11d48" fill-opacity="0.22"/>
    <text x="32" y="72" fill="#f4b942" font-family="system-ui,sans-serif" font-size="16" font-weight="700" letter-spacing="3">${safeCat}</text>
    <text x="32" y="470" fill="#ffffff" font-family="system-ui,sans-serif" font-size="28" font-weight="800">${safeTitle}</text>
    <text x="32" y="508" fill="#d8cad6" font-family="system-ui,sans-serif" font-size="14">BOOKMYSHOW LIVE</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const inDays = (d, h = 19) => {
  const t = new Date();
  t.setDate(t.getDate() + d);
  t.setHours(h, 0, 0, 0);
  return t.toISOString();
};

const uid = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;

function createSeedDB() {
  const adminId = 'usr_admin_1';
  const userId = 'usr_demo_1';

  const shows = [
    {
      _id: 'show_neon',
      title: 'Neon Skyline',
      category: 'Movie',
      city: 'Gurugram',
      venue: 'PVR IMAX Ambience Mall',
      date: inDays(2, 19),
      price: 320,
      posterUrl: 'https://picsum.photos/seed/neonskyline/500/700',
      rows: 6,
      seatsPerRow: 10,
      bookedSeats: ['C4', 'C5', 'C6', 'D5'],
      description: 'A neo-noir sci-fi thriller set in a rain-drenched future Delhi with Dolby Atmos sound.',
      averageRating: 4.8,
      reviewCount: 2,
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'show_arijit',
      title: 'Arijit Singh Live in Concert',
      category: 'Concert',
      city: 'Delhi',
      venue: 'Jawaharlal Nehru Stadium',
      date: inDays(10, 18),
      price: 1650,
      posterUrl: 'https://picsum.photos/seed/arijitconcert/500/700',
      rows: 8,
      seatsPerRow: 14,
      bookedSeats: ['A5', 'A6', 'A7', 'A8', 'B6', 'B7'],
      description: 'An unforgettable stadium night of unplugged ballads and symphony-backed chartbusters.',
      averageRating: 5,
      reviewCount: 1,
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'show_monsoon',
      title: 'The Last Monsoon',
      category: 'Movie',
      city: 'Mumbai',
      venue: 'INOX Maison Jio World',
      date: inDays(3, 21),
      price: 380,
      posterUrl: 'https://picsum.photos/seed/lastmonsoon/500/700',
      rows: 6,
      seatsPerRow: 10,
      bookedSeats: ['B3', 'B4'],
      description: 'An intimate family drama shot on 35mm film about one final coastal summer.',
      averageRating: 4.5,
      reviewCount: 1,
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'show_comedy',
      title: 'Late Night Stand-up Special',
      category: 'Comedy',
      city: 'Bengaluru',
      venue: 'The Underground Comedy Club',
      date: inDays(5, 20),
      price: 599,
      posterUrl: 'https://picsum.photos/seed/standupclub/500/700',
      rows: 6,
      seatsPerRow: 10,
      bookedSeats: ['A1', 'A2', 'C3', 'C4'],
      description: 'Five touring headliners testing brand-new hour sets—no phones, pure crowd work.',
      averageRating: 0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'show_hamlet',
      title: 'Hamlet: Reimagined',
      category: 'Theatre',
      city: 'Delhi',
      venue: 'Kamani Auditorium',
      date: inDays(8, 18),
      price: 490,
      posterUrl: 'https://picsum.photos/seed/hamletstage/500/700',
      rows: 7,
      seatsPerRow: 12,
      bookedSeats: ['D4', 'D5', 'D6'],
      description: 'Shakespeare’s classic tragedy staged with live cello and stark architectural lighting.',
      averageRating: 0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'show_derby',
      title: 'Delhi Derby: FC vs United',
      category: 'Sports',
      city: 'Delhi',
      venue: 'Ambedkar Stadium',
      date: inDays(12, 17),
      price: 450,
      posterUrl: 'https://picsum.photos/seed/footballderby/500/700',
      rows: 8,
      seatsPerRow: 12,
      bookedSeats: ['B1', 'B2', 'B3', 'B4', 'C7', 'C8'],
      description: 'The fiercest local football rivalry under the floodlights—full 90-minute action.',
      averageRating: 0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'show_synth',
      title: 'Midnight Synthwave Festival',
      category: 'Concert',
      city: 'Mumbai',
      venue: 'NSCI Dome Worli',
      date: inDays(15, 20),
      price: 1200,
      posterUrl: 'https://picsum.photos/seed/synthfestival/500/700',
      rows: 7,
      seatsPerRow: 12,
      bookedSeats: ['A3', 'A4'],
      description: 'Laser projection mapping meets analog synthesizers across four live electronic acts.',
      averageRating: 0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      _id: 'show_galaxy',
      title: 'Orbit Zero: Director’s Cut',
      category: 'Movie',
      city: 'Bengaluru',
      venue: 'PVR Forum Rex Walk',
      date: inDays(4, 19),
      price: 340,
      posterUrl: 'https://picsum.photos/seed/orbitzero/500/700',
      rows: 6,
      seatsPerRow: 10,
      bookedSeats: ['E5', 'E6'],
      description: 'Deep-space rescue mission remastered for giant laser projection.',
      averageRating: 0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    },
  ];

  const users = [
    {
      _id: adminId,
      name: 'Admin',
      email: 'admin@showtime.com',
      password: 'admin123',
      role: 'admin',
      wishlist: ['show_arijit'],
    },
    {
      _id: userId,
      name: 'Demo User',
      email: 'user@showtime.com',
      password: 'user123',
      role: 'user',
      wishlist: ['show_neon', 'show_arijit'],
    },
  ];

  const bookings = [
    {
      _id: 'bk_seed_1',
      bookingRef: 'BMS-8K2M4Q',
      user: userId,
      show: 'show_neon',
      seats: ['C4', 'C5'],
      totalAmount: 640,
      status: 'confirmed',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      _id: 'bk_seed_2',
      bookingRef: 'BMS-4R9T7W',
      user: adminId,
      show: 'show_arijit',
      seats: ['A5', 'A6', 'A7'],
      totalAmount: 4950,
      status: 'confirmed',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  const reviews = [
    {
      _id: 'rev_seed_1',
      show: 'show_neon',
      user: userId,
      rating: 5,
      title: 'Jaw-dropping IMAX visuals',
      comment: 'The sound mix and neon cinematography made every seat feel immersive. Worth booking early!',
      verifiedBooking: true,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      _id: 'rev_seed_2',
      show: 'show_neon',
      user: adminId,
      rating: 4.5,
      title: 'Tight pacing and great atmosphere',
      comment: 'Loved the world-building and score. Screen calibration at PVR Ambience was spotless.',
      verifiedBooking: false,
      createdAt: new Date(Date.now() - 43200000).toISOString(),
    },
    {
      _id: 'rev_seed_3',
      show: 'show_arijit',
      user: adminId,
      rating: 5,
      title: 'Unmatched live vocals',
      comment: 'Acoustic medley in the second half had the entire stadium singing along.',
      verifiedBooking: true,
      createdAt: new Date(Date.now() - 36000000).toISOString(),
    },
    {
      _id: 'rev_seed_4',
      show: 'show_monsoon',
      user: userId,
      rating: 4.5,
      title: 'Heartfelt storytelling',
      comment: 'Beautifully acted and quietly emotional from start to finish.',
      verifiedBooking: false,
      createdAt: new Date(Date.now() - 20000000).toISOString(),
    },
  ];

  return {
    users,
    shows,
    bookings,
    holds: [],
    reviews,
    chats: {},
  };
}

function readDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) {
      const seed = createSeedDB();
      localStorage.setItem(DB_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.shows) || !Array.isArray(parsed.users)) {
      const seed = createSeedDB();
      localStorage.setItem(DB_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    const seed = createSeedDB();
    localStorage.setItem(DB_KEY, JSON.stringify(seed));
    return seed;
  }
}

function writeDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function pruneExpiredHolds(db, showId = null) {
  const now = Date.now();
  const before = db.holds.length;
  db.holds = db.holds.filter((h) => {
    if (showId && h.show !== showId) return true;
    return new Date(h.expiresAt).getTime() > now;
  });
  return db.holds.length !== before;
}

function sanitizeUser(u) {
  return {
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    wishlist: [...(u.wishlist || [])],
  };
}

function normalizeSeats(seats) {
  if (!Array.isArray(seats)) return [];
  return [...new Set(seats.map((s) => String(s).trim().toUpperCase()).filter(Boolean))];
}

function recomputeShowRating(db, showId) {
  const show = db.shows.find((s) => s._id === showId);
  if (!show) return;
  const list = db.reviews.filter((r) => r.show === showId);
  show.reviewCount = list.length;
  if (list.length === 0) {
    show.averageRating = 0;
  } else {
    const sum = list.reduce((acc, r) => acc + Number(r.rating), 0);
    show.averageRating = Math.round((sum / list.length) * 10) / 10;
  }
}

export const store = {
  // ---- Auth ----
  getCurrentUser() {
    const userId = localStorage.getItem(SESSION_KEY);
    if (!userId) return null;
    const db = readDB();
    const user = db.users.find((u) => u._id === userId);
    return user ? sanitizeUser(user) : null;
  },

  register({ name, email, password }) {
    const db = readDB();
    const cleanEmail = String(email).trim().toLowerCase();
    if (db.users.some((u) => u.email === cleanEmail)) {
      throw new Error('An account with this email already exists');
    }
    const newUser = {
      _id: uid('usr'),
      name: String(name).trim(),
      email: cleanEmail,
      password,
      role: 'user',
      wishlist: [],
    };
    db.users.push(newUser);
    writeDB(db);
    localStorage.setItem(SESSION_KEY, newUser._id);
    return sanitizeUser(newUser);
  },

  login({ email, password }) {
    const db = readDB();
    const cleanEmail = String(email).trim().toLowerCase();
    const user = db.users.find((u) => u.email === cleanEmail && u.password === password);
    if (!user) {
      throw new Error('Invalid email or password');
    }
    localStorage.setItem(SESSION_KEY, user._id);
    return sanitizeUser(user);
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
  },

  // ---- Shows ----
  getShows({ search = '', category = 'All', city = '', sort = 'date' } = {}) {
    const db = readDB();
    let list = [...db.shows];
    if (category && category !== 'All') {
      list = list.filter((s) => s.category === category);
    }
    if (city.trim()) {
      const qCity = city.trim().toLowerCase();
      list = list.filter((s) => s.city.toLowerCase().includes(qCity));
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (s) => s.title.toLowerCase().includes(q) || s.venue.toLowerCase().includes(q)
      );
    }

    if (sort === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0));
    else list.sort((a, b) => new Date(a.date) - new Date(b.date));

    return list;
  },

  getShow(showId) {
    const db = readDB();
    const changed = pruneExpiredHolds(db, showId);
    if (changed) writeDB(db);
    const show = db.shows.find((s) => s._id === showId);
    if (!show) throw new Error('Show not found');
    const holds = db.holds
      .filter((h) => h.show === showId)
      .map((h) => ({ seat: h.seat, userId: h.user, expiresAt: h.expiresAt }));
    return { show, holds };
  },

  createShow(data) {
    const db = readDB();
    const show = {
      _id: uid('show'),
      title: data.title.trim(),
      description: data.description || '',
      category: data.category,
      city: data.city.trim(),
      venue: data.venue.trim(),
      date: data.date,
      price: Number(data.price),
      posterUrl: data.posterUrl || '',
      rows: Number(data.rows) || 6,
      seatsPerRow: Number(data.seatsPerRow) || 10,
      bookedSeats: [],
      averageRating: 0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    };
    db.shows.push(show);
    writeDB(db);
    broadcast('showsChanged');
    return show;
  },

  updateShow(showId, data) {
    const db = readDB();
    const idx = db.shows.findIndex((s) => s._id === showId);
    if (idx === -1) throw new Error('Show not found');
    db.shows[idx] = {
      ...db.shows[idx],
      title: data.title.trim(),
      description: data.description || '',
      category: data.category,
      city: data.city.trim(),
      venue: data.venue.trim(),
      date: data.date,
      price: Number(data.price),
      posterUrl: data.posterUrl || '',
      rows: Number(data.rows) || db.shows[idx].rows,
      seatsPerRow: Number(data.seatsPerRow) || db.shows[idx].seatsPerRow,
    };
    writeDB(db);
    broadcast('showsChanged');
    return db.shows[idx];
  },

  deleteShow(showId) {
    const db = readDB();
    db.shows = db.shows.filter((s) => s._id !== showId);
    db.holds = db.holds.filter((h) => h.show !== showId);
    db.reviews = db.reviews.filter((r) => r.show !== showId);
    writeDB(db);
    broadcast('showsChanged');
  },

  // ---- Seat Holds ----
  holdSeats(userId, showId, seats) {
    const db = readDB();
    pruneExpiredHolds(db, showId);
    const show = db.shows.find((s) => s._id === showId);
    if (!show) throw new Error('Show not found');

    const uniqueSeats = normalizeSeats(seats);
    if (uniqueSeats.length === 0) {
      db.holds = db.holds.filter((h) => !(h.show === showId && h.user === userId));
      writeDB(db);
      const holds = db.holds
        .filter((h) => h.show === showId)
        .map((h) => ({ seat: h.seat, userId: h.user, expiresAt: h.expiresAt }));
      broadcast('holdsUpdated', { showId, holds });
      return { holds, expiresAt: null, myHeldSeats: [] };
    }

    if (uniqueSeats.length > MAX_SEATS) {
      throw new Error(`You can hold at most ${MAX_SEATS} seats at a time`);
    }

    const bookedConflict = uniqueSeats.find((s) => show.bookedSeats.includes(s));
    if (bookedConflict) throw new Error(`Seat ${bookedConflict} is already booked`);

    const heldConflict = db.holds.find(
      (h) => h.show === showId && uniqueSeats.includes(h.seat) && h.user !== userId
    );
    if (heldConflict) throw new Error(`Seat ${heldConflict.seat} is currently held by another user`);

    const expiresAt = new Date(Date.now() + HOLD_DURATION_MS).toISOString();
    db.holds = db.holds.filter((h) => !(h.show === showId && h.user === userId));
    uniqueSeats.forEach((seat) => {
      db.holds.push({ show: showId, seat, user: userId, expiresAt });
    });

    writeDB(db);
    const holds = db.holds
      .filter((h) => h.show === showId)
      .map((h) => ({ seat: h.seat, userId: h.user, expiresAt: h.expiresAt }));
    broadcast('holdsUpdated', { showId, holds });
    return { holds, expiresAt, myHeldSeats: uniqueSeats };
  },

  releaseHold(userId, showId) {
    return this.holdSeats(userId, showId, []);
  },

  // ---- Bookings ----
  createBooking(userId, showId, seats) {
    const db = readDB();
    pruneExpiredHolds(db, showId);
    const show = db.shows.find((s) => s._id === showId);
    if (!show) throw new Error('Show not found');

    const uniqueSeats = normalizeSeats(seats);
    if (uniqueSeats.length === 0) throw new Error('Select at least one seat');
    if (uniqueSeats.length > MAX_SEATS) throw new Error(`Maximum ${MAX_SEATS} seats per booking`);

    const heldConflict = db.holds.find(
      (h) => h.show === showId && uniqueSeats.includes(h.seat) && h.user !== userId
    );
    if (heldConflict) throw new Error(`Seat ${heldConflict.seat} is held by another user`);

    const bookedConflict = uniqueSeats.find((s) => show.bookedSeats.includes(s));
    if (bookedConflict) throw new Error(`Seat ${bookedConflict} was just booked by someone else`);

    show.bookedSeats = [...show.bookedSeats, ...uniqueSeats];
    db.holds = db.holds.filter((h) => !(h.show === showId && uniqueSeats.includes(h.seat)));

    const booking = {
      _id: uid('bk'),
      bookingRef: 'BMS-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
      user: userId,
      show: showId,
      seats: uniqueSeats,
      totalAmount: uniqueSeats.length * show.price,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };
    db.bookings.unshift(booking);
    writeDB(db);

    const holds = db.holds
      .filter((h) => h.show === showId)
      .map((h) => ({ seat: h.seat, userId: h.user, expiresAt: h.expiresAt }));
    broadcast('seatsUpdated', { showId, bookedSeats: show.bookedSeats });
    broadcast('holdsUpdated', { showId, holds });
    broadcast('bookingActivity', { bookingRef: booking.bookingRef, showTitle: show.title });
    return booking;
  },

  getMyBookings(userId) {
    const db = readDB();
    return db.bookings
      .filter((b) => b.user === userId)
      .map((b) => ({
        ...b,
        show: db.shows.find((s) => s._id === b.show) || null,
      }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  cancelBooking(userId, role, bookingId) {
    const db = readDB();
    const booking = db.bookings.find((b) => b._id === bookingId);
    if (!booking) throw new Error('Booking not found');
    if (booking.user !== userId && role !== 'admin') {
      throw new Error('You can only cancel your own bookings');
    }
    if (booking.status === 'cancelled') {
      throw new Error('Booking is already cancelled');
    }

    booking.status = 'cancelled';
    booking.cancelledAt = new Date().toISOString();

    const show = db.shows.find((s) => s._id === booking.show);
    if (show) {
      show.bookedSeats = show.bookedSeats.filter((s) => !booking.seats.includes(s));
      broadcast('seatsUpdated', { showId: show._id, bookedSeats: show.bookedSeats });
    }
    writeDB(db);
    broadcast('bookingActivity', { bookingRef: booking.bookingRef, cancelled: true });
    return booking;
  },

  getAllBookings() {
    const db = readDB();
    return db.bookings
      .map((b) => {
        const user = db.users.find((u) => u._id === b.user);
        const show = db.shows.find((s) => s._id === b.show);
        return {
          ...b,
          user: user ? { _id: user._id, name: user.name, email: user.email } : null,
          show: show ? { _id: show._id, title: show.title, date: show.date, category: show.category } : null,
        };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  getStats() {
    const db = readDB();
    pruneExpiredHolds(db);
    const confirmed = db.bookings.filter((b) => b.status === 'confirmed');
    const cancelledCount = db.bookings.filter((b) => b.status === 'cancelled').length;
    const revenue = confirmed.reduce((sum, b) => sum + b.totalAmount, 0);

    const catMap = {};
    confirmed.forEach((b) => {
      const show = db.shows.find((s) => s._id === b.show);
      if (!show) return;
      if (!catMap[show.category]) {
        catMap[show.category] = { category: show.category, revenue: 0, bookings: 0, tickets: 0 };
      }
      catMap[show.category].revenue += b.totalAmount;
      catMap[show.category].bookings += 1;
      catMap[show.category].tickets += b.seats.length;
    });

    let totalCapacity = 0;
    let totalSeatsBooked = 0;
    const topShows = db.shows
      .map((s) => {
        const capacity = s.rows * s.seatsPerRow;
        const bookedCount = s.bookedSeats.length;
        totalCapacity += capacity;
        totalSeatsBooked += bookedCount;
        return {
          _id: s._id,
          title: s.title,
          category: s.category,
          bookedCount,
          capacity,
          occupancy: capacity > 0 ? Math.round((bookedCount / capacity) * 100) : 0,
          revenue: bookedCount * s.price,
        };
      })
      .sort((a, b) => b.revenue - a.revenue || b.bookedCount - a.bookedCount)
      .slice(0, 5);

    return {
      users: db.users.length,
      shows: db.shows.length,
      bookings: confirmed.length,
      cancelledBookings: cancelledCount,
      activeHolds: db.holds.length,
      revenue,
      occupancyRate: totalCapacity > 0 ? Math.round((totalSeatsBooked / totalCapacity) * 100) : 0,
      revenueByCategory: Object.values(catMap).sort((a, b) => b.revenue - a.revenue),
      topShows,
    };
  },

  // ---- Reviews ----
  getShowReviews(showId) {
    const db = readDB();
    return db.reviews
      .filter((r) => r.show === showId)
      .map((r) => {
        const user = db.users.find((u) => u._id === r.user);
        return {
          ...r,
          user: user ? { _id: user._id, name: user.name } : { _id: r.user, name: 'Audience member' },
        };
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  createReview(userId, showId, { rating, title = '', comment }) {
    const db = readDB();
    if (db.reviews.some((r) => r.show === showId && r.user === userId)) {
      throw new Error('You have already reviewed this show. You can edit your review instead.');
    }
    const verifiedBooking = db.bookings.some(
      (b) => b.show === showId && b.user === userId && b.status === 'confirmed'
    );
    const review = {
      _id: uid('rev'),
      show: showId,
      user: userId,
      rating: Number(rating),
      title: String(title).trim(),
      comment: String(comment).trim(),
      verifiedBooking,
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(review);
    recomputeShowRating(db, showId);
    writeDB(db);
    broadcast('showsChanged');
    return review;
  },

  updateReview(userId, showId, reviewId, { rating, title, comment }) {
    const db = readDB();
    const review = db.reviews.find((r) => r._id === reviewId && r.show === showId);
    if (!review) throw new Error('Review not found');
    if (review.user !== userId) throw new Error('You can only edit your own review');
    review.rating = Number(rating);
    review.title = String(title || '').trim();
    review.comment = String(comment).trim();
    recomputeShowRating(db, showId);
    writeDB(db);
    broadcast('showsChanged');
    return review;
  },

  deleteReview(userId, role, showId, reviewId) {
    const db = readDB();
    const review = db.reviews.find((r) => r._id === reviewId && r.show === showId);
    if (!review) throw new Error('Review not found');
    if (review.user !== userId && role !== 'admin') {
      throw new Error('You can only delete your own review');
    }
    db.reviews = db.reviews.filter((r) => r._id !== reviewId);
    recomputeShowRating(db, showId);
    writeDB(db);
    broadcast('showsChanged');
  },

  // ---- Wishlist ----
  getWishlist(userId) {
    const db = readDB();
    const user = db.users.find((u) => u._id === userId);
    const ids = user?.wishlist || [];
    return db.shows.filter((s) => ids.includes(s._id));
  },

  toggleWishlist(userId, showId) {
    const db = readDB();
    const user = db.users.find((u) => u._id === userId);
    if (!user) throw new Error('User not found');
    const exists = (user.wishlist || []).includes(showId);
    user.wishlist = exists
      ? user.wishlist.filter((id) => id !== showId)
      : [...(user.wishlist || []), showId];
    writeDB(db);
    return { wishlisted: !exists, wishlist: [...user.wishlist] };
  },

  // ---- Live Show Chat ----
  getChatMessages(showId) {
    const db = readDB();
    return db.chats?.[showId] || [];
  },

  sendChatMessage(user, showId, text) {
    const db = readDB();
    if (!db.chats) db.chats = {};
    if (!db.chats[showId]) db.chats[showId] = [];
    const msg = {
      id: uid('msg'),
      showId,
      user: user.name,
      text: String(text).trim().slice(0, 300),
      at: new Date().toISOString(),
    };
    db.chats[showId] = [...db.chats[showId].slice(-49), msg];
    writeDB(db);
    broadcast('chatMessage', msg);
    return msg;
  },
};
