const { pool } = require("../db/pool");

function mapRow(row) {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    group: row.group_id,
    userId: row.user_id,
  };
}

class StudentRepository {
  async getAll() {
    const { rows } = await pool.query(
      "SELECT id, name, age, group_id, user_id FROM students ORDER BY created_at ASC"
    );
    return rows.map(mapRow);
  }

  async getById(id) {
    const { rows } = await pool.query(
      "SELECT id, name, age, group_id, user_id FROM students WHERE id = $1",
      [id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async getByGroup(groupId) {
    const { rows } = await pool.query(
      "SELECT id, name, age, group_id, user_id FROM students WHERE group_id = $1 ORDER BY created_at ASC",
      [groupId]
    );
    return rows.map(mapRow);
  }

  async create({ id, name, age, group, userId }) {
    const { rows } = await pool.query(
      `INSERT INTO students (id, name, age, group_id, user_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, age, group_id, user_id`,
      [id, name, age, group, userId]
    );
    return mapRow(rows[0]);
  }

  async update(id, patch) {
    const fields = [];
    const values = [];
    let i = 1;

    if (patch.name !== undefined) {
      fields.push(`name = $${i++}`);
      values.push(patch.name);
    }
    if (patch.age !== undefined) {
      fields.push(`age = $${i++}`);
      values.push(patch.age);
    }
    if (patch.group !== undefined) {
      fields.push(`group_id = $${i++}`);
      values.push(patch.group);
    }
    if (patch.userId !== undefined) {
      fields.push(`user_id = $${i++}`);
      values.push(patch.userId);
    }

    if (fields.length === 0) return this.getById(id);

    values.push(id);
    const { rows } = await pool.query(
      `UPDATE students
       SET ${fields.join(", ")}, updated_at = NOW()
       WHERE id = $${i}
       RETURNING id, name, age, group_id, user_id`,
      values
    );

    return rows[0] ? mapRow(rows[0]) : null;
  }

  async delete(id) {
    const { rows } = await pool.query(
      "DELETE FROM students WHERE id = $1 RETURNING id, name, age, group_id, user_id",
      [id]
    );
    return rows[0] ? mapRow(rows[0]) : null;
  }

  async replaceAll(students) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("DELETE FROM students");

      for (const s of students) {
        await client.query(
          "INSERT INTO students (id, name, age, group_id, user_id) VALUES ($1, $2, $3, $4, $5)",
          [s.id, s.name, s.age, s.group, s.userId]
        );
      }

      await client.query("COMMIT");
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
    return this.getAll();
  }

  async averageAge() {
    const { rows } = await pool.query("SELECT AVG(age)::float AS avg FROM students");
    return rows[0]?.avg ?? 0;
  }
}

module.exports = StudentRepository;
