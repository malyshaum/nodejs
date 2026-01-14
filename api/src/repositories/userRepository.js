const { pool } = require("../db/pool");

function mapUser(row) {
  return {
    id: row.id,
    name: row.name,
    surname: row.surname,
    email: row.email,
    role: row.role,
    passwordHash: row.password_hash,
  };
}

class UserRepository {
  async getRoleIdByName(name) {
    const { rows } = await pool.query("SELECT id FROM roles WHERE name = $1", [name]);
    return rows[0]?.id || null;
  }

  async findByEmail(email) {
    const { rows } = await pool.query(
      `SELECT users.id, users.name, users.surname, users.email, users.password_hash, roles.name AS role
       FROM users
       JOIN roles ON roles.id = users.role_id
       WHERE users.email = $1`,
      [email]
    );
    return rows[0] ? mapUser(rows[0]) : null;
  }

  async findById(id) {
    const { rows } = await pool.query(
      `SELECT users.id, users.name, users.surname, users.email, users.password_hash, roles.name AS role
       FROM users
       JOIN roles ON roles.id = users.role_id
       WHERE users.id = $1`,
      [id]
    );
    return rows[0] ? mapUser(rows[0]) : null;
  }

  async create({ id, name, surname, email, roleId, passwordHash }) {
    const { rows } = await pool.query(
      `INSERT INTO users (id, name, surname, email, role_id, password_hash)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [id, name, surname, email, roleId, passwordHash]
    );
    return rows[0] ? this.findById(rows[0].id) : null;
  }
}

module.exports = UserRepository;
