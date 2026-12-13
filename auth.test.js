const request = require("supertest");
const app = require("../src/app");
const db = require("../src/database");
describe("Authentication API", () => {
  const email = `test_${Date.now()}@example.com`;
  test("registers a user and hashes the password", async () => {
    const r = await request(app).post("/api/auth/register").send({name:"Test User",email,password:"password123"});
    expect(r.status).toBe(201);
    const user = db.prepare("SELECT * FROM users WHERE email=?").get(email);
    expect(user.password).not.toBe("password123");
    expect(user.role).toBe("user");
  });
  test("rejects duplicate email", async () => {
    const r = await request(app).post("/api/auth/register").send({name:"Test",email,password:"password123"});
    expect(r.status).toBe(409);
  });
  test("logs in and returns a token", async () => {
    const r = await request(app).post("/api/auth/login").send({email,password:"password123"});
    expect(r.status).toBe(200);
    expect(r.body.token).toBeTruthy();
  });
});
