import { describe, it, expect, beforeEach } from "vitest";

const express = require("express");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const db = require("../src/config/database");

const { registerUser } = require("../src/models/user");
const {
  bookEvent,
  getMyBookings,
  cancelBooking
} = require("../src/controllers/bookingController");

const { authenticateToken } = require("../src/middleware/auth");

const app = express();
app.use(express.json());

app.post("/events/:id/book", authenticateToken, bookEvent);
app.get("/bookings/me", authenticateToken, getMyBookings);
app.post("/bookings/:id/cancel", authenticateToken, cancelBooking);

let eventId;
let token;

beforeEach(async () => {
  db.prepare("DELETE FROM bookings").run();
  db.prepare("DELETE FROM events").run();
  db.prepare("DELETE FROM users").run();

  const user = await registerUser({
    name: "Neeta",
    email: "booking@test.com",
    password: "password123"
  });

  token = jwt.sign(
    { id: user.id, email: user.email, role: "user" },
    "development-secret-change-me"
  );

  const event = db.prepare(`
    INSERT INTO events (
      eventCode, name, venue, category,
      dateTime, ticketPrice, seatsAvailable
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    "BOOK101",
    "Java Workshop",
    "Mumbai",
    "Technology",
    "2027-12-20T10:00:00",
    500,
    10
  );

  eventId = event.lastInsertRowid;
});

describe("Booking API", () => {
  it("should book event tickets successfully", async () => {
    const response = await request(app)
      .post(`/events/${eventId}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.totalPrice).toBe(1000);
  });

  it("should reject booking more tickets than available", async () => {
    const response = await request(app)
      .post(`/events/${eventId}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 20 });

    expect(response.status).toBe(400);
  });

  it("should show user's bookings", async () => {
    await request(app)
      .post(`/events/${eventId}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 2 });

    const response = await request(app)
      .get("/bookings/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.length).toBe(1);
  });

  it("should cancel booking and return seats", async () => {
    const booking = await request(app)
      .post(`/events/${eventId}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ tickets: 2 });

    const bookingId = booking.body.bookingId;

    const response = await request(app)
      .post(`/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);

    const event = db.prepare(
      "SELECT seatsAvailable FROM events WHERE id = ?"
    ).get(eventId);

    expect(event.seatsAvailable).toBe(10);
  });
});