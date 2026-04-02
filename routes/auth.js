const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// 🔌 Import the Security Guard middleware
const auth = require('../middleware/auth'); 

// Route: POST /api/auth/register (Public)
router.post('/register', authController.registerUser);

// Route: POST /api/auth/login (Public)
router.post('/login', authController.loginUser);

// Route: GET /api/auth/me (Protected by Security Guard)
router.get('/me', auth, authController.getUserProfile); 

// Route: PUT /api/auth/update (Protected by Security Guard)
router.put('/update', auth, authController.updateUserData);

// 🩺 NEW: Route for the Doctor's QR Code Scanner
// Notice we do NOT put 'auth' here, because the doctor isn't logged in!
router.get('/doctor/:id', authController.getFamilyForDoctor);

module.exports = router;