import { demoApiFetch } from "./demo-api.js";

const state = {
  meta: null,
  movies: [],
  filters: {
    q: "",
    date: "",
    genre: "all",
    format: "all",
    language: "all",
  },
  activeMovie: null,
  activeSeatPayload: null,
  selectedSeats: new Set(),
  promoCode: "",
  promoPercent: 0,
  promoMessage: "",
  promoOk: false,
  toastTimer: null,
};

function esc(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function money(val) {
  return `$${Number(val || 0).toFixed(2)}`;
}

function formatDateLabel(iso) {
  const dt = new Date(`${iso}T12:00:00`);
  return dt.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => { el.hidden = true; }, 2800);
}

function setError(message) {
  const banner = document.getElementById("error-banner");
  if (!message) {
    banner.hidden = true;
    return;
  }
  document.getElementById("error-message").textContent = message;
  banner.hidden = false;
}

function renderSkeletons() {
  const grid = document.getElementById("movies-grid");
  grid.innerHTML = Array.from({ length: 6 }, () => `<div class="skeleton-card"></div>`).join("");
}

function generateQrSvg(seed) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const size = 13;
  const cell = 8;
  const isFinderCell = (r, c, sr, sc) => {
    const dr = r - sr;
    const dc = c - sc;
    if (dr < 0 || dr > 4 || dc < 0 || dc > 4) return null;
    if (dr === 0 || dr === 4 || dc === 0 || dc === 4) return true;
    if (dr === 2 && dc === 2) return true;
    return false;
  };
  let rects = "";
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const f =
        isFinderCell(r, c, 0, 0) ??
        isFinderCell(r, c, 0, size - 5) ??
        isFinderCell(r, c, size - 5, 0);
      hash = Math.imul(hash ^ (r * 31 + c * 17), 16777619) >>> 0;
      const filled = f !== null ? f : hash % 2 === 0;
      if (filled) {
        rects += `<rect x="${c * cell}" y="${r * cell}" width="${cell - 1}" height="${cell - 1}" rx="1.4" fill="#111827"/>`;
      }
    }
  }
  return `<svg width="${size * cell}" height="${size * cell}" viewBox="0 0 ${size * cell} ${size * cell}" role="img" aria-label="Ticket QR code">${rects}</svg>`;
}

async function apiFetch(url, options = {}) {
  return demoApiFetch(url, options);
}

async function loadMeta() {
  state.meta = await apiFetch("/api/meta");
  const dateStrip = document.getElementById("date-strip");
  if (!state.filters.date && state.meta.dates.length) {
    state.filters.date = "all";
  }

  dateStrip.innerHTML = [
    `<button type="button" class="date-pill is-active" data-date="all">All Dates</button>`,
    ...state.meta.dates.map(
      (d) => `<button type="button" class="date-pill" data-date="${esc(d)}">${esc(formatDateLabel(d))}</button>`
    ),
  ].join("");

  const populate = (id, label, items) => {
    const sel = document.getElementById(id);
    sel.innerHTML = `<option value="all">All ${label}</option>` + items.map((x) => `<option value="${esc(x)}">${esc(x)}</option>`).join("");
  };
  populate("filter-genre", "Genres", state.meta.genres);
  populate("filter-format", "Formats", state.meta.formats);
  populate("filter-language", "Languages", state.meta.languages);
}

async function loadMovies() {
  setError("");
  renderSkeletons();
  const params = new URLSearchParams();
  if (state.filters.q.trim()) params.set("q", state.filters.q.trim());
  if (state.filters.genre !== "all") params.set("genre", state.filters.genre);
  if (state.filters.format !== "all") params.set("format", state.filters.format);
  if (state.filters.language !== "all") params.set("language", state.filters.language);
  if (state.filters.date && state.filters.date !== "all") params.set("date", state.filters.date);

  try {
    const data = await apiFetch(`/api/movies?${params.toString()}`);
    state.movies = data.movies;
    renderHero();
    renderMovies();
  } catch (err) {
    setError(err.message);
    document.getElementById("movies-grid").innerHTML = "";
  }
}

