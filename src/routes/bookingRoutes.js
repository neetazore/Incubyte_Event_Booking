
const express = require("express");
const router = express.Router();

const {
  bookEvent,
  getMyBookings,
  cancelBooking
} = require("../controllers/bookingController");

const {
  authenticateToken
} = require("../middleware/auth");

// Book Event (Login Required)
router.post("/:id", authenticateToken, bookEvent);

// Get My Bookings (Login Required)
router.get("/my", authenticateToken, getMyBookings);

// Cancel Booking (Login Required)
router.delete("/:id", authenticateToken, cancelBooking);

module.exports = router;
