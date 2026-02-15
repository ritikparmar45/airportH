const express = require('express');
const { getAvailableCabs } = require('../controllers/CabController');
const router = express.Router();

/**
 * @swagger
 * /api/cabs/available:
 *   get:
 *     summary: Get all available cabs
 *     tags: [Cabs]
 */
router.get('/available', getAvailableCabs);

module.exports = router;
