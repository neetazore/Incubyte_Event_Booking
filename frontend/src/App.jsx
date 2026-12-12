
import { useEffect, useState } from "react";
import "./App.css";

function App() {

  const [bookings, setBookings] = useState([]);
  const [showBookings, setShowBookings] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [ticketCount, setTicketCount] = useState(1);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("http://localhost:3000/api/events")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch events");
        return res.json();
      })
      .then((data) => setEvents(data))
      .catch(() => setError("Could not load events."))
      .finally(() => setLoading(false));
  }, []);

  async function handleAuth(e, type) {
    e.preventDefault();
    setMessage("");

    const url = type === "login" ? "login" : "register";
    const body = type === "login"
      ? { email, password }
      : { name, email, password };

    try {
      const response = await fetch(`http://localhost:3000/api/auth/${url}`, {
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

      setMessage(data.message);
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

    if (!token) {
      setMessage("Please login first");
      setShowLogin(true);
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:3000/api/bookings/${eventId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ tickets: 1 })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Booking failed");
        return;
      }

      setMessage("Booking successful!");

      const updated = await fetch("http://localhost:3000/api/events");
      setEvents(await updated.json());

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
      const response = await fetch(
        "http://localhost:3000/api/bookings/my",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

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
      const response = await fetch(
        `http://localhost:3000/api/bookings/${bookingId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Cancellation failed");
        return;
      }

      setMessage("Booking cancelled successfully!");
      await loadBookings();

      const updated = await fetch("http://localhost:3000/api/events");
      setEvents(await updated.json());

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

          <button
            className="nav-btn"
            onClick={loadBookings}
          >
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
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button className="book-btn">Login</button>
          </form>
          <button className="close-btn" onClick={() => setShowLogin(false)}>Close</button>
        </section>
      )}

      {showRegister && (
        <section className="auth-box">
          <h2>Create Account</h2>
          <form onSubmit={(e) => handleAuth(e, "register")}>
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button className="book-btn">Register</button>
          </form>
          <button className="close-btn" onClick={() => setShowRegister(false)}>Close</button>
        </section>
      )}

      <main className="events">
        {showBookings && (
          <section className="auth-box">
            <h2>My Bookings</h2>

            {bookings.length === 0 ? (
              <p>No bookings found.</p>
            ) : (
              bookings.map((booking) => (
                <div key={booking.id}>
                  <h3>{booking.eventName}</h3>
                  <p>Tickets: {booking.tickets}</p>
                  <p>Total: ₹{booking.totalPrice}</p>
                  <p>Status: {booking.status}</p>
                  {booking.status === "confirmed" && (
                    <button
                      className="close-btn"
                      onClick={() => cancelBooking(booking.id)}
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              ))
            )}

            <button
              className="close-btn"
              onClick={() => setShowBookings(false)}
            >
              Close
            </button>
          </section>
        )}
        <h2>Upcoming Events</h2>
        {loading && <p>Loading events...</p>}
        {error && <p>{error}</p>}

        <div className="event-grid">
          {events.map((event) => (
            <div className="event-card" key={event.id}>
              <span className="category">{event.category}</span>
              <h3>{event.name}</h3>
              <p>📍 {event.venue}</p>
              <p>📅 {new Date(event.dateTime).toLocaleString()}</p>
              <p>🎟️ {event.seatsAvailable} seats available</p>
              <h3>₹{event.ticketPrice}</h3>
              <button
                className="book-btn"
                onClick={() => handleBooking(event.id)}
              >
                Book Tickets
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default App;
