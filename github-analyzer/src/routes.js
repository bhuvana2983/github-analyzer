const express = require('express');
const router = express.Router();
const { analyzeProfile, getAllProfiles, getProfile, deleteProfile } = require('./controller');

// Analyze and store a GitHub profile
router.post('/analyze/:username', analyzeProfile);

// Get all stored profiles
router.get('/profiles', getAllProfiles);

// Get single profile by username
router.get('/profiles/:username', getProfile);

// Delete a profile
router.delete('/profiles/:username', deleteProfile);

module.exports = router;
