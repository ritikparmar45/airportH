const RideRequest = require('../models/RideRequest');
const RideGroup = require('../models/RideGroup');
const Cab = require('../models/Cab');
const { calculateDistance } = require('../utils/haversine');
const pricingService = require('./PricingService');

class RideService {
    constructor() {
        this.AIRPORT_LOCATION = { lat: 28.5562, lon: 77.1000 };
    }

    async createRideRequest(data, session) {
        const rideRequest = new RideRequest(data);
        await rideRequest.save({ session });
        return rideRequest;
    }

    async findBestGroup(rideRequest) {
        const groups = await RideGroup.find({ status: 'SEARCHING' }).populate('cabId');

        let bestGroup = null;
        let minDeviation = Infinity;

        for (const group of groups) {
            if (this.canJoinGroup(group, rideRequest)) {
                const deviation = this.calculateAddedDeviation(group, rideRequest);
                if (deviation < minDeviation) {
                    minDeviation = deviation;
                    bestGroup = group;
                }
            }
        }

        return bestGroup;
    }

    canJoinGroup(group, rideRequest) {
        const cab = group.cabId;

        const currentSeats = group.passengers.reduce((sum, p) => sum + 1, 0);
        if (cab.totalSeats < currentSeats + rideRequest.seatRequired) return false;

        const currentLuggage = group.passengers.reduce((sum, p) => sum + (p.luggageCount || 0), 0);
        if (cab.luggageCapacity < currentLuggage + rideRequest.luggageCount) return false;

        const newDeviation = this.calculateAddedDeviation(group, rideRequest);
        if (newDeviation > rideRequest.maxDetourTolerance) return false;

        return true;
    }

    calculateAddedDeviation(group, rideRequest) {
        const lastStop = group.optimizedRoute[group.optimizedRoute.length - 1];
        const distance = calculateDistance(
            lastStop.lat, lastStop.lon,
            rideRequest.dropLocation.coordinates.coordinates[1],
            rideRequest.dropLocation.coordinates.coordinates[0]
        );
        return distance;
    }

    async createNewGroup(rideRequest, session) {
        const cab = await Cab.findOne({ status: 'AVAILABLE' }).session(session);
        if (!cab) throw new Error('No cabs available');

        cab.status = 'IN_TRIP';
        await cab.save({ session });

        const distance = calculateDistance(
            this.AIRPORT_LOCATION.lat, this.AIRPORT_LOCATION.lon,
            rideRequest.dropLocation.coordinates.coordinates[1],
            rideRequest.dropLocation.coordinates.coordinates[0]
        );

        const pricing = pricingService.calculatePrice({
            distance,
            numberOfPassengers: 1
        });

        const rideGroup = new RideGroup({
            passengers: [{
                userId: rideRequest.userId,
                requestId: rideRequest._id,
                individualFare: pricing.totalFare
            }],
            cabId: cab._id,
            optimizedRoute: [
                { name: 'Airport', lat: this.AIRPORT_LOCATION.lat, lon: this.AIRPORT_LOCATION.lon },
                {
                    name: rideRequest.dropLocation.name,
                    lat: rideRequest.dropLocation.coordinates.coordinates[1],
                    lon: rideRequest.dropLocation.coordinates.coordinates[0]
                }
            ],
            totalDistance: distance,
            pricingDetails: pricing,
            status: 'SEARCHING'
        });

        await rideGroup.save({ session });
        rideRequest.status = 'GROUPED';
        await rideRequest.save({ session });

        return rideGroup;
    }

    async addToGroup(group, rideRequest, session) {
        const originalVersion = group.version;

        const addedDistance = this.calculateAddedDeviation(group, rideRequest);
        group.totalDistance += addedDistance;
        group.optimizedRoute.push({
            name: rideRequest.dropLocation.name,
            lat: rideRequest.dropLocation.coordinates.coordinates[1],
            lon: rideRequest.dropLocation.coordinates.coordinates[0]
        });

        group.passengers.push({
            userId: rideRequest.userId,
            requestId: rideRequest._id
        });

        const passengerCount = group.passengers.length;
        const pricing = pricingService.calculatePrice({
            distance: group.totalDistance,
            numberOfPassengers: passengerCount,
            deviation: group.totalDistance - addedDistance
        });

        group.pricingDetails = pricing;

        const individualFare = pricing.totalFare / passengerCount;
        group.passengers.forEach(p => p.individualFare = individualFare);

        group.version += 1;

        const updatedGroup = await RideGroup.findOneAndUpdate(
            { _id: group._id, version: originalVersion },
            { $set: group },
            { new: true, session }
        );

        if (!updatedGroup) throw new Error('Concurrency conflict: group updated by another request');

        rideRequest.status = 'GROUPED';
        await rideRequest.save({ session });

        return updatedGroup;
    }

    async cancelRide(rideId, session) {
        const rideRequest = await RideRequest.findById(rideId).session(session);
        if (!rideRequest) throw new Error('Ride request not found');

        if (rideRequest.status === 'CANCELLED') return rideRequest;

        const group = await RideGroup.findOne({ 'passengers.requestId': rideId }).session(session);
        if (group) {
            group.passengers = group.passengers.filter(p => p.requestId.toString() !== rideId);

            if (group.passengers.length === 0) {
                group.status = 'CANCELLED';
                const cab = await Cab.findById(group.cabId).session(session);
                cab.status = 'AVAILABLE';
                await cab.save({ session });
            } else {
                await this.recalculateGroup(group, session);
            }
            await group.save({ session });
        }

        rideRequest.status = 'CANCELLED';
        await rideRequest.save({ session });
        return rideRequest;
    }

    async recalculateGroup(group, session) {
        let route = [{ name: 'Airport', lat: this.AIRPORT_LOCATION.lat, lon: this.AIRPORT_LOCATION.lon }];
        let totalDistance = 0;

        const requests = await RideRequest.find({
            _id: { $in: group.passengers.map(p => p.requestId) }
        }).session(session);

        requests.forEach(req => {
            const lastStop = route[route.length - 1];
            const dist = calculateDistance(
                lastStop.lat, lastStop.lon,
                req.dropLocation.coordinates.coordinates[1],
                req.dropLocation.coordinates.coordinates[0]
            );
            totalDistance += dist;
            route.push({
                name: req.dropLocation.name,
                lat: req.dropLocation.coordinates.coordinates[1],
                lon: req.dropLocation.coordinates.coordinates[0]
            });
        });

        group.optimizedRoute = route;
        group.totalDistance = totalDistance;

        const pricing = pricingService.calculatePrice({
            distance: totalDistance,
            numberOfPassengers: group.passengers.length
        });

        group.pricingDetails = pricing;
        const individualFare = pricing.totalFare / group.passengers.length;
        group.passengers.forEach(p => p.individualFare = individualFare);
        group.version += 1;
    }
}

module.exports = new RideService();
