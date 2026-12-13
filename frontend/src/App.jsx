
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:3000/api";

// Read role from JWT token
function getTokenPayload(token) {
  try {
    const payload = token.split(".")[1]
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    return JSON.parse(atob(payload));
  } catch {
    return {};
  }
}

function App() {
  const [bookings, setBookings] = useState([]);
  const [showBookings, setShowBookings] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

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

  const [eventForm, setEventForm] = useState({
    eventCode: "",
    name: "",
    venue: "",
    category: "",
    dateTime: "",
    ticketPrice: "",
    seatsAvailable: ""
  });

  const [editingEventId, setEditingEventId] = useState(null);
  const [addSeatsEventId, setAddSeatsEventId] = useState("");
  const [seatsToAdd, setSeatsToAdd] = useState("");

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    fetchEvents();
  }, []);

  async function fetchEvents(filters = {}) {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== "") {
          params.append(key, value);
        }
      });

      const query = params.toString();

      const response = await fetch(
        `${API}/events${query ? `/search?${query}` : ""}`
      );

      if (!response.ok) {
        throw new Error("Failed to load events");
      }

      const data = await response.json();
      setEvents(data);
    } catch {
      setError("Could not load events. Please check the server.");
    } finally {
      setLoading(false);
    }
  }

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
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Something went wrong");
        return;
      }

      if (type === "login") {
        const token = data.user.token;
        const tokenPayload = getTokenPayload(token);

        const loggedInUser = {
          ...data.user,
          role: data.user.role || tokenPayload.role
        };

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(loggedInUser));

        setUser(loggedInUser);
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

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setShowAdmin(false);
    setShowBookings(false);
    setMessage("Logged out successfully");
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
      const response = await fetch(
        `${API}/events/${eventId}/book`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ tickets })
        }
      );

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
      const response = await fetch(`${API}/bookings/me`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not load bookings");
        return;
      }

      setBookings(data);
      setShowBookings(true);
      setShowAdmin(false);
    } catch {
      setMessage("Server connection failed");
    }
  }

  async function cancelBooking(bookingId) {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `${API}/bookings/${bookingId}/cancel`,
        {
          method: "POST",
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
      fetchEvents();
    } catch {
      setMessage("Server connection failed");
    }
  }

  // Update event form values
  function handleEventFormChange(e) {
    const { name, value } = e.target;

    setEventForm((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  // Create or update event
  async function saveEvent(e) {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!isAdmin) {
      setMessage("Only Admin can manage events");
      return;
    }

    const eventData = {
      ...eventForm,
      ticketPrice: Number(eventForm.ticketPrice),
      seatsAvailable: Number(eventForm.seatsAvailable)
    };

    try {
      const url = editingEventId
        ? `${API}/events/${editingEventId}`
        : `${API}/events`;

      const response = await fetch(url, {
        method: editingEventId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(eventData)
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not save event");
        return;
      }

      setMessage(
        editingEventId
          ? "Event updated successfully!"
          : "Event created successfully!"
      );

      resetEventForm();
      fetchEvents();
    } catch {
      setMessage("Server connection failed");
    }
  }

  function resetEventForm() {
    setEventForm({
      eventCode: "",
      name: "",
      venue: "",
      category: "",
      dateTime: "",
      ticketPrice: "",
      seatsAvailable: ""
    });

    setEditingEventId(null);
  }

  // Load event details into form for editing
  function editEvent(event) {
    const date = new Date(event.dateTime);
    const localDate = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);

    setEventForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: localDate,
      ticketPrice: event.ticketPrice,
      seatsAvailable: event.seatsAvailable
    });

    setEditingEventId(event.id);
    setShowAdmin(true);
    setShowBookings(false);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Delete event
  async function deleteEvent(eventId) {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`${API}/events/${eventId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not delete event");
        return;
      }

      setMessage("Event deleted successfully!");
      fetchEvents();
    } catch {
      setMessage("Server connection failed");
    }
  }

  // Add seats to an event
  async function handleAddSeats(e) {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!addSeatsEventId || Number(seatsToAdd) < 1) {
      setMessage("Please select an event and enter valid seats");
      return;
    }

    try {
      const response = await fetch(
        `${API}/events/${addSeatsEventId}/add-seats`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            seats: Number(seatsToAdd)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Could not add seats");
        return;
      }

      setMessage("Seats added successfully!");
      setSeatsToAdd("");
      setAddSeatsEventId("");

      fetchEvents();
    } catch {
      setMessage("Server connection failed");
    }
  }

  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <h2>EventBook</h2>

        <div>
          {user ? (
            <>
              <span>
                Welcome, {user.name}
              </span>

              {isAdmin && (
                <button
                  className="nav-btn"
                  onClick={() => {
                    setShowAdmin(!showAdmin);
                    setShowBookings(false);
                    setShowLogin(false);
                    setShowRegister(false);
                  }}
                >
                  Admin Dashboard
                </button>
              )}

              <button className="nav-btn" onClick={loadBookings}>
                My Bookings
              </button>

              <button className="nav-btn" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="nav-btn"
                onClick={() => {
                  setShowLogin(true);
                  setShowRegister(false);
                  setMessage("");
                }}
              >
                Login
              </button>

              <button
                className="nav-btn signup"
                onClick={() => {
                  setShowRegister(true);
                  setShowLogin(false);
                  setMessage("");
                }}
              >
                Register
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <h1>Discover Amazing Events</h1>
        <p>
          Find events, book tickets and enjoy unforgettable experiences.
        </p>
      </section>

      {message && (
        <p className="auth-message">{message}</p>
      )}

      {/* Login */}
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

            <button className="book-btn">
              Login
            </button>
          </form>

          <button
            className="close-btn"
            onClick={() => setShowLogin(false)}
          >
            Close
          </button>
        </section>
      )}

      {/* Register */}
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

            <button className="book-btn">
              Register
            </button>
          </form>

          <button
            className="close-btn"
            onClick={() => setShowRegister(false)}
          >
            Close
          </button>
        </section>
      )}

      {/* Admin Dashboard */}
      {showAdmin && isAdmin && (
        <section className="auth-box admin-panel">
          <h2>Admin Dashboard</h2>

          <h3>
            {editingEventId ? "Edit Event" : "Create New Event"}
          </h3>

          <form onSubmit={saveEvent}>
            <input
              type="text"
              name="eventCode"
              placeholder="Event Code"
              value={eventForm.eventCode}
              onChange={handleEventFormChange}
              required
            />

            <input
              type="text"
              name="name"
              placeholder="Event Name"
              value={eventForm.name}
              onChange={handleEventFormChange}
              required
            />

            <input
              type="text"
              name="venue"
              placeholder="Venue"
              value={eventForm.venue}
              onChange={handleEventFormChange}
              required
            />

            <input
              type="text"
              name="category"
              placeholder="Category"
              value={eventForm.category}
              onChange={handleEventFormChange}
              required
            />

            <label>Event Date and Time</label>
            <input
              type="datetime-local"
              name="dateTime"
              value={eventForm.dateTime}
              onChange={handleEventFormChange}
              required
            />

            <input
              type="number"
              name="ticketPrice"
              placeholder="Ticket Price"
              min="0"
              step="0.01"
              value={eventForm.ticketPrice}
              onChange={handleEventFormChange}
              required
            />

            <input
              type="number"
              name="seatsAvailable"
              placeholder="Available Seats"
              min="1"
              value={eventForm.seatsAvailable}
              onChange={handleEventFormChange}
              required
            />

            <button className="book-btn" type="submit">
              {editingEventId ? "Update Event" : "Create Event"}
            </button>

            {editingEventId && (
              <button
                className="close-btn"
                type="button"
                onClick={resetEventForm}
              >
                Cancel Edit
              </button>
            )}
          </form>

          <hr />

          <h3>Add Seats</h3>

          <form onSubmit={handleAddSeats}>
            <select
              value={addSeatsEventId}
              onChange={(e) => setAddSeatsEventId(e.target.value)}
              required
            >
              <option value="">Select Event</option>

              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="1"
              placeholder="Number of seats to add"
              value={seatsToAdd}
              onChange={(e) => setSeatsToAdd(e.target.value)}
              required
            />

            <button className="book-btn" type="submit">
              Add Seats
            </button>
          </form>

          <button
            className="close-btn"
            onClick={() => {
              setShowAdmin(false);
              resetEventForm();
            }}
          >
            Close Dashboard
          </button>
        </section>
      )}

      {/* My Bookings */}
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

      {/* Event Search */}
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
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />

          <label>To Date</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />

          <input
            type="number"
            min="0"
            placeholder="Minimum Price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />

          <input
            type="number"
            min="0"
            placeholder="Maximum Price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />

          <button className="book-btn" type="submit">
            Search Events
          </button>

          <button
            className="close-btn"
            type="button"
            onClick={clearFilters}
          >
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
                <span className="category">
                  {event.category}
                </span>

                <h3>{event.name}</h3>

                <p>📍 {event.venue}</p>

                <p>
                  📅 {new Date(event.dateTime).toLocaleString()}
                </p>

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
                  {started
                    ? "Event Started"
                    : event.seatsAvailable < 1
                      ? "Sold Out"
                      : "Book Tickets"}
                </button>

                {/* Admin Event Controls */}
                {isAdmin && (
                  <div className="admin-actions">
                    <button
                      className="book-btn"
                      onClick={() => editEvent(event)}
                    >
                      Edit Event
                    </button>

                    <button
                      className="close-btn"
                      onClick={() => deleteEvent(event.id)}
                    >
                      Delete Event
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default App;
