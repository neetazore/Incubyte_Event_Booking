
import { describe, it, expect, beforeEach } from "vitest";

const express = require("express");
const request = require("supertest");
const db = require("../src/config/database");

const { searchEvents } = require("../src/controllers/eventController");

const app = express();
app.use(express.json());

app.get("/events/search", searchEvents);

beforeEach(() => {
  // Delete bookings first because of foreign key constraints
  db.prepare("DELETE FROM bookings").run();

  // Now safely delete existing events
  db.prepare("DELETE FROM events").run();

  // Insert first test event
  db.prepare(`
    INSERT INTO events (
      eventCode, name, venue, category,
      dateTime, ticketPrice, seatsAvailable
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    "SEARCH101",
    "Java Workshop",
    "Mumbai",
    "Technology",
    "2027-12-20T10:00:00",
    500,
    50
  );

  // Insert second test event
  db.prepare(`
    INSERT INTO events (
      eventCode, name, venue, category,
      dateTime, ticketPrice, seatsAvailable
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    "SEARCH102",
    "Music Concert",
    "Pune",
    "Entertainment",
    "2027-12-25T18:00:00",
    800,
    100
  );
});

describe("Event Search API", () => {
  it("should search events by name", async () => {
    const response = await request(app)
      .get("/events/search?q=Java");

    expect(response.status).toBe(200);
    expect(response.body.length).toBe(1);
    expect(response.body[0].name).toBe("Java Workshop");
  });

  it("should search events by category", async () => {
    const response = await request(app)
      .get("/events/search?category=Entertainment");

    expect(response.status).toBe(200);
    expect(response.body.length).toBe(1);
    expect(response.body[0].name).toBe("Music Concert");
  });
});
