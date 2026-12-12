import { describe, it, expect } from "vitest";
const { createEvent } = require("../src/models/event");

describe("Event Model", () => {
  it("should create an event with valid details", () => {
    const event = createEvent({
      eventCode: "EVT001",
      name: "Java Workshop",
      venue: "Mumbai",
      category: "Technology",
      dateTime: "2027-01-15T10:00:00",
      ticketPrice: 500,
      seatsAvailable: 100
    });

    expect(event.name).toBe("Java Workshop");
    expect(event.ticketPrice).toBe(500);
    expect(event.seatsAvailable).toBe(100);
  }); 
  it("should reject an event without a name", () => {
  expect(() => createEvent({
    eventCode: "EVT002",
    venue: "Mumbai",
    category: "Technology",
    dateTime: "2027-01-15T10:00:00",
    ticketPrice: 500,
    seatsAvailable: 100
  })).toThrow("Event name is required");
});

it("should reject an event without an event code", () => {
  expect(() => createEvent({
    name: "Java Workshop",
    venue: "Mumbai",
    category: "Technology",
    dateTime: "2027-01-15T10:00:00",
    ticketPrice: 500,
    seatsAvailable: 100
  })).toThrow("Event code is required");
});
it("should reject an event with invalid ticket price", () => {
  expect(() => createEvent({
    eventCode: "EVT003",
    name: "Java Workshop",
    venue: "Mumbai",
    category: "Technology",
    dateTime: "2027-01-15T10:00:00",
    ticketPrice: 0,
    seatsAvailable: 100
  })).toThrow("Ticket price must be greater than zero");
});
it("should reject an event with invalid seats", () => {
  expect(() => createEvent({
    eventCode: "EVT004",
    name: "Java Workshop",
    venue: "Mumbai",
    category: "Technology",
    dateTime: "2027-01-15T10:00:00",
    ticketPrice: 500,
    seatsAvailable: 0
  })).toThrow("Seats available must be greater than zero");
});

it("should reject duplicate event codes", () => {
  const firstEvent = createEvent({
    eventCode: "EVT006",
    name: "Java Workshop",
    venue: "Mumbai",
    category: "Technology",
    dateTime: "2027-01-15T10:00:00",
    ticketPrice: 500,
    seatsAvailable: 100
  });

  expect(() => createEvent({
    eventCode: "EVT006",
    name: "Python Workshop",
    venue: "Mumbai",
    category: "Technology",
    dateTime: "2027-01-16T10:00:00",
    ticketPrice: 400,
    seatsAvailable: 50
  })).toThrow("Event code already exists");
});
});


