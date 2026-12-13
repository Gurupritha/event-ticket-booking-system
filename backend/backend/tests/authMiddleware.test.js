const request = require("supertest");
const express = require("express");
const jwt = require("jsonwebtoken");
const authMiddleware = require("../src/middleware/authMiddleware");

const app = express();

app.get("/protected", authMiddleware, (req, res) => {
  res.status(200).json({
    message: "Access granted",
    user: req.user
  });
});

describe("Authentication Middleware", () => {

  test("should reject request without token", async () => {
    const response = await request(app).get("/protected");

    expect(response.statusCode).toBe(401);
  });

  test("should allow request with valid token", async () => {
    const token = jwt.sign(
      { id: 1, email: "test@gmail.com" },
      "event_booking_secret"
    );

    const response = await request(app)
      .get("/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe("Access granted");
  });

});