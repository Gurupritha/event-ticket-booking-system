const request = require("supertest");
const app = require("../src/app");
const db = require("../src/database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
describe("Booking API", () => {
  let token, userId, eventId, bookingId;
  beforeAll(async () => {
    const email = `book_${Date.now()}@example.com`;
    const hash = await bcrypt.hash("password123",10);
    userId = Number(db.prepare("INSERT INTO users(name,email,password) VALUES(?,?,?)").run("Book User",email,hash).lastInsertRowid);
    token = jwt.sign({id:userId},process.env.JWT_SECRET || "development_only_change_this_secret");
    const event = db.prepare("SELECT id FROM events WHERE date >= date('now') LIMIT 1").get();
    eventId = event && event.id;
  });
  test("creates a booking", async () => {
    if (!eventId) return;
    const r = await request(app).post("/api/bookings").set("Authorization",`Bearer ${token}`).send({event_id:eventId,seats:1});
    expect(r.status).toBe(201);
    bookingId = r.body.bookingId;
  });
  test("shows current user's bookings", async () => {
    const r = await request(app).get("/api/bookings/mine").set("Authorization",`Bearer ${token}`);
    expect(r.status).toBe(200);
    expect(Array.isArray(r.body)).toBe(true);
  });
  test("cancels a booking", async () => {
    if (!bookingId) return;
    const r = await request(app).post(`/api/bookings/${bookingId}/cancel`).set("Authorization",`Bearer ${token}`);
    expect(r.status).toBe(200);
  });
});
