
const request = require("supertest");
const app = require("../src/app");

describe("User Registration API", () => {

  const testEmail = `guru_test_${Date.now()}@gmail.com`;

  test("should register a new user successfully", async () => {
    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Guru",
        email: testEmail,
        password: "Test@123"
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe("User registered successfully");
  });

  test("should login an existing user successfully", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: testEmail,
        password: "Test@123"
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.token).toBeDefined();
  });

});
