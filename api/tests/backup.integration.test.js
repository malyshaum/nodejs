process.env.JWT_SECRET = "testsecret";
process.env.NODE_ENV = "test";

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");

function tokenFor(role) {
  return jwt.sign(
    { sub: "user1", role, name: "A", surname: "B", email: "a@b.com" },
    process.env.JWT_SECRET
  );
}

describe("backup integration", () => {
  test("GET /api/backup/status requires admin", async () => {
    const res = await request(app)
      .get("/api/backup/status")
      .set("Authorization", `Bearer ${tokenFor("admin")}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("running");
  });

  test("GET /api/backup/status rejects teacher", async () => {
    const res = await request(app)
      .get("/api/backup/status")
      .set("Authorization", `Bearer ${tokenFor("teacher")}`);

    expect(res.status).toBe(403);
  });
});
