const {
  createStudentSchema,
  patchStudentSchema,
  replaceStudentsSchema,
  validate,
} = require("../src/validation/studentsValidation");
const {
  registerSchema,
  loginSchema,
  validate: authValidate,
} = require("../src/validation/authValidation");

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("validation schemas", () => {
  test("createStudentSchema accepts valid payload", () => {
    const { error } = createStudentSchema.validate({
      name: "Alex",
      age: 20,
      group: 2,
      userId: "00000000-0000-4000-8000-000000000000",
    });

    expect(error).toBeUndefined();
  });

  test("createStudentSchema rejects invalid payload", () => {
    const { error } = createStudentSchema.validate({
      name: "A",
      age: 200,
      group: 0,
      userId: "bad",
    });

    expect(error).toBeDefined();
  });

  test("patchStudentSchema requires at least one field", () => {
    const { error } = patchStudentSchema.validate({});
    expect(error).toBeDefined();
  });

  test("patchStudentSchema accepts a valid change", () => {
    const { error } = patchStudentSchema.validate({
      age: 21,
      userId: "00000000-0000-4000-8000-000000000000",
    });
    expect(error).toBeUndefined();
  });

  test("replaceStudentsSchema accepts list", () => {
    const { error } = replaceStudentsSchema.validate([
      {
        id: "1",
        name: "Alex",
        age: 20,
        group: 2,
        userId: "00000000-0000-4000-8000-000000000000",
      },
    ]);
    expect(error).toBeUndefined();
  });

  test("registerSchema accepts valid payload", () => {
    const { error } = registerSchema.validate({
      name: "Ivan",
      surname: "Petrov",
      email: "ivan@example.com",
      password: "qwerty123",
      role: "student",
    });

    expect(error).toBeUndefined();
  });

  test("registerSchema defaults role", () => {
    const { value } = registerSchema.validate({
      name: "Ivan",
      surname: "Petrov",
      email: "ivan@example.com",
      password: "qwerty123",
    });

    expect(value.role).toBe("student");
  });

  test("loginSchema rejects missing payload", () => {
    const { error } = loginSchema.validate({});
    expect(error).toBeDefined();
  });
});

describe("validation middleware", () => {
  test("validate passes valid body", () => {
    const req = { body: { name: "Alex", age: 20, group: 2, userId: "00000000-0000-4000-8000-000000000000" } };
    const res = mockRes();
    const next = jest.fn();

    validate(createStudentSchema)(req, res, next);

    expect(next).toHaveBeenCalled();
  });

  test("validate rejects invalid body", () => {
    const req = { body: {} };
    const res = mockRes();
    const next = jest.fn();

    validate(createStudentSchema)(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  test("authValidate passes valid login", () => {
    const req = { body: { email: "ivan@example.com", password: "qwerty123" } };
    const res = mockRes();
    const next = jest.fn();

    authValidate(loginSchema)(req, res, next);

    expect(next).toHaveBeenCalled();
  });
});
