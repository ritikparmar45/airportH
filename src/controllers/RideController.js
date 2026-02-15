const rideService = require('../services/RideService');
const { withTransaction } = require('../utils/transaction');

const requestRide = async (req, res, next) => {
    try {
        const ride = await withTransaction(async (session) => {
            const rideRequest = await rideService.createRideRequest(req.body, session);
            const bestGroup = await rideService.findBestGroup(rideRequest);

            if (bestGroup) {
                return await rideService.addToGroup(bestGroup, rideRequest, session);
            } else {
                return await rideService.createNewGroup(rideRequest, session);
            }
        });

        res.status(201).json(ride);
    } catch (error) {
        next(error);
    }
};

const cancelRide = async (req, res, next) => {
    try {
        const { rideId } = req.params;
        const result = await withTransaction(async (session) => {
            return await rideService.cancelRide(rideId, session);
        });
        res.json(result);
    } catch (error) {
        next(error);
    }
};

const getGroupDetails = async (req, res, next) => {
    try {
        const { groupId } = req.params;
        const RideGroup = require('../models/RideGroup');
        const group = await RideGroup.findById(groupId).populate('passengers.userId').populate('cabId');
        if (!group) return res.status(404).json({ message: 'Group not found' });
        res.json(group);
    } catch (error) {
        next(error);
    }
};

module.exports = { requestRide, cancelRide, getGroupDetails };
