
const express = require("express");
const router = express.Router();

const {
  bookEvent,
  getMyBookings,
  cancelBooking,
  addSeats
} = require("../controllers/bookingController");

const {
  authenticateToken,
  requireAdmin
} = require("../middleware/auth");

router.post("/events/:id/book", authenticateToken, bookEvent);

router.get("/bookings/me", authenticateToken, getMyBookings);

router.post(
  "/bookings/:id/cancel",
  authenticateToken,
  cancelBooking
);

router.post(
  "/events/:id/add-seats",
  authenticateToken,
  requireAdmin,
  addSeats
);

module.exports = router;