function renderHero() {
  const hero = document.getElementById("hero-spotlight");
  const featured = state.movies.find((m) => m.featured) || state.movies[0];
  if (!featured) {
    hero.hidden = true;
    return;
  }
  hero.hidden = false;
  hero.style.background = featured.palette;
  hero.innerHTML = `
    <div class="hero-content">
      <div class="hero-badges">
        <span class="badge badge-amber">Featured Premiere</span>
        <span class="badge">${esc(featured.genre)}</span>
        <span class="badge">${esc(featured.rating)} &middot; ${featured.duration_min} min</span>
      </div>
      <h1>${esc(featured.title)}</h1>
      <p class="hero-tagline">${esc(featured.tagline)}</p>
      <p class="hero-synopsis">${esc(featured.synopsis)}</p>
      <button type="button" class="btn btn-primary" data-book-movie="${featured.id}">Book Tickets</button>
    </div>
    <div class="hero-meta">
      <div class="score-ring" aria-label="Rating ${featured.score} out of 10">${featured.score.toFixed(1)}</div>
      <div style="font-size:11.5px; color:#e5e7eb; margin-top:6px;">Audience Score</div>
    </div>
  `;
}

function renderMovies() {
  const grid = document.getElementById("movies-grid");
  document.getElementById("results-count").textContent = `${state.movies.length} movie${state.movies.length === 1 ? "" : "s"}`;

  if (!state.movies.length) {
    grid.innerHTML = `
      <div class="empty-state">
        <h3>No matching showtimes found</h3>
        <p>Try clearing your filters or searching a different title, genre, or cast member.</p>
        <button type="button" class="btn btn-secondary" id="empty-clear">Reset Filters</button>
      </div>
    `;
    document.getElementById("empty-clear").addEventListener("click", clearFilters);
    return;
  }

  grid.innerHTML = state.movies
    .map(
      (m) => `
    <article class="movie-card">
      <div class="poster" style="background:${m.palette}">
        <div class="poster-top">
          <span class="badge">${esc(m.rating)}</span>
          <span class="poster-score">&#9733; ${m.score.toFixed(1)}</span>
        </div>
        <div class="poster-formats">
          ${m.formats.map((f) => `<span class="fmt-tag">${esc(f)}</span>`).join("")}
        </div>
      </div>
      <div class="movie-body">
        <h3>${esc(m.title)}</h3>
        <div class="movie-meta">${esc(m.genre)} &middot; ${esc(m.language)} &middot; ${m.duration_min} min</div>
        <p class="movie-synopsis">${esc(m.synopsis)}</p>
        <div class="movie-footer">
          <span class="showtime-count">${m.showtimes.length} showtime${m.showtimes.length === 1 ? "" : "s"}</span>
          <button type="button" class="btn btn-primary btn-sm" data-book-movie="${m.id}">Select Seats</button>
        </div>
      </div>
    </article>
  `
    )
    .join("");
}

function clearFilters() {
  state.filters = { q: "", date: "all", genre: "all", format: "all", language: "all" };
  document.getElementById("search-input").value = "";
  document.getElementById("filter-genre").value = "all";
  document.getElementById("filter-format").value = "all";
  document.getElementById("filter-language").value = "all";
  document.querySelectorAll(".date-pill").forEach((b) => b.classList.toggle("is-active", b.dataset.date === "all"));
  loadMovies();
}

function openBookingModal(movieId) {
  const movie = state.movies.find((m) => m.id === Number(movieId));
  if (!movie) return;
  state.activeMovie = movie;
  state.selectedSeats.clear();
  state.promoCode = "";
  state.promoPercent = 0;
  state.promoMessage = "";
  state.promoOk = false;

  document.getElementById("booking-modal").hidden = false;
  renderShowtimePicker(movie);
}

function renderShowtimePicker(movie) {
  document.getElementById("modal-step-eyebrow").textContent = "Step 1 of 3";
  document.getElementById("booking-modal-title").textContent = `${movie.title} — Choose Showtime`;

  const grouped = new Map();
  movie.showtimes.forEach((st) => {
    const key = `${st.show_date}__${st.theater_name}`;
    if (!grouped.has(key)) grouped.set(key, { date: st.show_date, theater: st.theater_name, area: st.area, amenities: st.amenities, slots: [] });
    grouped.get(key).slots.push(st);
  });

  const body = document.getElementById("booking-modal-body");
  body.innerHTML = [...grouped.values()]
    .map(
      (g) => `
    <div class="theater-block">
      <h3>${esc(g.theater)} <span class="muted" style="font-weight:500">&middot; ${esc(formatDateLabel(g.date))}</span></h3>
      <div class="theater-sub">${esc(g.area)} &middot; ${esc(g.amenities)}</div>
      <div class="slot-grid">
        ${g.slots
          .map(
            (s) => `
          <button type="button" class="slot-btn" data-showtime-id="${s.id}">
            <span class="slot-time">${esc(s.show_time)}</span>
            <span class="slot-meta">${esc(s.format)} &middot; from ${money(s.base_price)}</span>
            <span class="slot-avail">${s.available_seats} seats left</span>
          </button>
        `
          )
          .join("")}
      </div>
    </div>
  `
    )
    .join("");
}

