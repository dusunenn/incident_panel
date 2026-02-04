const db = require('../db')

async function getAll() {
  const result = await db.query('SELECT * FROM services ORDER BY name')
  return result.rows
}

async function getById(id) {
  const result = await db.query('SELECT * FROM services WHERE id = $1', [id])
  return result.rows[0]
}

async function create(data) {
  const { name, description, status } = data
  const result = await db.query(
    'INSERT INTO services (name, description, status) VALUES ($1, $2, $3) RETURNING *',
    [name, description, status || 'operational']
  )
  return result.rows[0]
}

async function updateStatus(id, status) {
  const result = await db.query(
    'UPDATE services SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
    [status, id]
  )
  return result.rows[0]
}

module.exports = { getAll, getById, create, updateStatus }
