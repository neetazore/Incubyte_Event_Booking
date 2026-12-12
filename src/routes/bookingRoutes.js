
const express = require("express");
const router = express.Router();

const {
  bookEvent,
  getMyBookings,
  cancelBooking
} = require("../controllers/bookingController");

const { authenticateToken } = require("../middleware/auth");

router.post("/events/:id/book", authenticateToken, bookEvent);
router.get("/bookings/me", authenticateToken, getMyBookings);
router.post("/bookings/:id/cancel", authenticateToken, cancelBooking);

module.exports = router;
