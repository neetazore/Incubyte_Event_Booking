
const db = require("../config/database");

function bookEvent(req, res) {
  const eventId = Number(req.params.id);
  const tickets = Number(req.body.tickets);

  if (!Number.isInteger(tickets) || tickets < 1) {
    return res.status(400).json({
      message: "Tickets must be a positive integer"
    });
  }

  const event = db.prepare(
    "SELECT * FROM events WHERE id = ?"
  ).get(eventId);

  if (!event) {
    return res.status(404).json({
      message: "Event not found"
    });
  }

  if (new Date(event.dateTime) <= new Date()) {
    return res.status(400).json({
      message: "Cannot book a past event"
    });
  }

  if (tickets > event.seatsAvailable) {
    return res.status(400).json({
      message: "Not enough seats available"
    });
  }

  const totalPrice = tickets * event.ticketPrice;
  const bookingDate = new Date().toISOString();

  const createBooking = db.transaction(() => {
    const result = db.prepare(`
      INSERT INTO bookings (
        userId, eventId, tickets,
        totalPrice, bookingDate, status
      )
      VALUES (?, ?, ?, ?, ?, 'confirmed')
    `).run(
      req.user.id,
      eventId,
      tickets,
      totalPrice,
      bookingDate
    );

    db.prepare(`
      UPDATE events
      SET seatsAvailable = seatsAvailable - ?
      WHERE id = ?
    `).run(tickets, eventId);

    return result.lastInsertRowid;
  });

  const bookingId = createBooking();

  return res.status(201).json({
    message: "Booking successful",
    bookingId,
    totalPrice
  });
}

function getMyBookings(req, res) {
  const bookings = db.prepare(`
    SELECT bookings.*, events.name AS eventName,
           events.venue, events.dateTime
    FROM bookings
    JOIN events ON bookings.eventId = events.id
    WHERE bookings.userId = ?
    ORDER BY bookings.bookingDate DESC
  `).all(req.user.id);

  return res.status(200).json(bookings);
}

function cancelBooking(req, res) {
  const bookingId = Number(req.params.id);

  const booking = db.prepare(`
    SELECT bookings.*, events.dateTime
    FROM bookings
    JOIN events ON bookings.eventId = events.id
    WHERE bookings.id = ?
  `).get(bookingId);

  if (!booking) {
    return res.status(404).json({
      message: "Booking not found"
    });
  }

  if (booking.userId !== req.user.id) {
    return res.status(403).json({
      message: "You cannot cancel another user's booking"
    });
  }

  if (booking.status === "cancelled") {
    return res.status(400).json({
      message: "Booking already cancelled"
    });
  }

  if (new Date(booking.dateTime) <= new Date()) {
    return res.status(400).json({
      message: "Cannot cancel after event has started"
    });
  }

  const cancel = db.transaction(() => {
    db.prepare(`
      UPDATE bookings
      SET status = 'cancelled'
      WHERE id = ?
    `).run(bookingId);

    db.prepare(`
      UPDATE events
      SET seatsAvailable = seatsAvailable + ?
      WHERE id = ?
    `).run(booking.tickets, booking.eventId);
  });

  cancel();

  return res.status(200).json({
    message: "Booking cancelled successfully"
  });
}

function addSeats(req, res) {
  const eventId = Number(req.params.id);
  const seats = Number(req.body.seats);

  if (!Number.isInteger(seats) || seats < 1) {
    return res.status(400).json({
      message: "Seats must be a positive integer"
    });
  }

  const event = db.prepare(
    "SELECT * FROM events WHERE id = ?"
  ).get(eventId);

  if (!event) {
    return res.status(404).json({
      message: "Event not found"
    });
  }

  db.prepare(`
    UPDATE events
    SET seatsAvailable = seatsAvailable + ?
    WHERE id = ?
  `).run(seats, eventId);

  return res.status(200).json({
    message: "Seats added successfully",
    addedSeats: seats
  });
}

module.exports = {
  bookEvent,
  getMyBookings,
  cancelBooking,
  addSeats
};
