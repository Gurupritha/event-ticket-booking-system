
const request = require("supertest");
const app = require("../src/app");
const jwt = require("jsonwebtoken");

describe("Events API", () => {

  let eventId;

  const token = jwt.sign(
    { id: 1 },
    process.env.JWT_SECRET || "event_booking_secret"
  );

  test("should get all events successfully", async () => {
    const response = await request(app)
      .get("/api/events");

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  test("should create a new event successfully", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Tech Conference",
        description: "Technology event",
        date: "2027-01-15",
        location: "Chennai",
        available_tickets: 100,
        price: 500
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe("Event created successfully");

    eventId = response.body.eventId;
  });

  test("should update an event successfully", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Updated Tech Conference",
        description: "Updated event",
        date: "2027-02-15",
        location: "Coimbatore",
        available_tickets: 150,
        price: 600
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe("Event updated successfully");
  });

  test("should delete an event successfully", async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe("Event deleted successfully");
  });

});
