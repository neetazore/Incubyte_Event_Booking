
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:3000/api";

function App() {
  const [bookings, setBookings] = useState([]);
  const [showBookings, setShowBookings] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [venue, setVenue] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [ticketCounts, setTicketCounts] = useState({});

  async function fetchEvents(filters = {}) {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== "") params.append(key, value);
      });

      const query = params.toString();
      const response = await fetch(
        `${API}/events${query ? `/search?${query}` : ""}`
      );

      if (!response.ok) throw new Error("Failed to load events");

      const data = await response.json();
      setEvents(data);
    } catch {
      setError("Could not load events. Please check the server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEvents();
  }, []);

  function handleSearch(e) {
    e.preventDefault();

    fetchEvents({
      q: search,
      category,
      venue,
      dateFrom,
      dateTo,
      minPrice,
      maxPrice
    });
  }

  function clearFilters() {
    setSearch("");
    setCategory("");
    setVenue("");
    setDateFrom("");
    setDateTo("");
    setMinPrice("");
    setMaxPrice("");
    fetchEvents();
  }

  async function handleAuth(e, type) {
    e.preventDefault();
    setMessage("");

    const url = type === "login" ? "login" : "register";
    const body = type === "login"
      ? { email, password }
      : { name, email, password };

    try {
      const response = await fetch(`${API}/auth/${url}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Something went wrong");
        return;
      }

      if (type === "login") {
        localStorage.setItem("token", data.user.token);
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      setMessage(data.message || "Success");
      setShowLogin(false);
      setShowRegister(false);
      setName("");
      setEmail("");
      setPassword("");
    } catch {
      setMessage("Server connection failed");
    }
  }

  async function handleBooking(eventId) {
    const token = localStorage.getItem("token");
    const tickets = Number(ticketCounts[eventId] || 1);

    if (!token) {
      setMessage("Please login first");
      setShowLogin(true);
      return;
    }

    try {
      const response = await fetch(`${API}/bookings/${eventId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ tickets })
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Booking failed");
        return;
      }

      setMessage("Booking successful!");
      fetchEvents();
    } catch {
      setMessage("Server connection failed");
    }
  }

  async function loadBookings() {
    const token = localStorage.getItem("token");

    if (!token) {
      setMessage("Please login first");
      setShowLogin(true);
      return;
    }

    try {
      const response = await fetch(`${API}/bookings/my`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not load bookings");
        return;
      }

      setBookings(data);
      setShowBookings(true);
    } catch {
      setMessage("Server connection failed");
    }
  }

  async function cancelBooking(bookingId) {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API}/bookings/${bookingId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Cancellation failed");
        return;
      }

      setMessage("Booking cancelled successfully!");
      await loadBookings();
      fetchEvents();
    } catch {
      setMessage("Server connection failed");
    }
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h2>EventBook</h2>
        <div>
          <button className="nav-btn" onClick={() => {
            setShowLogin(true);
            setShowRegister(false);
            setMessage("");
          }}>Login</button>

          <button className="nav-btn signup" onClick={() => {
            setShowRegister(true);
            setShowLogin(false);
            setMessage("");
          }}>Register</button>

          <button className="nav-btn" onClick={loadBookings}>
            My Bookings
          </button>
        </div>
      </nav>

      <section className="hero">
        <h1>Discover Amazing Events</h1>
        <p>Find events, book tickets and enjoy unforgettable experiences.</p>
      </section>

      {message && <p className="auth-message">{message}</p>}

      {showLogin && (
        <section className="auth-box">
          <h2>Login</h2>
          <form onSubmit={(e) => handleAuth(e, "login")}>
            <input type="email" placeholder="Email" value={email}
              onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="Password" value={password}
              onChange={(e) => setPassword(e.target.value)} required />
            <button className="book-btn">Login</button>
          </form>
          <button className="close-btn" onClick={() => setShowLogin(false)}>
            Close
          </button>
        </section>
      )}

      {showRegister && (
        <section className="auth-box">
          <h2>Create Account</h2>
          <form onSubmit={(e) => handleAuth(e, "register")}>
            <input type="text" placeholder="Full Name" value={name}
              onChange={(e) => setName(e.target.value)} required />
            <input type="email" placeholder="Email" value={email}
              onChange={(e) => setEmail(e.target.value)} required />
            <input type="password" placeholder="Password" value={password}
              onChange={(e) => setPassword(e.target.value)} required />
            <button className="book-btn">Register</button>
          </form>
          <button className="close-btn" onClick={() => setShowRegister(false)}>
            Close
          </button>
        </section>
      )}

      {showBookings && (
        <section className="auth-box">
          <h2>My Bookings</h2>
          {bookings.length === 0 ? (
            <p>No bookings found.</p>
          ) : bookings.map((booking) => (
            <div key={booking.id}>
              <h3>{booking.eventName}</h3>
              <p>Tickets: {booking.tickets}</p>
              <p>Total: ₹{booking.totalPrice}</p>
              <p>Status: {booking.status}</p>
              {booking.status === "confirmed" && (
                <button className="close-btn"
                  onClick={() => cancelBooking(booking.id)}>
                  Cancel Booking
                </button>
              )}
            </div>
          ))}
          <button className="close-btn" onClick={() => setShowBookings(false)}>
            Close
          </button>
        </section>
      )}

      <main className="events">
        <h2>Find Your Event</h2>

        <form className="auth-box" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search event name or event code"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <input
            type="text"
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />

          <input
            type="text"
            placeholder="Venue"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
          />

          <label>From Date</label>
          <input type="date" value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)} />

          <label>To Date</label>
          <input type="date" value={dateTo}
            onChange={(e) => setDateTo(e.target.value)} />

          <input type="number" min="0" placeholder="Minimum Price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)} />

          <input type="number" min="0" placeholder="Maximum Price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)} />

          <button className="book-btn" type="submit">Search Events</button>
          <button className="close-btn" type="button" onClick={clearFilters}>
            Clear Filters
          </button>
        </form>

        <h2>Upcoming Events</h2>

        {loading && <p>Loading events...</p>}
        {error && <p>{error}</p>}

        {!loading && !error && events.length === 0 && (
          <p>No events found.</p>
        )}

        <div className="event-grid">
          {events.map((event) => {
            const count = Number(ticketCounts[event.id] || 1);
            const started = new Date(event.dateTime) <= new Date();

            return (
              <div className="event-card" key={event.id}>
                <span className="category">{event.category}</span>
                <h3>{event.name}</h3>
                <p>📍 {event.venue}</p>
                <p>📅 {new Date(event.dateTime).toLocaleString()}</p>
                <p>🎟️ {event.seatsAvailable} seats available</p>
                <h3>₹{event.ticketPrice} per ticket</h3>

                <label>Tickets:</label>
                <input
                  type="number"
                  min="1"
                  max={event.seatsAvailable}
                  value={count}
                  onChange={(e) => setTicketCounts({
                    ...ticketCounts,
                    [event.id]: e.target.value
                  })}
                />

                <button
                  className="book-btn"
                  disabled={
                    event.seatsAvailable < 1 ||
                    count < 1 ||
                    count > event.seatsAvailable ||
                    started
                  }
                  onClick={() => handleBooking(event.id)}
                >
                  {started ? "Event Started" :
                    event.seatsAvailable < 1 ? "Sold Out" : "Book Tickets"}
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default App;
