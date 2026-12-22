import pg from 'pg';
import { pool, query } from '../config/db.js';

// Keep DATE columns as "YYYY-MM-DD" so time zones cannot shift the day.
pg.types.setTypeParser(1082, (value) => value);

const snake = (s) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const camel = (row) => Object.fromEntries(Object.entries(row)
  .map(([k, v]) => [k.replace(/_([a-z])/g, (_, c) => c.toUpperCase()), v]));

// Table and column names come only from our own config and strict Zod schemas.
// User values are always passed as $ parameters.
export function createRepository({ table, orderBy, search = [], child, select = 't.*' }) {
  const fields = child
    ? `${select}, ARRAY(SELECT c.name FROM ${child.table} c WHERE c.${child.key} = t.id ORDER BY c.name) AS technologies`
    : select;

  async function findById(id, db = pool) {
    const { rows } = await db.query(`SELECT ${fields} FROM ${table} t WHERE t.id = $1`, [id]);
    return rows[0] && camel(rows[0]);
  }

  async function save(id, { technologies, ...data }) {
    const columns = Object.keys(data).map(snake);
    const values = Object.values(data);
    const marks = values.map((_, i) => `$${i + 1}`);
    const sql = id
      ? `UPDATE ${table} SET ${columns.map((c, i) => `${c} = ${marks[i]}`)} WHERE id = $${values.length + 1} RETURNING id`
      : `INSERT INTO ${table} (${columns}) VALUES (${marks}) RETURNING id`;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query(sql, id ? [...values, id] : values);
      if (rows[0] && child) {
        await client.query(`DELETE FROM ${child.table} WHERE ${child.key} = $1`, [rows[0].id]);
        await client.query(
          `INSERT INTO ${child.table} (${child.key}, name) SELECT $1, unnest($2::text[])`,
          [rows[0].id, [...new Set(technologies)]],
        );
      }
      const saved = rows[0] && (await findById(rows[0].id, client));
      await client.query('COMMIT');
      return saved;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async function list({ page, limit, term, filters = [] }) {
    const params = [];
    const where = filters.map(([sql, value]) => sql.replace('?', `$${params.push(value)}`));
    if (term && search.length) {
      const n = params.push(`%${term}%`);
      where.push(`(${search.map((c) => `t.${c} ILIKE $${n}`).join(' OR ')})`);
    }
    const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const count = await query(`SELECT count(*)::int AS total FROM ${table} t ${clause}`, params);
    const { rows } = await query(
      `SELECT ${fields} FROM ${table} t ${clause} ORDER BY ${orderBy}, t.id
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limit, (page - 1) * limit],
    );
    return { items: rows.map(camel), total: count.rows[0].total };
  }

  const remove = async (id) =>
    (await query(`DELETE FROM ${table} WHERE id = $1`, [id])).rowCount > 0;

  return { findById, list, create: (d) => save(null, d), update: save, remove };
}
