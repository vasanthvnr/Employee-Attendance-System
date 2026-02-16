const express = require('express');
const router = express.Router();
const dashboard = require('../controllers/dashboardController');
const { auth, permit } = require('../middleware/auth');

router.get('/employee', auth, permit('employee','manager'), dashboard.employee);
router.get('/manager', auth, permit('manager'), dashboard.manager);

module.exports = router;
