const mongoose = require('mongoose');

const cabSchema = new mongoose.Schema({
    driverName: {
        type: String,
        required: true
    },
    totalSeats: {
        type: Number,
        required: true
    },
    availableSeats: {
        type: Number,
        required: true
    },
    luggageCapacity: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['AVAILABLE', 'IN_TRIP', 'MAINTENANCE'],
        default: 'AVAILABLE'
    }
}, {
    timestamps: true
});

cabSchema.index({ status: 1, availableSeats: 1 });

module.exports = mongoose.model('Cab', cabSchema);
