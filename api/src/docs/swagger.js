module.exports = {
  openapi: "3.0.0",
  info: {
    title: "Students Management API",
    version: "1.0.0",
    description: "API documentation for Students Management System",
  },
  servers: [{ url: "http://localhost:3000" }],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      Student: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          age: { type: "integer" },
          group: { type: "integer" },
          userId: { type: "string" },
        },
      },
      StudentCreate: {
        type: "object",
        required: ["name", "age", "group", "userId"],
        properties: {
          name: { type: "string" },
          age: { type: "integer" },
          group: { type: "integer" },
          userId: { type: "string" },
        },
      },
      StudentUpdate: {
        type: "object",
        properties: {
          name: { type: "string" },
          age: { type: "integer" },
          group: { type: "integer" },
          userId: { type: "string" },
        },
      },
      AuthRegister: {
        type: "object",
        required: ["name", "surname", "email", "password"],
        properties: {
          name: { type: "string" },
          surname: { type: "string" },
          email: { type: "string" },
          password: { type: "string" },
          role: { type: "string", enum: ["student", "teacher", "admin"] },
        },
      },
      AuthLogin: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string" },
          password: { type: "string" },
        },
      },
    },
  },
  paths: {
    "/api/auth/register": {
      post: {
        summary: "Register new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AuthRegister" },
            },
          },
        },
        responses: {
          201: { description: "Created" },
          409: { description: "Email already in use" },
        },
      },
    },
    "/api/auth/login": {
      post: {
        summary: "Login user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AuthLogin" },
            },
          },
        },
        responses: {
          200: { description: "OK" },
          401: { description: "Invalid credentials" },
        },
      },
    },
    "/api/students": {
      get: {
        summary: "List students",
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "OK" },
          401: { description: "Unauthorized" },
        },
      },
      post: {
        summary: "Create student",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/StudentCreate" },
            },
          },
        },
        responses: {
          201: { description: "Created" },
          403: { description: "Forbidden" },
        },
      },
      put: {
        summary: "Replace all students",
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "array",
                items: { $ref: "#/components/schemas/Student" },
              },
            },
          },
        },
        responses: {
          200: { description: "OK" },
          403: { description: "Forbidden" },
        },
      },
    },
    "/api/students/{id}": {
      get: {
        summary: "Get student by id",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "OK" },
          404: { description: "Not found" },
        },
      },
      patch: {
        summary: "Update student",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/StudentUpdate" },
            },
          },
        },
        responses: {
          200: { description: "OK" },
          403: { description: "Forbidden" },
        },
      },
      delete: {
        summary: "Delete student",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "OK" },
          403: { description: "Forbidden" },
        },
      },
    },
    "/api/students/group/{id}": {
      get: {
        summary: "Get students by group",
        security: [{ BearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "OK" },
        },
      },
    },
    "/api/students/average-age": {
      get: {
        summary: "Get average age",
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "OK" },
        },
      },
    },
    "/api/backup/start": {
      post: {
        summary: "Start backup",
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "OK" },
          403: { description: "Forbidden" },
        },
      },
    },
    "/api/backup/stop": {
      post: {
        summary: "Stop backup",
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "OK" },
          403: { description: "Forbidden" },
        },
      },
    },
    "/api/backup/status": {
      get: {
        summary: "Backup status",
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "OK" },
          403: { description: "Forbidden" },
        },
      },
    },
  },
};
