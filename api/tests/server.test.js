process.env.JWT_SECRET = "testsecret";
process.env.NODE_ENV = "test";

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");

describe("server routes", () => {
  test("rejects unauthenticated access", async () => {
    const res = await request(app).get("/api/students");
    expect(res.status).toBe(401);
  });

  test("rejects unauthenticated backup access", async () => {
    const res = await request(app).get("/api/backup/status");
    expect(res.status).toBe(401);
  });

  test("rejects student role for admin-only backup", async () => {
    const token = jwt.sign(
      { sub: "user1", role: "student", name: "A", surname: "B", email: "a@b.com" },
      process.env.JWT_SECRET
    );

    const res = await request(app)
      .get("/api/backup/status")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  test("rejects student role for write operations", async () => {
    const token = jwt.sign(
      { sub: "user1", role: "student", name: "A", surname: "B", email: "a@b.com" },
      process.env.JWT_SECRET
    );

    const res = await request(app)
      .post("/api/students")
      .set("Authorization", `Bearer ${token}`)
      .send({ name: "A", age: 20, group: 1, userId: "00000000-0000-4000-8000-000000000000" });

    expect(res.status).toBe(403);
  });

  test("validates auth register payload", async () => {
    const res = await request(app).post("/api/auth/register").send({});
    expect(res.status).toBe(400);
  });

  test("validates auth login payload", async () => {
    const res = await request(app).post("/api/auth/login").send({});
    expect(res.status).toBe(400);
  });
});
