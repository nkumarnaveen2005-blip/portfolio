// Client-side persistence adapter replicating CineCraft's FastAPI + SQLite API
// so the full interactive booking flow works statically on GitHub Pages.

const STORAGE_KEY = "cinecraft_demo_bookings_v1";
const SEAT_ROWS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const SEATS_PER_ROW = 10;
const TIER_PRICES = { vip: 22.0, prime: 16.0, standard: 12.0 };
const ACCESSIBLE_SEATS = new Set(["D1", "D2", "D9", "D10"]);
const FEE_PER_SEAT = 1.75;
const TAX_RATE = 0.08;

const PROMOS = [
  { code: "FIRST10", percent: 10, label: "10% off first booking" },
  { code: "CINE20", percent: 20, label: "20% Cinema Club discount" },
];

const MOVIES = [
  {
    id: 1,
    slug: "orbital-drift",
    title: "Orbital Drift",
    tagline: "Silence is loud at 400 kilometers.",
    synopsis: "When a solar storm severs Earth's relay above Europa, two estranged flight engineers must improvise a slingshot burn using analog star maps.",
    genre: "Sci-Fi",
    language: "English",
    rating: "PG-13",
    score: 8.9,
    duration_min: 142,
    director: "Ananya Rao",
    cast: ["Rhea Sen", "David Park", "Tomas Lind"],
    palette: "linear-gradient(135deg, #0b192c 0%, #1e3e62 52%, #ff6500 100%)",
    featured: true,
  },
  {
    id: 2,
    slug: "monsoon-express",
    title: "Monsoon Express",
    tagline: "One night train. Twelve strangers. Zero detours.",
    synopsis: "A nostalgic midnight journey across the Western Ghats turns into a witty heist caper when a priceless miniature painting vanishes between stations.",
    genre: "Thriller",
    language: "Hindi",
    rating: "UA",
    score: 8.5,
    duration_min: 128,
    director: "Kabir Mehta",
    cast: ["Aarav Kapoor", "Meera Nair", "Zoya Khan"],
    palette: "linear-gradient(135deg, #1b2a1f 0%, #2d6a4f 55%, #d4a373 100%)",
    featured: false,
  },
  {
    id: 3,
    slug: "velvet-circuit",
    title: "Velvet Circuit",
    tagline: "Every echo carries a secret frequency.",
    synopsis: "Inside neo-Tokyo's underground vinyl scene, a sound designer uncovers an analog tape whose hidden tones predict the city's blackouts.",
    genre: "Mystery",
    language: "Japanese",
    rating: "PG-13",
    score: 8.3,
    duration_min: 116,
    director: "Kenji Sato",
    cast: ["Hana Mori", "Ren Takahashi", "Sofia Reyes"],
    palette: "linear-gradient(135deg, #2b1055 0%, #7597de 55%, #ff5c8a 100%)",
    featured: false,
  },
  {
    id: 4,
    slug: "paper-lanterns",
    title: "Paper Lanterns",
    tagline: "Small towns remember everything we leave behind.",
    synopsis: "Returning to close her late grandfather's bookshop, an architect discovers decades of unsent letters tucked inside architectural blueprints.",
    genre: "Drama",
    language: "English",
    rating: "PG",
    score: 8.1,
    duration_min: 109,
    director: "Claire Bennett",
    cast: ["Maya Lin", "Noah Alvarez", "Priya Das"],
    palette: "linear-gradient(135deg, #3c1f1e 0%, #a44a3f 55%, #f6bd60 100%)",
    featured: false,
  },
  {
    id: 5,
    slug: "clockwork-nomads",
    title: "Clockwork Nomads",
    tagline: "Time isn't lost — it's borrowed.",
    synopsis: "An exuberant animated adventure following a young watchmaker and her brass owl across floating desert cities built on ticking gears.",
    genre: "Animation",
    language: "English",
    rating: "U",
    score: 8.7,
    duration_min: 104,
    director: "Leo Martin",
    cast: ["Nina Brooks", "Samir Patel", "Ollie Grant"],
    palette: "linear-gradient(135deg, #1d3557 0%, #457b9d 55%, #e9c46a 100%)",
    featured: false,
  },
  {
    id: 6,
    slug: "midnight-espresso",
    title: "Midnight Espresso",
    tagline: "The best pitches happen after closing.",
    synopsis: "Over one chaotic Friday night, two rival cafe baristas team up to save their neighborhood corner block from an overnight buyout.",
    genre: "Comedy",
    language: "English",
    rating: "PG-13",
    score: 7.9,
    duration_min: 98,
    director: "Elena Costa",
    cast: ["Marco Bell", "Tara Singh", "Ben Cole"],
    palette: "linear-gradient(135deg, #2c1810 0%, #6f4e37 55%, #e07a5f 100%)",
    featured: false,
  },
];

