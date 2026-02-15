const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Cab = require('../models/Cab');

dotenv.config();

const users = [
    { name: 'John Doe', phone: '1234567890', rating: 4.8 },
    { name: 'Jane Smith', phone: '0987654321', rating: 4.9 },
    { name: 'Bob Wilson', phone: '1122334455', rating: 4.5 }
];

const cabs = [
    { driverName: 'Driver 1', totalSeats: 4, availableSeats: 4, luggageCapacity: 3, status: 'AVAILABLE' },
    { driverName: 'Driver 2', totalSeats: 6, availableSeats: 6, luggageCapacity: 5, status: 'AVAILABLE' },
    { driverName: 'Driver 3', totalSeats: 4, availableSeats: 4, luggageCapacity: 2, status: 'AVAILABLE' }
];

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        await User.deleteMany();
        await Cab.deleteMany();

        await User.insertMany(users);
        await Cab.insertMany(cabs);

        console.log('Data Seeded Successfully');
        process.exit();
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

seedData();
