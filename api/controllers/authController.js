const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");
const UserRepository = require("../src/repositories/userRepository");

const repo = new UserRepository();

module.exports = {
  async register(req, res) {
    const { name, surname, email, password, role } = req.body;
    const existing = await repo.findByEmail(email);
    if (existing) {
      return res.status(409).json({ error: "Email already in use" });
    }

    const roleId = await repo.getRoleIdByName(role);
    if (!roleId) {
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
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const passwordOk = await bcrypt.compare(password, user.passwordHash);
    if (!passwordOk) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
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
