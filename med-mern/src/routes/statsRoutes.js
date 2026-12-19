const express = require('express');
const router = express.Router();

const { getStats } = require('../controllers/statsController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

router.get('/', protect, adminOnly, getStats);

module.exports = router;