const db = require('../db')

async function getAll() {
  const result = await db.query('SELECT * FROM incidents ORDER BY created_at DESC')
  return result.rows
}

async function getById(id) {
  const result = await db.query('SELECT * FROM incidents WHERE id = $1', [id])
  return result.rows[0]
}

async function create(data) {
  const { title, description, severity, status } = data
  const result = await db.query(
    'INSERT INTO incidents (title, description, severity, status) VALUES ($1, $2, $3, $4) RETURNING *',
    [title, description, severity || 'low', status || 'open']
  )
  return result.rows[0]
}

async function update(id, data) {
  const { title, description, severity, status } = data
  const result = await db.query(
    'UPDATE incidents SET title = $1, description = $2, severity = $3, status = $4, updated_at = NOW() WHERE id = $5 RETURNING *',
    [title, description, severity, status, id]
  )
  return result.rows[0]
}

async function remove(id) {
  await db.query('DELETE FROM incidents WHERE id = $1', [id])
}

module.exports = { getAll, getById, create, update, remove }
