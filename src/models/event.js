const eventCodes = new Set();

function createEvent(details) {
  if (!details.name) {
    throw new Error("Event name is required");
  }

  if (!details.eventCode) {
    throw new Error("Event code is required");
  }

  if (eventCodes.has(details.eventCode)) {
    throw new Error("Event code already exists");
  }

  if (details.ticketPrice <= 0) {
    throw new Error("Ticket price must be greater than zero");
  }

  if (details.seatsAvailable <= 0) {
    throw new Error("Seats available must be greater than zero");
  }

  if (!Number.isInteger(details.seatsAvailable)) {
    throw new Error("Seats must be a whole number");
  }

  eventCodes.add(details.eventCode);

  return {
    id: Date.now().toString(),
    eventCode: details.eventCode,
    name: details.name,
    venue: details.venue,
    category: details.category,
    dateTime: details.dateTime,
    ticketPrice: details.ticketPrice,
    seatsAvailable: details.seatsAvailable
  };
}

module.exports = { createEvent };