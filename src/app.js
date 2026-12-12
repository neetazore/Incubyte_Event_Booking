
const express = require("express");
const cors = require("cors");
const app = express();

const eventRoutes = require("./routes/eventRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const authRoutes = require("./routes/authRoutes");

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Event Booking API is running!"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);

// Booking routes
app.use("/api", bookingRoutes);

module.exports = app;
