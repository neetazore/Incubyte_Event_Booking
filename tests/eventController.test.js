import { describe, it, expect, beforeEach } from "vitest";

const express = require("express");
const request = require("supertest");
const db = require("../src/config/database");

const {
  createEvent,
  getEvents
} = require("../src/controllers/eventController");

const app = express();
app.use(express.json());

app.post("/events", createEvent);
app.get("/events", getEvents);

beforeEach(() => {
  db.prepare("DELETE FROM bookings").run();
  db.prepare("DELETE FROM events").run();
});

describe("Event API", () => {
  it("should create a new event", async () => {
    const response = await request(app)
      .post("/events")
      .send({
        eventCode: "EVT101",
        name: "Java Workshop",
        venue: "Mumbai",
        category: "Technology",
        dateTime: "2027-01-20T10:00:00",
        ticketPrice: 500,
        seatsAvailable: 50
      });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("Event created successfully");
  });

  it("should reject missing event fields", async () => {
    const response = await request(app)
      .post("/events")
      .send({
        eventCode: "EVT102"
      });

    expect(response.status).toBe(400);
  });

  it("should reject invalid ticket price", async () => {
    const response = await request(app)
      .post("/events")
      .send({
        eventCode: "EVT103",
        name: "Java Workshop",
        venue: "Mumbai",
        category: "Technology",
        dateTime: "2027-01-20T10:00:00",
        ticketPrice: -100,
        seatsAvailable: 50
      });

    expect(response.status).toBe(400);
  });

  it("should reject duplicate event code", async () => {
    const event = {
      eventCode: "EVT104",
      name: "Java Workshop",
      venue: "Mumbai",
      category: "Technology",
      dateTime: "2027-01-20T10:00:00",
      ticketPrice: 500,
      seatsAvailable: 50
    };

    await request(app).post("/events").send(event);
    const response = await request(app).post("/events").send(event);

    expect(response.status).toBe(409);
  });

  it("should return all events", async () => {
    await request(app).post("/events").send({
      eventCode: "EVT105",
      name: "Java Workshop",
      venue: "Mumbai",
      category: "Technology",
      dateTime: "2027-01-20T10:00:00",
      ticketPrice: 500,
      seatsAvailable: 50
    });

    const response = await request(app).get("/events");

    expect(response.status).toBe(200);
    expect(response.body.length).toBe(1);
  });
});