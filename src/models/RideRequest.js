const mongoose = require('mongoose');

const rideRequestSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    dropLocation: {
        name: { type: String, required: true },
        coordinates: {
            type: { type: String, enum: ['Point'], default: 'Point' },
            coordinates: { type: [Number], required: true }
        }
    },
    luggageCount: {
        type: Number,
        required: true
    },
    seatRequired: {
        type: Number,
        required: true
    },
    maxDetourTolerance: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'GROUPED', 'CANCELLED', 'COMPLETED'],
        default: 'PENDING'
    }
}, {
    timestamps: true
});

rideRequestSchema.index({ 'dropLocation.coordinates': '2dsphere' });
rideRequestSchema.index({ status: 1 });

module.exports = mongoose.model('RideRequest', rideRequestSchema);
