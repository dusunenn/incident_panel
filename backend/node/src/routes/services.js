const express = require('express')
const router = express.Router()
const Service = require('../models/service')
const websocket = require('../websocket')

router.get('/', async (req, res) => {
  try {
    const services = await Service.getAll()
    res.json(services)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/', async (req, res) => {
  try {
    const service = await Service.create(req.body)
    res.status(201).json(service)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

router.patch('/:id/status', async (req, res) => {
  try {
    const service = await Service.updateStatus(req.params.id, req.body.status)
    websocket.broadcast('service_status', service)
    res.json(service)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
