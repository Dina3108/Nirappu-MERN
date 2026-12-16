const express = require('express');
const {
  listIncidents,
  getIncident,
  createIncident,
  updateIncident,
  addTimelineNote,
  deleteIncident,
} = require('../controllers/incidentController');

const router = express.Router();

router.get('/', listIncidents);
router.post('/', createIncident);
router.get('/:id', getIncident);
router.patch('/:id', updateIncident);
router.post('/:id/notes', addTimelineNote);
router.delete('/:id', deleteIncident);

module.exports = router;

