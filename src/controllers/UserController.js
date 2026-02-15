const User = require('../models/User');

const createUser = async (req, res, next) => {
    try {
        const { name, phone, rating } = req.body;
        const user = new User({ name, phone, rating });
        await user.save();
        res.status(201).json(user);
    } catch (error) {
        next(error);
    }
};

module.exports = { createUser };
