
const {
  registerUser,
  loginUser
} = require("../models/user");

// Register User
async function register(req, res) {
  try {
    const user = await registerUser(req.body);

    return res.status(201).json({
      message: "Registration successful",
      user
    });
  } catch (error) {
    if (
      error.message === "Email already registered" ||
      error.message === "All fields are required"
    ) {
      return res.status(400).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: "Registration failed"
    });
  }
}

// Login User
async function login(req, res) {
  try {
    const user = await loginUser(req.body);

    return res.status(200).json({
      message: "Login successful",
      user
    });
  } catch (error) {
    if (
      error.message === "Invalid email or password" ||
      error.message === "Email and password are required"
    ) {
      return res.status(401).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: "Login failed"
    });
  }
}

module.exports = {
  register,
  login
};
