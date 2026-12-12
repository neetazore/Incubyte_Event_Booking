
import { describe, it, expect, beforeEach } from "vitest";

const express = require("express");
const request = require("supertest");
const db = require("../src/config/database");

const {
  updateEvent
} = require("../src/controllers/eventController");

const app = express();

app.use(express.json());

app.put("/events/:id", updateEvent);

let eventId;

beforeEach(() => {
  db.prepare("DELETE FROM bookings").run();
  db.prepare("DELETE FROM events").run();

  const result = db.prepare(`
    INSERT INTO events (
      eventCode,
      name,
      venue,
      category,
      dateTime,
      ticketPrice,
      seatsAvailable
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    "UPDATE101",
    "Java Workshop",
    "Mumbai",
    "Technology",
    "2027-12-20T10:00:00",
    500,
    50
  );

  eventId = result.lastInsertRowid;
});

describe("Update Event API", () => {
  it("should update an existing event", async () => {
    const response = await request(app)
      .put(`/events/${eventId}`)
      .send({
        name: "Advanced Java Workshop",
        ticketPrice: 700
      });

    expect(response.status).toBe(200);

    expect(response.body.message).toBe(
      "Event updated successfully"
    );

    const updatedEvent = db.prepare(
      "SELECT * FROM events WHERE id = ?"
    ).get(eventId);

    expect(updatedEvent.name).toBe(
      "Advanced Java Workshop"
    );

    expect(updatedEvent.ticketPrice).toBe(700);
  });

  it("should return 404 for an invalid event ID", async () => {
    const response = await request(app)
      .put("/events/999999")
      .send({
        name: "New Event"
      });

    expect(response.status).toBe(404);
  });
});
