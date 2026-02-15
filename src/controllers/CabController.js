const Cab = require('../models/Cab');

const getAvailableCabs = async (req, res, next) => {
    try {
        const cabs = await Cab.find({ status: 'AVAILABLE' });
        res.json(cabs);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAvailableCabs };
