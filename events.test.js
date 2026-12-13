const request = require("supertest");
const app = require("../src/app");
const db = require("../src/database");
const jwt = require("jsonwebtoken");
describe("Events API", () => {
  test("lists events", async () => {
    expect((await request(app).get("/api/events")).status).toBe(200);
  });
  test("filters events by search", async () => {
    const r = await request(app).get("/api/events?search=Music");
    expect(r.status).toBe(200);
    expect(r.body.every(e => e.name.includes("Music") || e.description.includes("Music") || e.event_code.includes("Music"))).toBe(true);
  });
  test("requires admin role to create events", async () => {
    const user = db.prepare("SELECT id FROM users WHERE role='user' LIMIT 1").get();
    const token = jwt.sign({id:user.id},process.env.JWT_SECRET || "development_only_change_this_secret");
    const r = await request(app).post("/api/events").set("Authorization",`Bearer ${token}`)
      .send({name:"Test",date:"2027-05-01",location:"Chennai",total_seats:10,price:100});
    expect(r.status).toBe(403);
  });
});
