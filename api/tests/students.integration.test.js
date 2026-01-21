process.env.JWT_SECRET = "testsecret";
process.env.NODE_ENV = "test";

jest.mock("../src/repositories/studentRepository", () => {
  return jest.fn();
});

const request = require("supertest");
const jwt = require("jsonwebtoken");

const validUserId = "550e8400-e29b-41d4-a716-446655440000";

function tokenFor(role) {
  return jwt.sign(
    { sub: "user1", role, name: "A", surname: "B", email: "a@b.com" },
    process.env.JWT_SECRET
  );
}

function buildAppWithRepo(mockRepo) {
  jest.resetModules();
  jest.doMock("../src/repositories/studentRepository", () => {
    return jest.fn().mockImplementation(() => mockRepo);
  });
  return require("../app");
}

describe("students integration", () => {
  test("GET /api/students returns list", async () => {
    const mockRepo = {
      getAll: jest.fn().mockResolvedValue([{ id: "1" }]),
      create: jest.fn(),
      getById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      getByGroup: jest.fn(),
      averageAge: jest.fn(),
      replaceAll: jest.fn(),
    };

    const app = buildAppWithRepo(mockRepo);
    const res = await request(app)
      .get("/api/students")
      .set("Authorization", `Bearer ${tokenFor("student")}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ id: "1" }]);
  });

  test("POST /api/students creates student", async () => {
    const mockRepo = {
      getAll: jest.fn(),
      create: jest.fn().mockResolvedValue({
        id: "1",
        name: "Alex",
        age: 20,
        group: 1,
        userId: validUserId,
      }),
      getById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      getByGroup: jest.fn(),
      averageAge: jest.fn(),
      replaceAll: jest.fn(),
    };

    const app = buildAppWithRepo(mockRepo);
    const res = await request(app)
      .post("/api/students")
      .set("Authorization", `Bearer ${tokenFor("teacher")}`)
      .send({
        name: "Alex",
        age: 20,
        group: 1,
        userId: validUserId,
      });

    expect(res.status).toBe(201);
    expect(res.body.id).toBe("1");
  });

  test("GET /api/students/:id returns 404 when missing", async () => {
    const mockRepo = {
      getAll: jest.fn(),
      create: jest.fn(),
      getById: jest.fn().mockResolvedValue(null),
      update: jest.fn(),
      delete: jest.fn(),
      getByGroup: jest.fn(),
      averageAge: jest.fn(),
      replaceAll: jest.fn(),
    };

    const app = buildAppWithRepo(mockRepo);
    const res = await request(app)
      .get("/api/students/unknown")
      .set("Authorization", `Bearer ${tokenFor("student")}`);

    expect(res.status).toBe(404);
  });

  test("PATCH /api/students/:id updates student", async () => {
    const mockRepo = {
      getAll: jest.fn(),
      create: jest.fn(),
      getById: jest.fn(),
      update: jest.fn().mockResolvedValue({
        id: "1",
        name: "Alex",
        age: 22,
        group: 1,
        userId: validUserId,
      }),
      delete: jest.fn(),
      getByGroup: jest.fn(),
      averageAge: jest.fn(),
      replaceAll: jest.fn(),
    };

    const app = buildAppWithRepo(mockRepo);
    const res = await request(app)
      .patch("/api/students/1")
      .set("Authorization", `Bearer ${tokenFor("teacher")}`)
      .send({ age: 22 });

    expect(res.status).toBe(200);
    expect(res.body.age).toBe(22);
  });

  test("DELETE /api/students/:id deletes student", async () => {
    const mockRepo = {
      getAll: jest.fn(),
      create: jest.fn(),
      getById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn().mockResolvedValue({ id: "1" }),
      getByGroup: jest.fn(),
      averageAge: jest.fn(),
      replaceAll: jest.fn(),
    };

    const app = buildAppWithRepo(mockRepo);
    const res = await request(app)
      .delete("/api/students/1")
      .set("Authorization", `Bearer ${tokenFor("teacher")}`);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Deleted");
  });

  test("GET /api/students/group/:id returns group list", async () => {
    const mockRepo = {
      getAll: jest.fn(),
      create: jest.fn(),
      getById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      getByGroup: jest.fn().mockResolvedValue([{ id: "1", group: 2 }]),
      averageAge: jest.fn(),
      replaceAll: jest.fn(),
    };

    const app = buildAppWithRepo(mockRepo);
    const res = await request(app)
      .get("/api/students/group/2")
      .set("Authorization", `Bearer ${tokenFor("student")}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
  });

  test("GET /api/students/average-age returns value", async () => {
    const mockRepo = {
      getAll: jest.fn(),
      create: jest.fn(),
      getById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      getByGroup: jest.fn(),
      averageAge: jest.fn().mockResolvedValue(21),
      replaceAll: jest.fn(),
    };

    const app = buildAppWithRepo(mockRepo);
    const res = await request(app)
      .get("/api/students/average-age")
      .set("Authorization", `Bearer ${tokenFor("student")}`);

    expect(res.status).toBe(200);
    expect(res.body.averageAge).toBe(21);
  });
});
