process.env.JWT_SECRET = "testsecret";
process.env.NODE_ENV = "test";

jest.mock("bcrypt", () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

jest.mock("jsonwebtoken", () => ({
  sign: jest.fn(),
}));

const request = require("supertest");

function buildAppWithRepo(mockRepo) {
  jest.resetModules();
  jest.doMock("../src/repositories/userRepository", () => {
    return jest.fn().mockImplementation(() => mockRepo);
  });
  return require("../app");
}

describe("auth integration", () => {
  test("register returns 409 when email exists", async () => {
    const mockRepo = {
      findByEmail: jest.fn().mockResolvedValue({ id: "1" }),
      getRoleIdByName: jest.fn(),
      create: jest.fn(),
    };

    const app = buildAppWithRepo(mockRepo);
    const res = await request(app).post("/api/auth/register").send({
      name: "Ivan",
      surname: "Petrov",
      email: "ivan@example.com",
      password: "qwerty123",
      role: "student",
    });

    expect(res.status).toBe(409);
  });

  test("register creates user", async () => {
    const mockRepo = {
      findByEmail: jest.fn().mockResolvedValue(null),
      getRoleIdByName: jest.fn().mockResolvedValue(1),
      create: jest
        .fn()
        .mockResolvedValue({
          id: "user-1",
          name: "Ivan",
          surname: "Petrov",
          email: "ivan@example.com",
          role: "student",
        }),
    };

    const app = buildAppWithRepo(mockRepo);
    const bcrypt = require("bcrypt");
    bcrypt.hash.mockResolvedValue("hashed");

    const res = await request(app).post("/api/auth/register").send({
      name: "Ivan",
      surname: "Petrov",
      email: "ivan@example.com",
      password: "qwerty123",
      role: "student",
    });

    expect(res.status).toBe(201);
    expect(res.body.email).toBe("ivan@example.com");
  });

  test("login returns token", async () => {
    const mockRepo = {
      findByEmail: jest.fn().mockResolvedValue({
        id: "user-1",
        name: "Ivan",
        surname: "Petrov",
        email: "ivan@example.com",
        role: "student",
        passwordHash: "hashed",
      }),
      getRoleIdByName: jest.fn(),
      create: jest.fn(),
    };

    const app = buildAppWithRepo(mockRepo);
    const bcrypt = require("bcrypt");
    const jwt = require("jsonwebtoken");

    bcrypt.compare.mockResolvedValue(true);
    jwt.sign.mockReturnValue("token");

    const res = await request(app).post("/api/auth/login").send({
      email: "ivan@example.com",
      password: "qwerty123",
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBe("token");
  });
});
