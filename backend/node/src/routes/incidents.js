const express = require('express')
const router = express.Router()
const Incident = require('../models/incident')
const websocket = require('../websocket')
const redis = require('../redis')

router.get('/', async (req, res) => {
  try {
    const incidents = await Incident.getAll()
    res.json(incidents)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const incident = await Incident.getById(req.params.id)
    if (!incident) return res.status(404).json({ error: 'Not found' })
    res.json(incident)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', async (req, res) => {
  try {
    const incident = await Incident.create(req.body)
    websocket.broadcast('incident_created', incident)
    redis.publishLog({ event: 'incident_created', data: incident, timestamp: new Date() })
    res.status(201).json(incident)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const incident = await Incident.update(req.params.id, req.body)
    websocket.broadcast('incident_updated', incident)
    redis.publishLog({ event: 'incident_updated', data: incident, timestamp: new Date() })
    res.json(incident)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    await Incident.remove(req.params.id)
    websocket.broadcast('incident_deleted', { id: req.params.id })
    res.status(204).send()
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
