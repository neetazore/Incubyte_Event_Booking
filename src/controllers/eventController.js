
const db = require("../config/database");

// Create Event
function createEvent(req, res) {
  const {
    eventCode, name, venue, category,
    dateTime, ticketPrice, seatsAvailable
  } = req.body;

  if (
    !eventCode || !name || !venue || !category ||
    !dateTime || ticketPrice == null || seatsAvailable == null
  ) {
    return res.status(400).json({
      message: "All event fields are required"
    });
  }

  if (
    !Number.isFinite(Number(ticketPrice)) ||
    Number(ticketPrice) <= 0 ||
    !Number.isInteger(Number(seatsAvailable)) ||
    Number(seatsAvailable) < 0
  ) {
    return res.status(400).json({
      message: "Invalid ticket price or seats available"
    });
  }

  try {
    const result = db.prepare(`
      INSERT INTO events (
        eventCode, name, venue, category,
        dateTime, ticketPrice, seatsAvailable
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      eventCode, name, venue, category,
      dateTime, Number(ticketPrice), Number(seatsAvailable)
    );

    return res.status(201).json({
      message: "Event created successfully",
      eventId: result.lastInsertRowid
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "Event code already exists"
      });
    }

    return res.status(500).json({
      message: "Could not create event"
    });
  }
}

// Get All Events
function getEvents(req, res) {
  const events = db.prepare(`
    SELECT * FROM events ORDER BY dateTime ASC
  `).all();

  return res.status(200).json(events);
}

// Search Events
function searchEvents(req, res) {
  const {
    q,
    category,
    venue,
    dateFrom,
    dateTo,
    minPrice,
    maxPrice
  } = req.query;

  let sql = "SELECT * FROM events WHERE 1=1";
  const params = [];

  if (q) {
    sql += " AND (name LIKE ? OR eventCode LIKE ?)";
    params.push(`%${q}%`, `%${q}%`);
  }

  if (category) {
    sql += " AND category LIKE ?";
    params.push(`%${category}%`);
  }

  if (venue) {
    sql += " AND venue LIKE ?";
    params.push(`%${venue}%`);
  }

  if (dateFrom) {
    sql += " AND dateTime >= ?";
    params.push(dateFrom);
  }

  if (dateTo) {
    sql += " AND dateTime <= ?";
    params.push(dateTo);
  }

  if (minPrice !== undefined && minPrice !== "") {
    sql += " AND ticketPrice >= ?";
    params.push(Number(minPrice));
  }

  if (maxPrice !== undefined && maxPrice !== "") {
    sql += " AND ticketPrice <= ?";
    params.push(Number(maxPrice));
  }

  sql += " ORDER BY dateTime ASC";

  const events = db.prepare(sql).all(...params);
  return res.status(200).json(events);
}

// Update Event
function updateEvent(req, res) {
  const eventId = Number(req.params.id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    return res.status(404).json({
      message: "Event not found"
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

  const allowedFields = [
    "eventCode", "name", "venue", "category",
    "dateTime", "ticketPrice", "seatsAvailable"
  ];

  const updates = [];
  const values = [];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates.push(`${field} = ?`);

      if (field === "ticketPrice" || field === "seatsAvailable") {
        values.push(Number(req.body[field]));
      } else {
        values.push(req.body[field]);
      }
    }
  }

  if (updates.length === 0) {
    return res.status(400).json({
      message: "No fields provided to update"
    });
  }

  if (
    req.body.ticketPrice !== undefined &&
    (!Number.isFinite(Number(req.body.ticketPrice)) ||
      Number(req.body.ticketPrice) <= 0)
  ) {
    return res.status(400).json({
      message: "Invalid ticket price"
    });
  }

  if (
    req.body.seatsAvailable !== undefined &&
    (!Number.isInteger(Number(req.body.seatsAvailable)) ||
      Number(req.body.seatsAvailable) < 0)
  ) {
    return res.status(400).json({
      message: "Invalid seats available"
    });
  }

  values.push(eventId);

  try {
    db.prepare(`
      UPDATE events SET ${updates.join(", ")} WHERE id = ?
    `).run(...values);

    return res.status(200).json({
      message: "Event updated successfully"
    });
  } catch (error) {
    if (error.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(409).json({
        message: "Event code already exists"
      });
    }

    return res.status(500).json({
      message: "Could not update event"
    });
  }
}

// Delete Event
function deleteEvent(req, res) {
  const eventId = Number(req.params.id);

  if (!Number.isInteger(eventId) || eventId <= 0) {
    return res.status(404).json({
      message: "Event not found"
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

  try {
    db.prepare(
      "DELETE FROM events WHERE id = ?"
    ).run(eventId);

    return res.status(200).json({
      message: "Event deleted successfully"
    });
  } catch (error) {
    return res.status(409).json({
      message: "Cannot delete event with existing bookings"
    });
  }
}

// Export Functions
module.exports = {
  createEvent,
  getEvents,
  searchEvents,
  updateEvent,
  deleteEvent
};