const THEATERS = [
  { id: 1, name: "Lumen Grand IMAX", area: "Downtown Arts District", amenities: "Laser IMAX · Recliner Lounge · Valet" },
  { id: 2, name: "Aurora Dolby Cinemas", area: "Indiranagar Hub", amenities: "Dolby Atmos · Artisan Café · Wheelchair Access" },
  { id: 3, name: "Velvet Frame Studios", area: "Riverside Promenade", amenities: "4K Projection · Boutique Seating · Bar" },
];

const SCHEDULE_TEMPLATES = [
  ["10:30 AM", "2D", 1.0],
  ["01:45 PM", "Dolby Atmos", 1.15],
  ["05:15 PM", "IMAX", 1.3],
  ["08:40 PM", "4DX", 1.25],
];

const PREBOOKED_PATTERNS = [
  ["C4", "C5", "C6", "D5", "D6", "E4", "E5", "E6", "B3", "B4"],
  ["D4", "D5", "E6", "E7", "F3", "F4", "A5", "A6"],
  ["B5", "B6", "C3", "C4", "D7", "D8", "G2", "G3", "G4"],
  ["A1", "A2", "C5", "C6", "D3", "D4", "E5", "E6", "F7", "F8", "H1", "H2"],
];

function seatTier(row) {
  if (row === "A" || row === "B") return "vip";
  if (["C", "D", "E", "F"].includes(row)) return "prime";
  return "standard";
}

function getDates() {
  const base = new Date();
  return [0, 1, 2].map((offset) => {
    const d = new Date(base);
    d.setDate(base.getDate() + offset);
    return d.toISOString().slice(0, 10);
  });
}

const SHOW_DATES = getDates();
const SHOWTIMES = [];
const SEED_BOOKED = new Map();

let stId = 1;
let seedIdx = 0;
SHOW_DATES.forEach((show_date, dIdx) => {
  MOVIES.forEach((m, mIdx) => {
    for (let tIdx = 0; tIdx < 2; tIdx += 1) {
      const theater = THEATERS[(mIdx + tIdx) % THEATERS.length];
      const one = SCHEDULE_TEMPLATES[(mIdx + tIdx) % SCHEDULE_TEMPLATES.length];
      const two = SCHEDULE_TEMPLATES[(mIdx + tIdx + 2) % SCHEDULE_TEMPLATES.length];
      [one, two].forEach(([show_time, format, price_multiplier]) => {
        SHOWTIMES.push({
          id: stId,
          movie_id: m.id,
          theater_id: theater.id,
          theater_name: theater.name,
          area: theater.area,
          amenities: theater.amenities,
          show_date,
          show_time,
          format,
          price_multiplier,
        });
        SEED_BOOKED.set(stId, new Set(PREBOOKED_PATTERNS[(seedIdx + dIdx) % PREBOOKED_PATTERNS.length]));
        stId += 1;
        seedIdx += 1;
      });
    }
  });
});

function loadBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveBookings(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
}

function getBookedSet(showtimeId) {
  const booked = new Set(SEED_BOOKED.get(showtimeId) || []);
  for (const b of loadBookings()) {
    if (b.status === "confirmed" && b.showtime_id === showtimeId) {
      for (const s of b.seats) booked.add(s);
    }
  }
  return booked;
}

