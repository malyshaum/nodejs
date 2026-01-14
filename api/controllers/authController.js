const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");
const UserRepository = require("../src/repositories/userRepository");
const { logger } = require("../src/logger");

const repo = new UserRepository();

module.exports = {
  async register(req, res) {
    const { name, surname, email, password, role } = req.body;
    const existing = await repo.findByEmail(email);
    if (existing) {
      logger.warn("Registration blocked: email exists", { email });
      return res.status(409).json({ error: "Email already in use" });
    }

    const roleId = await repo.getRoleIdByName(role);
    if (!roleId) {
      logger.warn("Registration blocked: invalid role", { email, role });
      return res.status(400).json({ error: "Invalid role" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await repo.create({
      id: randomUUID(),
      name,
      surname,
      email,
      roleId,
      passwordHash,
    });

    logger.info("User registered", { id: user.id, email: user.email, role: user.role });
    res.status(201).json({
      id: user.id,
      name: user.name,
      surname: user.surname,
      email: user.email,
      role: user.role,
    });
  },

  async login(req, res) {
    const { email, password } = req.body;
    const user = await repo.findByEmail(email);
    if (!user) {
      logger.warn("Login failed: invalid email", { email });
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const passwordOk = await bcrypt.compare(password, user.passwordHash);
    if (!passwordOk) {
      logger.warn("Login failed: invalid password", { email });
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      logger.error("JWT secret not configured");
      return res.status(500).json({ error: "JWT secret not configured" });
    }

    const token = jwt.sign(
      {
        sub: user.id,
        role: user.role,
        name: user.name,
        surname: user.surname,
        email: user.email,
      },
      secret,
      { expiresIn: "2h" }
    );

    logger.info("User logged in", { id: user.id, email: user.email, role: user.role });
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        surname: user.surname,
        email: user.email,
        role: user.role,
      },
    });
  },
};
