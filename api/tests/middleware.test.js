const jwt = require("jsonwebtoken");
const { authenticate } = require("../src/middleware/auth");
const { requireRole } = require("../src/middleware/requireRole");

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("auth middleware", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "testsecret";
  });

  test("authenticate allows valid token", () => {
    const token = jwt.sign(
      { sub: "user1", role: "student", name: "A", surname: "B", email: "a@b.com" },
      process.env.JWT_SECRET
    );

    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(req.user).toEqual({
      id: "user1",
      role: "student",
      name: "A",
      surname: "B",
      email: "a@b.com",
    });
    expect(next).toHaveBeenCalled();
  });

  test("authenticate rejects missing token", () => {
    const req = { headers: {} };
    const res = mockRes();
    const next = jest.fn();

    authenticate(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});

describe("requireRole middleware", () => {
  test("rejects when no user", () => {
    const req = {};
    const res = mockRes();
    const next = jest.fn();

    requireRole(["admin"])(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("rejects when role not allowed", () => {
    const req = { user: { role: "student" } };
    const res = mockRes();
    const next = jest.fn();

    requireRole(["admin"])(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  test("passes when role allowed", () => {
    const req = { user: { role: "admin" } };
    const res = mockRes();
    const next = jest.fn();

    requireRole(["admin"])(req, res, next);

    expect(next).toHaveBeenCalled();
  });
});
