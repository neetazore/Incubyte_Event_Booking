
const express = require("express");
const router = express.Router();

const {
  createEvent,
  getEvents,
  searchEvents,
  updateEvent,
  deleteEvent
} = require("../controllers/eventController");

const {
  authenticateToken,
  requireAdmin
} = require("../middleware/auth");

// Search Events
router.get("/search", searchEvents);

// Create Event
router.post("/", authenticateToken, requireAdmin, createEvent);

// Update Event
router.put("/:id", authenticateToken, requireAdmin, updateEvent);

// Delete Event
router.delete("/:id", authenticateToken, requireAdmin, deleteEvent);

// Get All Events
router.get("/", getEvents);

module.exports = router;
