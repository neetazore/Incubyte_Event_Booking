import { describe, it, expect, beforeEach } from "vitest";

const express = require("express");
const request = require("supertest");
const db = require("../src/config/database");

const {
  deleteEvent
} = require("../src/controllers/eventController");

const app = express();

app.use(express.json());
app.delete("/events/:id", deleteEvent);

let eventId;

beforeEach(() => {
  db.prepare("DELETE FROM bookings").run();
  db.prepare("DELETE FROM events").run();

  const result = db.prepare(`
    INSERT INTO events (
      eventCode, name, venue, category,
      dateTime, ticketPrice, seatsAvailable
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    "DELETE101",
    "Java Workshop",
    "Mumbai",
    "Technology",
    "2027-12-20T10:00:00",
    500,
    50
  );

  eventId = result.lastInsertRowid;
});

describe("Delete Event API", () => {
  it("should delete an existing event", async () => {
    const response = await request(app)
      .delete(`/events/${eventId}`);

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Event deleted successfully");

    const event = db.prepare(
      "SELECT * FROM events WHERE id = ?"
    ).get(eventId);

    expect(event).toBeUndefined();
  });

  it("should return 404 for an invalid event ID", async () => {
    const response = await request(app)
      .delete("/events/999999");

    expect(response.status).toBe(404);
  });
});