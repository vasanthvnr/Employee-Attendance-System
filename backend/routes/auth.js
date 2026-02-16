const express = require('express');
const router = express.Router();
const { register, login, me } = require('../controllers/authController');
const { auth } = require('../middleware/auth');
const { usersList } = require('../controllers/authController');
const { permit } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', auth, me);
router.get('/users', auth, permit('manager'), usersList);

module.exports = router;
