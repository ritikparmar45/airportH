const express = require('express');
const { requestRide, cancelRide, getGroupDetails } = require('../controllers/RideController');
const router = express.Router();

/**
 * @swagger
 * /api/rides/request:
 *   post:
 *     summary: Request a new ride or join existing group
 *     tags: [Rides]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               userId:
 *                 type: string
 *               dropLocation:
 *                 type: object
 *               luggageCount:
 *                 type: number
 *               seatRequired:
 *                 type: number
 *               maxDetourTolerance:
 *                 type: number
 */
router.post('/request', requestRide);

/**
 * @swagger
 * /api/rides/cancel/{rideId}:
 *   post:
 *     summary: Cancel an existing ride request
 *     tags: [Rides]
 *     parameters:
 *       - in: path
 *         name: rideId
 *         required: true
 *         schema:
 *           type: string
 */
router.post('/cancel/:rideId', cancelRide);

/**
 * @swagger
 * /api/rides/group/{groupId}:
 *   get:
 *     summary: Get details of a ride group
 *     tags: [Rides]
 *     parameters:
 *       - in: path
 *         name: groupId
 *         required: true
 *         schema:
 *           type: string
 */
router.get('/group/:groupId', getGroupDetails);

module.exports = router;
