const express = require('express');
const {
  listProfiles,
  createProfile,
  updateProfile,
  deleteProfile,
  previewAutofill,
  learnFields,
} = require('../controllers/profileController');

const router = express.Router();

router.get('/', listProfiles);
router.post('/', createProfile);
router.patch('/:id', updateProfile);
router.delete('/:id', deleteProfile);
router.post('/:id/autofill-preview', previewAutofill);
router.post('/:id/learn', learnFields);

module.exports = router;

