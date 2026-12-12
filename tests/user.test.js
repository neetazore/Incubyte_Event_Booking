
import { describe, it, expect, beforeEach } from "vitest";
const db = require("../src/config/database");
const { registerUser, loginUser } = require("../src/models/user");

beforeEach(() => {
  db.prepare("DELETE FROM bookings").run();
  db.prepare("DELETE FROM users").run();
});

describe("User Registration", () => {

  it("should register a new user", async () => {
    const user = await registerUser({
      name: "Neeta",
      email: "neeta@test.com",
      password: "password123"
    });

    expect(user.name).toBe("Neeta");
    expect(user.email).toBe("neeta@test.com");
    expect(user.id).toBeDefined();
  });

  it("should reject duplicate email", async () => {
    const details = {
      name: "Neeta",
      email: "duplicate@test.com",
      password: "password123"
    };

    await registerUser(details);

    await expect(
      registerUser(details)
    ).rejects.toThrow("Email already registered");
  });

  it("should reject missing fields", async () => {
    await expect(
      registerUser({
        name: "",
        email: "",
        password: ""
      })
    ).rejects.toThrow("All fields are required");
  });

});

describe("User Login", () => {

  it("should login with correct credentials", async () => {
    await registerUser({
      name: "Neeta",
      email: "login@test.com",
      password: "password123"
    });

    const result = await loginUser({
      email: "login@test.com",
      password: "password123"
    });

    expect(result.email).toBe("login@test.com");
    expect(result.token).toBeDefined();
  });

  it("should reject incorrect password", async () => {
    await registerUser({
      name: "Neeta",
      email: "wrong@test.com",
      password: "password123"
    });

    await expect(
      loginUser({
        email: "wrong@test.com",
        password: "wrongpassword"
      })
    ).rejects.toThrow("Invalid email or password");
  });

});
