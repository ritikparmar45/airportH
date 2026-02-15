const mongoose = require('mongoose');

const rideGroupSchema = new mongoose.Schema({
    passengers: [{
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'RideRequest' },
        individualFare: { type: Number }
    }],
    cabId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Cab',
        required: true
    },
    optimizedRoute: {
        type: Object,
        required: true
    },
    totalDistance: {
        type: Number,
        required: true
    },
    pricingDetails: {
        baseFare: Number,
        distanceFare: Number,
        deviationPenalty: Number,
        sharedDiscount: Number,
        totalFare: Number
    },
    status: {
        type: String,
        enum: ['SEARCHING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
        default: 'SEARCHING'
    },
    version: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

rideGroupSchema.index({ status: 1 });

module.exports = mongoose.model('RideGroup', rideGroupSchema);