export async function demoApiFetch(url, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const parsedUrl = new URL(url, window.location.origin);
  const path = parsedUrl.pathname;
  const params = parsedUrl.searchParams;

  // Brief delay for realistic loading UX
  await new Promise((r) => setTimeout(r, 80));

  if (path === "/api/meta" && method === "GET") {
    return {
      genres: [...new Set(MOVIES.map((m) => m.genre))].sort(),
      languages: [...new Set(MOVIES.map((m) => m.language))].sort(),
      formats: [...new Set(SHOWTIMES.map((s) => s.format))].sort(),
      dates: SHOW_DATES,
      promos: PROMOS,
      fee_per_seat: FEE_PER_SEAT,
      tax_rate: TAX_RATE,
    };
  }

  if (path === "/api/movies" && method === "GET") {
    const q = (params.get("q") || "").trim().toLowerCase();
    const genre = (params.get("genre") || "all").toLowerCase();
    const language = (params.get("language") || "all").toLowerCase();
    const format = (params.get("format") || "all").toLowerCase();
    const dateFilter = params.get("date") || "all";
    const totalSeats = SEAT_ROWS.length * SEATS_PER_ROW;

    const movies = MOVIES.filter((m) => {
      if (genre !== "all" && m.genre.toLowerCase() !== genre) return false;
      if (language !== "all" && m.language.toLowerCase() !== language) return false;
      if (q) {
        const hay = `${m.title} ${m.synopsis} ${m.genre} ${m.cast.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
      .map((m) => {
        const sts = SHOWTIMES.filter((s) => {
          if (s.movie_id !== m.id) return false;
          if (dateFilter !== "all" && s.show_date !== dateFilter) return false;
          if (format !== "all" && s.format.toLowerCase() !== format) return false;
          return true;
        }).map((s) => ({
          ...s,
          base_price: Math.round(TIER_PRICES.standard * s.price_multiplier * 100) / 100,
          available_seats: Math.max(0, totalSeats - getBookedSet(s.id).size),
          total_seats: totalSeats,
        }));
        return {
          ...m,
          formats: [...new Set(sts.map((s) => s.format))].sort(),
          showtimes: sts,
        };
      })
      .filter((m) => (format === "all" && dateFilter === "all") || m.showtimes.length > 0)
      .sort((a, b) => Number(b.featured) - Number(a.featured) || b.score - a.score);

    return { movies, count: movies.length, default_date: SHOW_DATES[0] };
  }

  const seatsMatch = path.match(/^\/api\/showtimes\/(\d+)\/seats$/);
  if (seatsMatch && method === "GET") {
    const showtimeId = Number(seatsMatch[1]);
    const st = SHOWTIMES.find((s) => s.id === showtimeId);
    if (!st) throw new Error("Showtime not found.");
    const m = MOVIES.find((x) => x.id === st.movie_id);
    const booked = getBookedSet(showtimeId);
    const mult = st.price_multiplier;

    const seats = [];
    for (const row of SEAT_ROWS) {
      const tier = seatTier(row);
      const price = Math.round(TIER_PRICES[tier] * mult * 100) / 100;
      for (let col = 1; col <= SEATS_PER_ROW; col += 1) {
        const id = `${row}${col}`;
        seats.push({ id, row, col, tier, price, accessible: ACCESSIBLE_SEATS.has(id), booked: booked.has(id) });
      }
    }
    return {
      showtime: {
        ...st,
        movie_title: m.title,
        rating: m.rating,
        duration_min: m.duration_min,
        genre: m.genre,
        palette: m.palette,
      },
      rows: SEAT_ROWS,
      cols: SEATS_PER_ROW,
      tiers: Object.fromEntries(Object.entries(TIER_PRICES).map(([k, v]) => [k, Math.round(v * mult * 100) / 100])),
      fee_per_seat: FEE_PER_SEAT,
      tax_rate: TAX_RATE,
      seats,
      available_count: seats.filter((s) => !s.booked).length,
    };
  }

  if (path === "/api/bookings" && method === "POST") {
    const body = JSON.parse(options.body || "{}");
    const st = SHOWTIMES.find((s) => s.id === Number(body.showtime_id));
    if (!st) throw new Error("Showtime not found.");
    const m = MOVIES.find((x) => x.id === st.movie_id);
    const seats = [...new Set((body.seats || []).map((s) => String(s).toUpperCase()))].sort();
    if (!seats.length) throw new Error("Select at least one seat.");

    const promoCode = (body.promo_code || "").trim().toUpperCase() || null;
    const promo = promoCode ? PROMOS.find((p) => p.code === promoCode) : null;
    if (promoCode && !promo) throw new Error(`Promo code '${promoCode}' is invalid.`);

    const booked = getBookedSet(st.id);
    const conflict = seats.filter((s) => booked.has(s));
    if (conflict.length) throw new Error(`Seat(s) already booked: ${conflict.join(", ")}.`);

    const subtotal = Math.round(seats.reduce((sum, s) => sum + TIER_PRICES[seatTier(s[0])] * st.price_multiplier, 0) * 100) / 100;
    const discount = promo ? Math.round(subtotal * (promo.percent / 100) * 100) / 100 : 0;
    const fee = Math.round(FEE_PER_SEAT * seats.length * 100) / 100;
    const taxable = Math.max(0, subtotal - discount);
    const tax = Math.round(taxable * TAX_RATE * 100) / 100;
    const total = Math.round((taxable + fee + tax) * 100) / 100;

    const booking = {
      booking_code: `CC-${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
      status: "confirmed",
      showtime_id: st.id,
      movie_title: m.title,
      rating: m.rating,
      palette: m.palette,
      theater_name: st.theater_name,
      area: st.area,
      show_date: st.show_date,
      show_time: st.show_time,
      format: st.format,
      seats,
      customer_name: body.customer_name,
      customer_email: String(body.customer_email || "").trim().toLowerCase(),
      promo_code: promoCode,
      pricing: { subtotal, discount, fee, tax, total },
      created_at: new Date().toISOString(),
    };

    const all = loadBookings();
    all.unshift(booking);
    saveBookings(all);
    return booking;
  }

  if (path === "/api/bookings" && method === "GET") {
    const emailFilter = (params.get("email") || "").trim().toLowerCase();
    const list = loadBookings().filter(
      (b) => b.status === "confirmed" && (!emailFilter || b.customer_email === emailFilter)
    );
    return { bookings: list, count: list.length };
  }

  const delMatch = path.match(/^\/api\/bookings\/([^/]+)$/);
  if (delMatch && method === "DELETE") {
    const code = decodeURIComponent(delMatch[1]).toUpperCase();
    const all = loadBookings();
    const idx = all.findIndex((b) => b.booking_code === code);
    if (idx === -1) throw new Error("Booking not found.");
    all[idx].status = "cancelled";
    saveBookings(all);
    return { booking_code: code, status: "cancelled", message: "Booking cancelled and seats released." };
  }

  throw new Error(`Unsupported demo endpoint: ${method} ${path}`);
}
