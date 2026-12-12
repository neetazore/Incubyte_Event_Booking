import { describe, it, expect } from "vitest";
const express = require("express");
const request = require("supertest");
const jwt = require("jsonwebtoken");

const {
  authenticateToken,
  requireAdmin
} = require("../src/middleware/auth");

const app = express();

app.get("/protected", authenticateToken, (req, res) => {
  res.json({ message: "Access granted" });
});

app.get("/admin", authenticateToken, requireAdmin, (req, res) => {
  res.json({ message: "Admin access granted" });
});

const secret = "development-secret-change-me";

describe("Authentication Middleware", () => {
  it("should reject request without token", async () => {
    const response = await request(app).get("/protected");

    expect(response.status).toBe(401);
  });

  it("should allow valid token", async () => {
    const token = jwt.sign(
      { id: 1, role: "user" },
      secret
    );

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
  });

  it("should reject invalid token", async () => {
    const response = await request(app)
      .get("/protected")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(403);
  });

  it("should reject normal user from admin route", async () => {
    const token = jwt.sign(
      { id: 1, role: "user" },
      secret
    );

    const response = await request(app)
      .get("/admin")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
  });

  it("should allow admin access", async () => {
    const token = jwt.sign(
      { id: 1, role: "admin" },
      secret
    );

    const response = await request(app)
      .get("/admin")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
  });
});