async function openSeatMap(showtimeId) {
  const body = document.getElementById("booking-modal-body");
  document.getElementById("modal-step-eyebrow").textContent = "Step 2 of 3";
  document.getElementById("booking-modal-title").textContent = "Loading Seat Map...";
  body.innerHTML = `<div class="skeleton-card" style="height:340px"></div>`;

  try {
    const payload = await apiFetch(`/api/showtimes/${showtimeId}/seats`);
    state.activeSeatPayload = payload;
    state.selectedSeats.clear();
    renderSeatMap();
  } catch (err) {
    body.innerHTML = `<div class="empty-state"><h3>Couldn't load seat map</h3><p>${esc(err.message)}</p></div>`;
  }
}

function renderSeatMap() {
  const p = state.activeSeatPayload;
  const st = p.showtime;
  document.getElementById("booking-modal-title").textContent = `${st.movie_title} — ${st.show_time} (${st.format})`;

  const rowMarkup = p.rows
    .map((row) => {
      const rowSeats = p.seats.filter((s) => s.row === row);
      const btns = rowSeats
        .map((s) => {
          const isSel = state.selectedSeats.has(s.id);
          const gap = s.col === 5 ? `<span class="aisle-gap" aria-hidden="true"></span>` : "";
          const label = `Row ${s.row} Seat ${s.col}, ${s.tier.toUpperCase()}, ${money(s.price)}${s.accessible ? ", Accessible" : ""}, ${s.booked ? "Booked" : isSel ? "Selected" : "Available"}`;
          return `
            <button type="button"
              class="seat-btn tier-${s.tier} ${s.accessible ? "is-accessible" : ""} ${isSel ? "is-selected" : ""}"
              data-seat-id="${s.id}"
              aria-label="${esc(label)}"
              aria-pressed="${isSel}"
              ${s.booked ? "disabled" : ""}
              title="${esc(s.id)} · ${s.tier.toUpperCase()} · ${money(s.price)}"
            >${s.col}</button>${gap}
          `;
        })
        .join("");
      return `<div class="seat-row"><span class="row-label">${row}</span>${btns}<span class="row-label">${row}</span></div>`;
    })
    .join("");

  const body = document.getElementById("booking-modal-body");
  body.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:14px">
      <button type="button" class="btn btn-ghost btn-sm" id="btn-back-showtimes">&larr; Change showtime</button>
      <span class="muted">${esc(st.theater_name)} &middot; ${esc(formatDateLabel(st.show_date))} &middot; ${p.available_count} available</span>
    </div>
    <div class="seat-layout-grid">
      <div class="seat-map-stage">
        <div class="screen-curve"></div>
        <div class="screen-label">All Eyes This Way &middot; ${esc(st.format)} Screen</div>
        <div class="seat-rows">${rowMarkup}</div>
        <div class="legend">
          <span class="legend-item"><span class="legend-box" style="background:rgba(167,139,250,0.2); border:1px solid #a78bfa"></span>VIP (${money(p.tiers.vip)})</span>
          <span class="legend-item"><span class="legend-box" style="background:rgba(56,189,248,0.18); border:1px solid #38bdf8"></span>Prime (${money(p.tiers.prime)})</span>
          <span class="legend-item"><span class="legend-box" style="background:#1e293b; border:1px solid #334155"></span>Standard (${money(p.tiers.standard)})</span>
          <span class="legend-item"><span class="legend-box" style="background:var(--accent)"></span>Selected</span>
          <span class="legend-item"><span class="legend-box" style="background:#171c28; border:1px solid #202736"></span>Booked</span>
        </div>
      </div>

      <aside class="summary-panel">
        <h3>Booking Summary</h3>
        <div id="selected-chips" class="chip-list"></div>

        <div class="form-field">
          <label for="cust-name">Full Name</label>
          <input id="cust-name" type="text" placeholder="Alex Rivera" required>
        </div>
        <div class="form-field">
          <label for="cust-email">Email for E-Ticket</label>
          <input id="cust-email" type="email" placeholder="alex@example.com" required>
        </div>
        <div class="form-field">
          <label for="promo-input">Promo Code</label>
          <div class="promo-row">
            <input id="promo-input" type="text" placeholder="FIRST10 or CINE20" value="${esc(state.promoCode)}">
            <button type="button" id="btn-apply-promo" class="btn btn-secondary btn-sm">Apply</button>
          </div>
          <div id="promo-msg" class="promo-hint ${state.promoOk ? "promo-ok" : state.promoMessage ? "promo-err" : ""}">${esc(state.promoMessage || "Try FIRST10 (10% off) or CINE20 (20% off)")}</div>
        </div>

        <div id="price-lines" class="price-lines"></div>
        <div id="checkout-error" class="checkout-error" role="alert"></div>
        <button type="button" id="btn-confirm-booking" class="btn btn-primary btn-block">Confirm Booking</button>
      </aside>
    </div>
  `;

  updateSummary();

  document.getElementById("btn-back-showtimes").addEventListener("click", () => renderShowtimePicker(state.activeMovie));
  document.getElementById("btn-apply-promo").addEventListener("click", applyPromo);
  document.getElementById("btn-confirm-booking").addEventListener("click", submitBooking);
}

function applyPromo() {
  const code = document.getElementById("promo-input").value.trim().toUpperCase();
  const match = state.meta?.promos?.find((x) => x.code === code);
  if (!code) {
    state.promoCode = "";
    state.promoPercent = 0;
    state.promoOk = false;
    state.promoMessage = "";
  } else if (!match) {
    state.promoCode = code;
    state.promoPercent = 0;
    state.promoOk = false;
    state.promoMessage = `Invalid code '${code}'.`;
  } else {
    state.promoCode = code;
    state.promoPercent = match.percent;
    state.promoOk = true;
    state.promoMessage = `Applied: ${match.label}`;
  }
  const msgEl = document.getElementById("promo-msg");
  msgEl.className = `promo-hint ${state.promoOk ? "promo-ok" : state.promoMessage ? "promo-err" : ""}`;
  msgEl.textContent = state.promoMessage || "Try FIRST10 (10% off) or CINE20 (20% off)";
  updateSummary();
}

function updateSummary() {
  const p = state.activeSeatPayload;
  if (!p) return;
  const chips = document.getElementById("selected-chips");
  const lines = document.getElementById("price-lines");
  const btn = document.getElementById("btn-confirm-booking");
  const sorted = [...state.selectedSeats].sort();

  if (!sorted.length) {
    chips.innerHTML = `<span class="muted">Select up to 8 seats from the map.</span>`;
    lines.innerHTML = `<div class="price-line total"><span>Total</span><span>$0.00</span></div>`;
    btn.disabled = true;
    return;
  }

  chips.innerHTML = sorted.map((id) => `<span class="seat-chip">${esc(id)}</span>`).join("");
  const subtotal = sorted.reduce((sum, id) => {
    const seat = p.seats.find((s) => s.id === id);
    return sum + (seat ? seat.price : 0);
  }, 0);
  const discount = state.promoPercent ? subtotal * (state.promoPercent / 100) : 0;
  const fee = p.fee_per_seat * sorted.length;
  const taxable = Math.max(0, subtotal - discount);
  const tax = taxable * p.tax_rate;
  const total = taxable + fee + tax;

  lines.innerHTML = `
    <div class="price-line"><span>Tickets (${sorted.length})</span><span>${money(subtotal)}</span></div>
    ${discount ? `<div class="price-line" style="color:var(--emerald)"><span>Promo (${esc(state.promoCode)})</span><span>-${money(discount)}</span></div>` : ""}
    <div class="price-line"><span>Convenience fee</span><span>${money(fee)}</span></div>
    <div class="price-line"><span>Tax</span><span>${money(tax)}</span></div>
    <div class="price-line total"><span>Total</span><span>${money(total)}</span></div>
  `;
  btn.disabled = false;
}

async function submitBooking() {
  const errEl = document.getElementById("checkout-error");
  errEl.textContent = "";
  const name = document.getElementById("cust-name").value.trim();
  const email = document.getElementById("cust-email").value.trim();
  if (name.length < 2) {
    errEl.textContent = "Please enter your full name.";
    return;
  }
  if (!email.includes("@") || !email.includes(".")) {
    errEl.textContent = "Please enter a valid email address.";
    return;
  }

  const btn = document.getElementById("btn-confirm-booking");
  btn.disabled = true;
  btn.textContent = "Confirming...";

  try {
    const booking = await apiFetch("/api/bookings", {
      method: "POST",
      body: JSON.stringify({
        showtime_id: state.activeSeatPayload.showtime.id,
        seats: [...state.selectedSeats],
        customer_name: name,
        customer_email: email,
        promo_code: state.promoOk ? state.promoCode : null,
      }),
    });
    toast(`Booking confirmed — ${booking.booking_code}`);
    renderConfirmation(booking);
    refreshBookingsCount();
    loadMovies();
  } catch (err) {
    errEl.textContent = err.message;
    btn.disabled = false;
    btn.textContent = "Confirm Booking";
  }
}

function renderConfirmation(b) {
  document.getElementById("modal-step-eyebrow").textContent = "Step 3 of 3 — Confirmed";
  document.getElementById("booking-modal-title").textContent = "Your E-Ticket Is Ready";
  document.getElementById("booking-modal-body").innerHTML = `
    <div class="ticket-pass">
      <div class="ticket-banner" style="background:${b.palette}">
        <span style="font-size:11px; text-transform:uppercase; letter-spacing:0.1em; opacity:0.9">${esc(b.format)} &middot; ${esc(b.rating)}</span>
        <h3>${esc(b.movie_title)}</h3>
        <div style="font-size:13px; opacity:0.92">${esc(b.theater_name)} &middot; ${esc(b.area)}</div>
      </div>
      <div class="ticket-body">
        <div class="ticket-grid">
          <div><small>Date</small><strong>${esc(formatDateLabel(b.show_date))}</strong></div>
          <div><small>Time</small><strong>${esc(b.show_time)}</strong></div>
          <div><small>Seats</small><strong>${esc(b.seats.join(", "))}</strong></div>
          <div><small>Total Paid</small><strong>${money(b.pricing.total)}</strong></div>
          <div><small>Guest</small><strong>${esc(b.customer_name)}</strong></div>
          <div><small>Booking ID</small><strong style="font-family:monospace">${esc(b.booking_code)}</strong></div>
        </div>
        <div class="qr-box">
          ${generateQrSvg(b.booking_code)}
          <small>${esc(b.booking_code)}</small>
        </div>
      </div>
    </div>
    <div class="ticket-actions">
      <button type="button" class="btn btn-secondary" onclick="window.print()">Print Ticket</button>
      <button type="button" class="btn btn-primary" id="btn-done-booking">Done</button>
    </div>
  `;
  document.getElementById("btn-done-booking").addEventListener("click", () => {
    document.getElementById("booking-modal").hidden = true;
  });
}

async function refreshBookingsCount() {
  try {
    const data = await apiFetch("/api/bookings");
    const badge = document.getElementById("booking-count-badge");
    badge.textContent = String(data.count);
    badge.hidden = data.count === 0;
  } catch {
    // non-fatal
  }
}

async function openBookingsDrawer(email = "") {
  document.getElementById("bookings-drawer").hidden = false;
  const list = document.getElementById("bookings-list");
  list.innerHTML = `<div class="skeleton-card" style="height:120px"></div>`;
  try {
    const qs = email ? `?email=${encodeURIComponent(email)}` : "";
    const data = await apiFetch(`/api/bookings${qs}`);
    refreshBookingsCount();
    if (!data.bookings.length) {
      list.innerHTML = `<div class="empty-state"><h3>No bookings yet</h3><p>Reserve seats for a movie and your e-tickets will appear here.</p></div>`;
      return;
    }
    list.innerHTML = data.bookings
      .map(
        (b) => `
      <div class="booking-card">
        <div class="booking-card-head">
          <strong>${esc(b.movie_title)}</strong>
          <span class="badge badge-amber" style="font-family:monospace">${esc(b.booking_code)}</span>
        </div>
        <div class="booking-card-meta">
          ${esc(b.theater_name)} &middot; ${esc(formatDateLabel(b.show_date))} at ${esc(b.show_time)}<br>
          Seats: <strong>${esc(b.seats.join(", "))}</strong> &middot; ${esc(b.customer_email)}
        </div>
        <div class="booking-card-foot">
          <strong>${money(b.pricing.total)}</strong>
          <button type="button" class="btn btn-danger btn-sm" data-cancel-code="${esc(b.booking_code)}">Cancel</button>
        </div>
      </div>
    `
      )
      .join("");
  } catch (err) {
    list.innerHTML = `<div class="error-banner">${esc(err.message)}</div>`;
  }
}

/* Events */
let searchTimer = null;
document.getElementById("search-input").addEventListener("input", (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.filters.q = e.target.value;
    loadMovies();
  }, 220);
});

document.getElementById("date-strip").addEventListener("click", (e) => {
  const btn = e.target.closest(".date-pill");
  if (!btn) return;
  state.filters.date = btn.dataset.date;
  document.querySelectorAll(".date-pill").forEach((b) => b.classList.toggle("is-active", b === btn));
  loadMovies();
});

["genre", "format", "language"].forEach((key) => {
  document.getElementById(`filter-${key}`).addEventListener("change", (e) => {
    state.filters[key] = e.target.value;
    loadMovies();
  });
});

document.getElementById("btn-clear-filters").addEventListener("click", clearFilters);
document.getElementById("btn-retry").addEventListener("click", loadMovies);
document.getElementById("brand-home").addEventListener("click", clearFilters);

document.body.addEventListener("click", (e) => {
  const bookBtn = e.target.closest("[data-book-movie]");
  if (bookBtn) return openBookingModal(bookBtn.dataset.bookMovie);

  const slotBtn = e.target.closest("[data-showtime-id]");
  if (slotBtn) return openSeatMap(Number(slotBtn.dataset.showtimeId));

  const seatBtn = e.target.closest("[data-seat-id]");
  if (seatBtn && !seatBtn.disabled) {
    const id = seatBtn.dataset.seatId;
    if (state.selectedSeats.has(id)) {
      state.selectedSeats.delete(id);
      seatBtn.classList.remove("is-selected");
      seatBtn.setAttribute("aria-pressed", "false");
    } else if (state.selectedSeats.size >= 8) {
      toast("Maximum 8 seats per booking");
    } else {
      state.selectedSeats.add(id);
      seatBtn.classList.add("is-selected");
      seatBtn.setAttribute("aria-pressed", "true");
    }
    updateSummary();
    return;
  }

  const cancelBtn = e.target.closest("[data-cancel-code]");
  if (cancelBtn) {
    const code = cancelBtn.dataset.cancelCode;
    cancelBtn.disabled = true;
    apiFetch(`/api/bookings/${encodeURIComponent(code)}`, { method: "DELETE" })
      .then(() => {
        toast(`Cancelled ${code} — seats released`);
        openBookingsDrawer(document.getElementById("lookup-email").value.trim());
        loadMovies();
      })
      .catch((err) => {
        toast(err.message);
        cancelBtn.disabled = false;
      });
  }
});

document.getElementById("btn-close-booking").addEventListener("click", () => {
  document.getElementById("booking-modal").hidden = true;
});
document.getElementById("booking-modal").addEventListener("click", (e) => {
  if (e.target.id === "booking-modal") e.target.hidden = true;
});

document.getElementById("btn-my-bookings").addEventListener("click", () => openBookingsDrawer());
document.getElementById("btn-close-drawer").addEventListener("click", () => {
  document.getElementById("bookings-drawer").hidden = true;
});
document.getElementById("bookings-drawer").addEventListener("click", (e) => {
  if (e.target.id === "bookings-drawer") e.target.hidden = true;
});

document.getElementById("lookup-form").addEventListener("submit", (e) => {
  e.preventDefault();
  openBookingsDrawer(document.getElementById("lookup-email").value.trim());
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.getElementById("booking-modal").hidden = true;
    document.getElementById("bookings-drawer").hidden = true;
  }
});

/* Boot */
(async () => {
  try {
    await loadMeta();
    await loadMovies();
    refreshBookingsCount();
  } catch (err) {
    setError(`Could not connect to server: ${err.message}`);
  }
})();
