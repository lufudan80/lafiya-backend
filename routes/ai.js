const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const auth = require('../middleware/auth'); // We bring in the Security Guard!

// Route: POST /api/ai/generate
// 🔌 The React frontend will send the family data here to get the AI report
router.post('/generate', auth, aiController.generateFamilyReport);

module.exports = router;